"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type FilterPresetId =
  | "original"
  | "warm-academic"
  | "crisp-contrast"
  | "soft-matte"
  | "monochrome";

interface FilterPreset {
  id: FilterPresetId;
  label: string;
  cssFilter: string;
}

const FILTER_PRESETS: FilterPreset[] = [
  { id: "original", label: "Original", cssFilter: "none" },
  {
    id: "warm-academic",
    label: "Warm Academic",
    cssFilter: "sepia(0.18) saturate(1.06) brightness(1.02) contrast(1.04)",
  },
  {
    id: "crisp-contrast",
    label: "Crisp Contrast",
    cssFilter: "contrast(1.18) brightness(1.03) saturate(1.08)",
  },
  {
    id: "soft-matte",
    label: "Soft Matte",
    cssFilter: "contrast(0.88) brightness(1.07) saturate(0.85)",
  },
  {
    id: "monochrome",
    label: "Monochrome",
    cssFilter: "grayscale(1) contrast(1.10) brightness(1.02)",
  },
];

const PREVIEW_SIZE = 280;
const EXPORT_SIZE = 400;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png"]);
const ALLOWED_EXT = /\.(jpe?g|png)$/i;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function clampChannel(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function bakePixelFilter(
  ctx: CanvasRenderingContext2D,
  size: number,
  preset: FilterPresetId
) {
  if (preset === "original") return;

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    if (preset === "warm-academic") {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b;
      const sg = 0.349 * r + 0.686 * g + 0.168 * b;
      const sb = 0.272 * r + 0.534 * g + 0.131 * b;
      r = r * 0.82 + sr * 0.18;
      g = g * 0.82 + sg * 0.18;
      b = b * 0.82 + sb * 0.18;
      r = (r - 128) * 1.04 + 128 + 5;
      g = (g - 128) * 1.04 + 128 + 3;
      b = (b - 128) * 1.04 + 128 - 2;
    } else if (preset === "crisp-contrast") {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum + (r - lum) * 1.08;
      g = lum + (g - lum) * 1.08;
      b = lum + (b - lum) * 1.08;
      r = (r - 128) * 1.18 + 128 + 6;
      g = (g - 128) * 1.18 + 128 + 6;
      b = (b - 128) * 1.18 + 128 + 6;
    } else if (preset === "soft-matte") {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum + (r - lum) * 0.85;
      g = lum + (g - lum) * 0.85;
      b = lum + (b - lum) * 0.85;
      // Lift shadows gently for a soft academic matte print look.
      r = r * 0.86 + 22;
      g = g * 0.86 + 22;
      b = b * 0.86 + 20;
    } else if (preset === "monochrome") {
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      const adjusted = (gray - 128) * 1.1 + 128 + 4;
      r = adjusted;
      g = adjusted;
      b = adjusted;
    }

    data[i] = clampChannel(r);
    data[i + 1] = clampChannel(g);
    data[i + 2] = clampChannel(b);
  }

  ctx.putImageData(imgData, 0, 0);
}

interface AvatarCropperProps {
  userId: string;
  fullName: string;
  currentAvatarUrl: string | null;
  onAvatarChange: (nextUrl: string | null) => void;
  disabled?: boolean;
}

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return "ST";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function AvatarCropper({
  userId,
  fullName,
  currentAvatarUrl,
  onAvatarChange,
  disabled = false,
}: AvatarCropperProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const [hasDraftImage, setHasDraftImage] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [filterPreset, setFilterPreset] = useState<FilterPresetId>("original");
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getMaxOffset = useCallback((img: HTMLImageElement, currentZoom: number) => {
    const baseScale = Math.max(
      PREVIEW_SIZE / img.naturalWidth,
      PREVIEW_SIZE / img.naturalHeight
    );
    const drawW = img.naturalWidth * baseScale * currentZoom;
    const drawH = img.naturalHeight * baseScale * currentZoom;
    return {
      maxX: Math.max(0, (drawW - PREVIEW_SIZE) / 2),
      maxY: Math.max(0, (drawH - PREVIEW_SIZE) / 2),
      baseScale,
    };
  }, []);

  const drawPreview = useCallback(() => {
    const canvas = previewCanvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { baseScale, maxX, maxY } = getMaxOffset(img, zoom);
    const clampedX = clamp(offset.x, -maxX, maxX);
    const clampedY = clamp(offset.y, -maxY, maxY);

    const drawW = img.naturalWidth * baseScale * zoom;
    const drawH = img.naturalHeight * baseScale * zoom;
    const dx = (PREVIEW_SIZE - drawW) / 2 + clampedX;
    const dy = (PREVIEW_SIZE - drawH) / 2 + clampedY;

    ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    ctx.fillStyle = "#FAF9F6";
    ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Light rule-of-thirds crop guide (preview only, not exported).
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1;
    const third = PREVIEW_SIZE / 3;
    ctx.beginPath();
    ctx.moveTo(third, 0);
    ctx.lineTo(third, PREVIEW_SIZE);
    ctx.moveTo(third * 2, 0);
    ctx.lineTo(third * 2, PREVIEW_SIZE);
    ctx.moveTo(0, third);
    ctx.lineTo(PREVIEW_SIZE, third);
    ctx.moveTo(0, third * 2);
    ctx.lineTo(PREVIEW_SIZE, third * 2);
    ctx.stroke();
    ctx.restore();
  }, [getMaxOffset, offset.x, offset.y, zoom]);

  useEffect(() => {
    if (hasDraftImage) {
      drawPreview();
    }
  }, [hasDraftImage, drawPreview]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  function clearDraft() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    imageRef.current = null;
    setHasDraftImage(false);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setFilterPreset("original");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    setSuccess("");
    const file = event.target.files?.[0];
    if (!file) return;

    const mimeValid = ALLOWED_MIME.has(file.type.toLowerCase());
    const extValid = ALLOWED_EXT.test(file.name);
    if (!mimeValid && !extValid) {
      setError("Invalid file format. Please choose a JPG, JPEG, or PNG image.");
      event.target.value = "";
      return;
    }

    if (file.type && !ALLOWED_MIME.has(file.type.toLowerCase())) {
      setError("Invalid file format. Only JPG, JPEG, and PNG images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size >= MAX_FILE_BYTES) {
      setError("This image is too large. Please select a photo smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    const nextObjectUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextObjectUrl;

    const img = new window.Image();
    img.onload = () => {
      if (img.naturalWidth < 32 || img.naturalHeight < 32) {
        setError("Please select an image at least 32x32 pixels.");
        clearDraft();
        return;
      }
      imageRef.current = img;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setFilterPreset("original");
      setHasDraftImage(true);
    };
    img.onerror = () => {
      setError("Could not read this image file. Please try another JPG or PNG.");
      clearDraft();
    };
    img.src = nextObjectUrl;
  }

  function handleZoomChange(nextZoomRaw: number) {
    const nextZoom = clamp(nextZoomRaw, 1, 3);
    setZoom(nextZoom);
    const img = imageRef.current;
    if (!img) return;
    const { maxX, maxY } = getMaxOffset(img, nextZoom);
    setOffset((prev) => ({
      x: clamp(prev.x, -maxX, maxX),
      y: clamp(prev.y, -maxY, maxY),
    }));
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!hasDraftImage) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragStateRef.current.active || !imageRef.current) return;
    const dx = event.clientX - dragStateRef.current.startX;
    const dy = event.clientY - dragStateRef.current.startY;
    const { maxX, maxY } = getMaxOffset(imageRef.current, zoom);
    setOffset({
      x: clamp(dragStateRef.current.originX + dx, -maxX, maxX),
      y: clamp(dragStateRef.current.originY + dy, -maxY, maxY),
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    dragStateRef.current.active = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture already released.
    }
  }

  async function handleSavePhoto() {
    setError("");
    setSuccess("");
    const img = imageRef.current;
    if (!img) return;

    if (!isSupabaseConfigured()) {
      setError("Storage is not configured in this environment.");
      return;
    }

    setUploading(true);
    try {
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = EXPORT_SIZE;
      exportCanvas.height = EXPORT_SIZE;
      const ctx = exportCanvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize image export canvas.");
      }

      const ratio = EXPORT_SIZE / PREVIEW_SIZE;
      const { baseScale, maxX, maxY } = getMaxOffset(img, zoom);
      const clampedX = clamp(offset.x, -maxX, maxX) * ratio;
      const clampedY = clamp(offset.y, -maxY, maxY) * ratio;
      const drawW = img.naturalWidth * baseScale * zoom * ratio;
      const drawH = img.naturalHeight * baseScale * zoom * ratio;
      const dx = (EXPORT_SIZE - drawW) / 2 + clampedX;
      const dy = (EXPORT_SIZE - drawH) / 2 + clampedY;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
      ctx.drawImage(img, dx, dy, drawW, drawH);

      bakePixelFilter(ctx, EXPORT_SIZE, filterPreset);

      const blob = await new Promise<Blob | null>((resolve) => {
        exportCanvas.toBlob(resolve, "image/jpeg", 0.9);
      });

      if (!blob) {
        throw new Error("Could not encode cropped photo.");
      }

      if (blob.size >= MAX_FILE_BYTES) {
        throw new Error("Exported image exceeded 5 MB limit.");
      }

      const supabase = createClient();
      const filePath = `${userId}/avatar.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, blob, {
          upsert: true,
          contentType: "image/jpeg",
          cacheControl: "0",
        });

      if (uploadError) {
        throw new Error(
          uploadError.message.includes("Bucket not found")
            ? "The avatars storage bucket is not ready yet. Run supabase/migrations/018_profiles_avatars_and_standard_course_names.sql in Supabase."
            : uploadError.message
        );
      }

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);
      const bustedUrl = `${urlData.publicUrl}?v=${Date.now()}`;

      const patchRes = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar_url: bustedUrl }),
      });

      const patchBody = (await patchRes.json()) as {
        error?: string;
        profile?: { avatar_url?: string | null };
      };

      if (!patchRes.ok) {
        throw new Error(patchBody.error || "Could not save photo URL to profile.");
      }

      const finalUrl = patchBody.profile?.avatar_url ?? bustedUrl;
      onAvatarChange(finalUrl);
      window.dispatchEvent(
        new CustomEvent("orioncampus:profile-updated", {
          detail: { avatarUrl: finalUrl },
        })
      );
      clearDraft();
      setSuccess("Profile photo updated successfully.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not upload profile photo."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleRemovePhoto() {
    if (!currentAvatarUrl) return;
    setError("");
    setSuccess("");
    setRemoving(true);

    try {
      const supabase = createClient();
      const filePath = `${userId}/avatar.jpg`;
      await supabase.storage.from("avatars").remove([filePath]);

      const patchRes = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar_url: null }),
      });

      const patchBody = (await patchRes.json()) as { error?: string };
      if (!patchRes.ok) {
        throw new Error(patchBody.error || "Could not remove profile photo.");
      }

      onAvatarChange(null);
      window.dispatchEvent(
        new CustomEvent("orioncampus:profile-updated", {
          detail: { avatarUrl: null },
        })
      );
      clearDraft();
      setSuccess("Profile photo removed.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not remove profile photo."
      );
    } finally {
      setRemoving(false);
    }
  }

  const activeFilterCss =
    FILTER_PRESETS.find((preset) => preset.id === filterPreset)?.cssFilter ??
    "none";

  return (
    <div className="space-y-5">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        onChange={handleFileChange}
        disabled={disabled || uploading || removing}
        className="sr-only"
        aria-label="Choose profile photo"
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#92400E] sm:text-sm"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 text-xs leading-relaxed text-[#166534] sm:text-sm"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
            aria-hidden="true"
          />
          <span>{success}</span>
        </div>
      )}

      {!hasDraftImage ? (
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {currentAvatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentAvatarUrl}
              alt={fullName || "Student profile photo"}
              className="h-24 w-24 shrink-0 rounded-full border-2 border-[#CBD5E1] object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#DBEAFE] bg-[#EFF4FC] font-serif text-2xl font-semibold text-[#1B3B8C]">
              {getInitials(fullName)}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">
                Profile Photo
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                Upload a JPG, JPEG, or PNG image under 5 MB. Crop, zoom, and
                apply subtle academic filters before saving.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={disabled || uploading || removing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60 sm:text-sm"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{currentAvatarUrl ? "Change Photo" : "Upload Photo"}</span>
              </button>

              {currentAvatarUrl && (
                <button
                  type="button"
                  disabled={disabled || uploading || removing}
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:border-[#B45309]/50 hover:bg-[#FFFBEB] hover:text-[#92400E] disabled:opacity-60 sm:text-sm"
                >
                  {removing ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{removing ? "Removing..." : "Remove Photo"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#CBD5E1] bg-[#FAF9F6] p-5">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Square 1:1 Interactive Canvas Preview */}
            <div className="flex flex-col items-center">
              <div className="overflow-hidden rounded-lg border-2 border-[#1B3B8C]/40 bg-[#FFFFFF]">
                <canvas
                  ref={previewCanvasRef}
                  width={PREVIEW_SIZE}
                  height={PREVIEW_SIZE}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ filter: activeFilterCss }}
                  className="block h-[280px] w-[280px] cursor-grab touch-none active:cursor-grabbing"
                />
              </div>
              <p className="mt-2 text-center text-[11px] text-[#64748B]">
                Drag inside the square to reposition &middot; Exported as
                400&times;400 JPEG
              </p>
            </div>

            {/* Crop Controls & Filter Presets */}
            <div className="flex-1 space-y-5">
              {/* Zoom Slider */}
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#0F172A]">
                  <label htmlFor="avatar-zoom-slider">Zoom</label>
                  <span className="font-mono text-[#1B3B8C] tabular-nums">
                    {zoom.toFixed(2)}x
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => handleZoomChange(zoom - 0.15)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <input
                    id="avatar-zoom-slider"
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => handleZoomChange(Number(e.target.value))}
                    className="h-2 flex-1 cursor-pointer accent-[#1B3B8C]"
                  />
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => handleZoomChange(zoom + 0.15)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setOffset({ x: 0, y: 0 });
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Filter Presets */}
              <div>
                <p className="text-xs font-medium text-[#0F172A]">
                  Photo Filter Preset
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FILTER_PRESETS.map((preset) => {
                    const active = filterPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setFilterPreset(preset.id)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                            : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155] hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleSavePhoto}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{uploading ? "Uploading..." : "Crop & Save Photo"}</span>
                </button>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-60"
                >
                  Choose Different
                </button>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={clearDraft}
                  className="inline-flex items-center rounded-md px-3 py-2 text-sm font-medium text-[#64748B] hover:text-[#0F172A] disabled:opacity-60"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
