"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Download,
  FileText,
  Loader2,
  Megaphone,
  MessageSquare,
  Paperclip,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  CHAT_ALLOWED_MIME_TYPES,
  CHAT_MAX_FILE_BYTES,
  formatFileSize,
  type ChatAttachmentType,
  type ChatClassmate,
  type ChatMessageItem,
  type ChatRoomsPayload,
  type ChatRoomSummary,
  type ChatRoomType,
} from "@/lib/chat-helpers";

interface MessagesClientProps {
  initialRoomId?: string;
  initialCourseParam?: string;
}

interface PendingAttachment {
  url: string;
  name: string;
  type: ChatAttachmentType;
  size: number;
}

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return "OC";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function roomTypeLabel(type: ChatRoomType): string {
  if (type === "course_broadcast") return "Course Room";
  if (type === "admin_custom_group") return "Custom Group";
  return "Direct Message";
}

function roomTypeBadgeClass(type: ChatRoomType): string {
  if (type === "course_broadcast") {
    return "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]";
  }
  if (type === "admin_custom_group") {
    return "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]";
  }
  return "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]";
}

export function MessagesClient({
  initialRoomId = "",
  initialCourseParam = "",
}: MessagesClientProps) {
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState("");
  const [payload, setPayload] = useState<ChatRoomsPayload | null>(null);

  const [sidebarTab, setSidebarTab] = useState<"chats" | "classmates">("chats");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messagesError, setMessagesError] = useState("");

  const [draft, setDraft] = useState("");
  const [pendingAttachment, setPendingAttachment] =
    useState<PendingAttachment | null>(null);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [composerError, setComposerError] = useState("");
  const [startingDmId, setStartingDmId] = useState<string | null>(null);
  const [deletingMsgId, setDeletingMsgId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const senderCacheRef = useRef<
    Map<string, { name: string; avatarUrl: string | null; role: "admin" | "student" }>
  >(new Map());

  const allRooms = useMemo(() => {
    if (!payload) return [];
    return [
      ...payload.courseBroadcasts,
      ...payload.customGroups,
      ...payload.directMessages,
    ];
  }, [payload]);

  const activeRoom = useMemo<ChatRoomSummary | null>(() => {
    if (!activeRoomId) return null;
    return allRooms.find((r) => r.id === activeRoomId) ?? null;
  }, [allRooms, activeRoomId]);

  const loadRooms = useCallback(
    async (selectInitial: boolean) => {
      setLoadingRooms(true);
      setRoomsError("");
      try {
        const res = await fetch("/api/chat/rooms", { cache: "no-store" });
        const data = (await res.json()) as ChatRoomsPayload & { error?: string };
        if (!res.ok) {
          setRoomsError(data.error || "Could not load messages.");
          return;
        }
        setPayload(data);

        // Prime sender cache from currentUser, classmates, and DM peers.
        senderCacheRef.current.set(data.currentUser.id, {
          name: data.currentUser.fullName,
          avatarUrl: data.currentUser.avatarUrl,
          role: data.currentUser.role,
        });
        for (const c of data.classmates) {
          senderCacheRef.current.set(c.id, {
            name: c.fullName,
            avatarUrl: c.avatarUrl,
            role: "student",
          });
        }
        for (const dm of data.directMessages) {
          if (dm.peer) {
            senderCacheRef.current.set(dm.peer.id, {
              name: dm.peer.fullName,
              avatarUrl: dm.peer.avatarUrl,
              role: "student",
            });
          }
        }

        if (selectInitial) {
          const combined = [
            ...data.courseBroadcasts,
            ...data.customGroups,
            ...data.directMessages,
          ];
          let chosen: ChatRoomSummary | undefined;
          if (initialRoomId) {
            chosen = combined.find((r) => r.id === initialRoomId);
          }
          if (!chosen && initialCourseParam) {
            const target = initialCourseParam.trim().toLowerCase();
            chosen = data.courseBroadcasts.find(
              (r) =>
                r.courseId?.toLowerCase() === target ||
                r.courseSlug?.toLowerCase() === target
            );
          }
          if (!chosen) {
            chosen = combined[0];
          }
          if (chosen) {
            setActiveRoomId(chosen.id);
            if (initialRoomId || initialCourseParam) {
              setMobileShowChat(true);
            }
          }
        }
      } catch {
        setRoomsError("Could not reach the server to load messages.");
      } finally {
        setLoadingRooms(false);
      }
    },
    [initialRoomId, initialCourseParam]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRooms(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRooms]);

  const fetchMessages = useCallback(async (roomId: string, silent = false) => {
    if (!silent) {
      setLoadingMessages(true);
      setMessagesError("");
    }
    try {
      const res = await fetch(
        `/api/chat/rooms/${encodeURIComponent(roomId)}/messages`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        messages?: ChatMessageItem[];
        error?: string;
      };
      if (!res.ok) {
        if (!silent) {
          setMessagesError(data.error || "Could not load conversation.");
        }
        return;
      }
      const rows = Array.isArray(data.messages) ? data.messages : [];
      for (const m of rows) {
        senderCacheRef.current.set(m.senderId, {
          name: m.senderName,
          avatarUrl: m.senderAvatarUrl,
          role: m.senderRole,
        });
      }
      setMessages(rows);
    } catch {
      if (!silent) {
        setMessagesError("Could not reach the server to load messages.");
      }
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }, []);

  // Load messages + subscribe to Supabase Realtime postgres_changes when room changes
  useEffect(() => {
    if (!activeRoomId || !payload?.schemaReady) return;
    const loadTimer = window.setTimeout(() => {
      void fetchMessages(activeRoomId, false);
    }, 0);

    if (!isSupabaseConfigured()) {
      return () => window.clearTimeout(loadTimer);
    }
    const supabase = createClient();

    const channel = supabase
      .channel(`chat-room-${activeRoomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `room_id=eq.${activeRoomId}`,
        },
        (evt) => {
          const row = evt.new as {
            id: string;
            room_id: string;
            sender_id: string;
            body: string | null;
            attachment_url: string | null;
            attachment_name: string | null;
            attachment_type: ChatAttachmentType | null;
            attachment_size_bytes: number | null;
            deleted_at: string | null;
            created_at: string;
          };
          if (!row?.id || row.deleted_at) return;

          const cached = senderCacheRef.current.get(row.sender_id);
          if (!cached) {
            void fetchMessages(activeRoomId, true);
            return;
          }

          const incoming: ChatMessageItem = {
            id: row.id,
            roomId: row.room_id,
            senderId: row.sender_id,
            senderName: cached.name,
            senderAvatarUrl: cached.avatarUrl,
            senderRole: cached.role,
            body: row.body,
            attachmentUrl: row.attachment_url,
            attachmentName: row.attachment_name,
            attachmentType: row.attachment_type,
            attachmentSizeBytes: row.attachment_size_bytes,
            createdAt: row.created_at,
          };

          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_messages",
          filter: `room_id=eq.${activeRoomId}`,
        },
        (evt) => {
          const row = evt.new as { id?: string; deleted_at?: string | null };
          if (row?.id && row.deleted_at) {
            setMessages((prev) => prev.filter((m) => m.id !== row.id));
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "chat_messages",
          filter: `room_id=eq.${activeRoomId}`,
        },
        (evt) => {
          const oldRow = evt.old as { id?: string };
          if (oldRow?.id) {
            setMessages((prev) => prev.filter((m) => m.id !== oldRow.id));
          }
        }
      )
      .subscribe();

    return () => {
      window.clearTimeout(loadTimer);
      void supabase.removeChannel(channel);
    };
  }, [activeRoomId, payload?.schemaReady, fetchMessages]);

  // Smoothly scroll to the newest message whenever message count increases
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeRoomId]);

  // Close image preview lightbox on Escape
  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxImage]);

  async function handleStartDm(classmate: ChatClassmate) {
    setStartingDmId(classmate.id);
    setRoomsError("");
    try {
      const res = await fetch("/api/chat/dm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ peer_user_id: classmate.id }),
      });
      const data = (await res.json()) as {
        room?: ChatRoomSummary;
        error?: string;
      };
      if (!res.ok || !data.room) {
        setRoomsError(data.error || "Could not start direct message.");
        return;
      }

      const newRoom = data.room;
      setPayload((prev) => {
        if (!prev) return prev;
        const exists = prev.directMessages.some((dm) => dm.id === newRoom.id);
        return {
          ...prev,
          directMessages: exists
            ? prev.directMessages
            : [newRoom, ...prev.directMessages],
        };
      });
      setActiveRoomId(newRoom.id);
      setSidebarTab("chats");
      setMobileShowChat(true);
    } catch {
      setRoomsError("Could not reach the server to open direct message.");
    } finally {
      setStartingDmId(null);
    }
  }

  async function handleFileSelected(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !activeRoomId) return;

    setComposerError("");
    if (file.size > CHAT_MAX_FILE_BYTES) {
      setComposerError("File exceeds the 5 MB limit.");
      return;
    }

    const mime = file.type.toLowerCase();
    if (
      !CHAT_ALLOWED_MIME_TYPES.includes(
        mime as (typeof CHAT_ALLOWED_MIME_TYPES)[number]
      )
    ) {
      setComposerError(
        "Only JPEG, PNG, WebP images and PDF documents are allowed."
      );
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("room_id", activeRoomId);

      const res = await fetch("/api/chat/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as Partial<PendingAttachment> & {
        error?: string;
      };
      if (!res.ok || !data.url || !data.type || !data.name || !data.size) {
        setComposerError(data.error || "Could not upload attachment.");
        return;
      }
      setPendingAttachment({
        url: data.url,
        name: data.name,
        type: data.type,
        size: data.size,
      });
    } catch {
      setComposerError("Network error while uploading attachment.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSend() {
    if (!activeRoomId || sending || uploading) return;
    const trimmed = draft.trim();
    if (!trimmed && !pendingAttachment) return;

    setSending(true);
    setComposerError("");
    try {
      const res = await fetch(
        `/api/chat/rooms/${encodeURIComponent(activeRoomId)}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            body: trimmed || undefined,
            attachment_url: pendingAttachment?.url,
            attachment_name: pendingAttachment?.name,
            attachment_type: pendingAttachment?.type,
            attachment_size_bytes: pendingAttachment?.size,
          }),
        }
      );

      const data = (await res.json()) as {
        message?: ChatMessageItem;
        error?: string;
      };
      if (!res.ok || !data.message) {
        setComposerError(data.error || "Could not send message.");
        return;
      }

      const sent = data.message;
      senderCacheRef.current.set(sent.senderId, {
        name: sent.senderName,
        avatarUrl: sent.senderAvatarUrl,
        role: sent.senderRole,
      });
      setMessages((prev) => {
        if (prev.some((m) => m.id === sent.id)) return prev;
        return [...prev, sent];
      });
      setDraft("");
      setPendingAttachment(null);
    } catch {
      setComposerError("Could not reach the server to send message.");
    } finally {
      setSending(false);
    }
  }

  async function handleAdminDeleteMessage(messageId: string) {
    setDeletingMsgId(messageId);
    setComposerError("");
    try {
      const res = await fetch(
        `/api/admin/chat/messages/${encodeURIComponent(messageId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setComposerError(data.error || "Could not delete message.");
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    } catch {
      setComposerError("Could not reach the server to delete message.");
    } finally {
      setDeletingMsgId(null);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBroadcasts = useMemo(() => {
    if (!payload) return [];
    if (!normalizedQuery) return payload.courseBroadcasts;
    return payload.courseBroadcasts.filter((r) =>
      r.title.toLowerCase().includes(normalizedQuery)
    );
  }, [payload, normalizedQuery]);

  const filteredGroups = useMemo(() => {
    if (!payload) return [];
    if (!normalizedQuery) return payload.customGroups;
    return payload.customGroups.filter(
      (r) =>
        r.title.toLowerCase().includes(normalizedQuery) ||
        (r.description ?? "").toLowerCase().includes(normalizedQuery)
    );
  }, [payload, normalizedQuery]);

  const filteredDms = useMemo(() => {
    if (!payload) return [];
    if (!normalizedQuery) return payload.directMessages;
    return payload.directMessages.filter(
      (r) =>
        r.title.toLowerCase().includes(normalizedQuery) ||
        (r.peer?.institute ?? "").toLowerCase().includes(normalizedQuery)
    );
  }, [payload, normalizedQuery]);

  const filteredClassmates = useMemo(() => {
    if (!payload) return [];
    if (!normalizedQuery) return payload.classmates;
    return payload.classmates.filter(
      (c) =>
        c.fullName.toLowerCase().includes(normalizedQuery) ||
        (c.institute ?? "").toLowerCase().includes(normalizedQuery) ||
        c.sharedCourses.some((sc) => sc.toLowerCase().includes(normalizedQuery))
    );
  }, [payload, normalizedQuery]);

  if (loadingRooms) {
    return (
      <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-10 text-center">
        <Loader2
          className="mx-auto h-6 w-6 animate-spin text-[#1B3B8C]"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm text-[#475569]">
          Loading your Course Rooms, Groups, and Direct Messages...
        </p>
      </div>
    );
  }

  if (roomsError && !payload) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
          <div>
            <p className="font-semibold">Could not open Messages</p>
            <p className="mt-1">{roomsError}</p>
          </div>
        </div>
      </div>
    );
  }

  if (payload && !payload.schemaReady) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
          <div>
            <p className="font-semibold">Messaging schema pending setup</p>
            <p className="mt-1">
              Apply{" "}
              <code className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-xs">
                supabase/migrations/022_student_communication_and_chat.sql
              </code>{" "}
              in Supabase to activate Course Rooms, Custom Groups, Direct
              Messages, and file attachments.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!payload) return null;

  const renderRoomButton = (room: ChatRoomSummary) => {
    const selected = room.id === activeRoomId;
    return (
      <button
        key={room.id}
        type="button"
        onClick={() => {
          setActiveRoomId(room.id);
          setComposerError("");
          setPendingAttachment(null);
          setMobileShowChat(true);
        }}
        className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
          selected
            ? "border-[#1B3B8C] bg-[#EFF4FC]"
            : "border-transparent hover:border-[#E2E8F0] hover:bg-[#FAF9F6]"
        }`}
      >
        {room.roomType === "direct_message" && room.peer?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={room.peer.avatarUrl}
            alt={room.peer.fullName}
            className="mt-0.5 h-9 w-9 shrink-0 rounded-full border border-[#CBD5E1] object-cover"
          />
        ) : (
          <span
            className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
              room.roomType === "course_broadcast"
                ? "border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]"
                : room.roomType === "admin_custom_group"
                  ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                  : "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
            }`}
          >
            {room.roomType === "course_broadcast" ? (
              <Megaphone className="h-4 w-4" aria-hidden="true" />
            ) : room.roomType === "admin_custom_group" ? (
              <Users className="h-4 w-4" aria-hidden="true" />
            ) : (
              getInitials(room.title)
            )}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-sm font-semibold ${
              selected ? "text-[#1B3B8C]" : "text-[#0F172A]"
            }`}
          >
            {room.title}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
            {room.roomType === "direct_message"
              ? room.peer?.institute || "Classmate Direct Message"
              : `${room.memberCount} member${room.memberCount === 1 ? "" : "s"}`}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="w-full space-y-4">
      {roomsError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]"
        >
          <span>{roomsError}</span>
          <button
            type="button"
            onClick={() => setRoomsError("")}
            aria-label="Dismiss error"
            className="text-[#92400E] hover:opacity-75"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Full-Width 2-Pane Communication Workspace */}
      <div className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] lg:flex lg:h-[calc(100vh-190px)] lg:min-h-[600px]">
        {/* Left Navigation Panel */}
        <aside
          className={`flex w-full flex-col border-[#E2E8F0] bg-[#FFFFFF] lg:w-[340px] lg:shrink-0 lg:border-r ${
            mobileShowChat ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="space-y-3 border-b border-[#E2E8F0] p-4">
            <div className="flex rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-1">
              <button
                type="button"
                onClick={() => setSidebarTab("chats")}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sidebarTab === "chats"
                    ? "bg-[#1B3B8C] text-[#FFFFFF]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Chats ({allRooms.length})
              </button>
              <button
                type="button"
                onClick={() => setSidebarTab("classmates")}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sidebarTab === "classmates"
                    ? "bg-[#1B3B8C] text-[#FFFFFF]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Classmates ({payload.classmates.length})
              </button>
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  sidebarTab === "chats"
                    ? "Filter rooms or messages..."
                    : "Search classmates or courses..."
                }
                aria-label="Search rooms or classmates"
                className="block w-full rounded-md border border-[#CBD5E1] bg-[#FAF9F6] py-2 pr-3 pl-9 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {sidebarTab === "chats" ? (
              <div className="space-y-5">
                {/* Course Broadcast Rooms */}
                <div>
                  <p className="px-2 pb-1.5 text-[10.5px] font-semibold tracking-wider text-[#64748B] uppercase">
                    Course Rooms ({filteredBroadcasts.length})
                  </p>
                  {filteredBroadcasts.length === 0 ? (
                    <p className="px-2 py-2 text-xs text-[#94A3B8]">
                      Enroll in a course to join its broadcast room.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {filteredBroadcasts.map(renderRoomButton)}
                    </div>
                  )}
                </div>

                {/* Admin Custom Groups */}
                <div>
                  <p className="px-2 pb-1.5 text-[10.5px] font-semibold tracking-wider text-[#64748B] uppercase">
                    Custom Groups ({filteredGroups.length})
                  </p>
                  {filteredGroups.length === 0 ? (
                    <p className="px-2 py-2 text-xs text-[#94A3B8]">
                      No custom study groups assigned yet.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {filteredGroups.map(renderRoomButton)}
                    </div>
                  )}
                </div>

                {/* Direct Messages */}
                <div>
                  <p className="px-2 pb-1.5 text-[10.5px] font-semibold tracking-wider text-[#64748B] uppercase">
                    Direct Messages ({filteredDms.length})
                  </p>
                  {filteredDms.length === 0 ? (
                    <p className="px-2 py-2 text-xs text-[#94A3B8]">
                      Switch to Classmates to start a private conversation.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {filteredDms.map(renderRoomButton)}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredClassmates.length === 0 ? (
                  <p className="px-2 py-6 text-center text-xs text-[#64748B]">
                    No classmates match your search or enrolled courses yet.
                  </p>
                ) : (
                  filteredClassmates.map((peer) => (
                    <div
                      key={peer.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-3"
                    >
                      <div className="flex items-start gap-3">
                        {peer.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={peer.avatarUrl}
                            alt={peer.fullName}
                            className="h-9 w-9 shrink-0 rounded-full border border-[#CBD5E1] object-cover"
                          />
                        ) : (
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] text-xs font-semibold text-[#1B3B8C]">
                            {getInitials(peer.fullName)}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {peer.fullName}
                          </p>
                          <p className="truncate text-[11px] text-[#64748B]">
                            {peer.institute || "OrionCampus Student"}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {peer.sharedCourses.map((course) => (
                              <span
                                key={course}
                                className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-1.5 py-0.5 text-[10px] font-medium text-[#1B3B8C]"
                              >
                                {course}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={startingDmId === peer.id}
                        onClick={() => void handleStartDm(peer)}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#1B3B8C] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
                      >
                        {startingDmId === peer.id ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <MessageSquare
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        )}
                        <span>Message</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Right Live Chat Panel */}
        <section
          className={`min-w-0 flex-1 flex-col bg-[#FAF9F6] ${
            mobileShowChat ? "flex" : "hidden lg:flex"
          }`}
        >
          {!activeRoom ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] text-[#1B3B8C]">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-serif text-xl font-semibold text-[#0F172A]">
                Select a conversation
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-[#475569]">
                Pick a Course Room, Custom Group, or classmate Direct Message on
                the left to start collaborating in real time.
              </p>
            </div>
          ) : (
            <>
              {/* Room Header */}
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#FFFFFF] px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    aria-label="Back to rooms"
                    className="inline-flex rounded-md border border-[#CBD5E1] bg-[#FAF9F6] p-1.5 text-[#0F172A] lg:hidden"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-serif text-lg font-semibold text-[#0F172A] sm:text-xl">
                        {activeRoom.title}
                      </h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${roomTypeBadgeClass(
                          activeRoom.roomType
                        )}`}
                      >
                        {roomTypeLabel(activeRoom.roomType)}
                      </span>
                    </div>
                    {activeRoom.description && (
                      <p className="mt-0.5 truncate text-xs text-[#64748B]">
                        {activeRoom.description}
                      </p>
                    )}
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-3 py-1 font-mono text-xs text-[#334155] tabular-nums">
                  <Users className="h-3.5 w-3.5 text-[#64748B]" />
                  {activeRoom.memberCount} member
                  {activeRoom.memberCount === 1 ? "" : "s"}
                </span>
              </header>

              {/* Message Feed */}
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {loadingMessages ? (
                  <div className="flex items-center justify-center py-12 text-sm text-[#475569]">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1B3B8C]" />
                    Loading conversation...
                  </div>
                ) : messagesError ? (
                  <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
                    {messagesError}
                  </div>
                ) : messages.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#FFFFFF] px-6 py-12 text-center">
                    <p className="text-sm font-medium text-[#0F172A]">
                      No messages yet in this room
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Share a question, study note, screenshot, or PDF guide
                      below.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderId === payload.currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${isMine ? "justify-end" : "justify-start"}`}
                      >
                        {!isMine &&
                          (msg.senderAvatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={msg.senderAvatarUrl}
                              alt={msg.senderName}
                              className="mt-1 h-8 w-8 shrink-0 rounded-full border border-[#CBD5E1] object-cover"
                            />
                          ) : (
                            <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DBEAFE] bg-[#EFF4FC] text-[10px] font-semibold text-[#1B3B8C]">
                              {getInitials(msg.senderName)}
                            </span>
                          ))}

                        <div
                          className={`max-w-[82%] space-y-1.5 sm:max-w-[70%] ${
                            isMine ? "items-end" : "items-start"
                          } flex flex-col`}
                        >
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748B]">
                            <span className="font-semibold text-[#334155]">
                              {isMine ? "You" : msg.senderName}
                            </span>
                            {msg.senderRole === "admin" && (
                              <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#1B3B8C] uppercase">
                                Admin
                              </span>
                            )}
                            <span suppressHydrationWarning>
                              {formatMessageTime(msg.createdAt)}
                            </span>
                            {payload.currentUser.isAdmin && (
                              <button
                                type="button"
                                disabled={deletingMsgId === msg.id}
                                onClick={() =>
                                  void handleAdminDeleteMessage(msg.id)
                                }
                                title="Delete message"
                                aria-label="Delete message"
                                className="rounded p-0.5 text-[#94A3B8] hover:bg-[#FEE2E2] hover:text-[#991B1B] disabled:opacity-50"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>

                          <div
                            className={`rounded-xl border px-4 py-2.5 text-sm leading-relaxed ${
                              isMine
                                ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                                : "border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A]"
                            }`}
                          >
                            {msg.body && (
                              <p className="whitespace-pre-wrap break-words">
                                {msg.body}
                              </p>
                            )}

                            {msg.attachmentUrl &&
                              msg.attachmentType === "image" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLightboxImage({
                                      url: msg.attachmentUrl!,
                                      name: msg.attachmentName || "Image",
                                    })
                                  }
                                  className={`block overflow-hidden rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] ${
                                    msg.body ? "mt-2.5" : ""
                                  }`}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={msg.attachmentUrl}
                                    alt={msg.attachmentName || "Attachment"}
                                    className="max-h-60 max-w-[280px] object-cover"
                                  />
                                </button>
                              )}

                            {msg.attachmentUrl &&
                              msg.attachmentType === "pdf" && (
                                <a
                                  href={msg.attachmentUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                                    isMine
                                      ? "border-[#FFFFFF]/30 bg-[#FFFFFF]/10 text-[#FFFFFF] hover:bg-[#FFFFFF]/20"
                                      : "border-[#CBD5E1] bg-[#FAF9F6] text-[#0F172A] hover:bg-[#EFF4FC]"
                                  } ${msg.body ? "mt-2.5" : ""}`}
                                >
                                  <FileText
                                    className={`h-5 w-5 shrink-0 ${
                                      isMine
                                        ? "text-[#FFFFFF]"
                                        : "text-[#1B3B8C]"
                                    }`}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold">
                                      {msg.attachmentName || "Document.pdf"}
                                    </p>
                                    <p
                                      className={`text-[10.5px] ${
                                        isMine
                                          ? "text-[#FFFFFF]/80"
                                          : "text-[#64748B]"
                                      }`}
                                    >
                                      PDF &middot;{" "}
                                      {formatFileSize(msg.attachmentSizeBytes)}
                                    </p>
                                  </div>
                                  <Download className="h-4 w-4 shrink-0" />
                                </a>
                              )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Composer */}
              <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] p-4">
                {composerError && (
                  <p
                    role="alert"
                    className="mb-2.5 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]"
                  >
                    {composerError}
                  </p>
                )}

                {pendingAttachment && (
                  <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] px-3 py-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      {pendingAttachment.type === "pdf" ? (
                        <FileText className="h-4 w-4 shrink-0 text-[#1B3B8C]" />
                      ) : (
                        <Paperclip className="h-4 w-4 shrink-0 text-[#1B3B8C]" />
                      )}
                      <span className="truncate font-medium text-[#0F172A]">
                        {pendingAttachment.name}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-[#475569]">
                        ({formatFileSize(pendingAttachment.size)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingAttachment(null)}
                      aria-label="Remove attachment"
                      className="rounded p-0.5 text-[#475569] hover:bg-[#DBEAFE] hover:text-[#0F172A]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-end gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => void handleFileSelected(e)}
                  />
                  <button
                    type="button"
                    disabled={uploading || sending}
                    onClick={() => fileInputRef.current?.click()}
                    title="Attach Photo or PDF (max 5 MB)"
                    className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FAF9F6] px-3 text-xs font-medium text-[#334155] transition-colors hover:border-[#1B3B8C]/40 hover:bg-[#EFF4FC] hover:text-[#1B3B8C] disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Paperclip className="h-4 w-4" />
                    )}
                    <span className="hidden sm:inline">
                      {uploading ? "Uploading..." : "Attach Photo / PDF"}
                    </span>
                  </button>

                  <textarea
                    rows={1}
                    maxLength={4000}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSend();
                      }
                    }}
                    placeholder="Write a message (Enter to send, Shift+Enter for new line)..."
                    className="min-h-[42px] max-h-32 flex-1 resize-none rounded-md border border-[#CBD5E1] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:bg-[#FFFFFF] focus:outline-none"
                  />

                  <button
                    type="button"
                    disabled={
                      sending || uploading || (!draft.trim() && !pendingAttachment)
                    }
                    onClick={() => void handleSend()}
                    className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-50 sm:text-sm"
                  >
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Send</span>
                  </button>
                </div>
                <p className="mt-1.5 text-[10.5px] text-[#94A3B8]">
                  Supports JPEG, PNG, WebP images and PDF files strictly under 5
                  MB.
                </p>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Full-Size Image Lightbox */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.name}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] max-w-5xl flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3">
              <p className="truncate text-sm font-semibold text-[#0F172A]">
                {lightboxImage.name}
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxImage.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#1B3B8C] hover:bg-[#EFF4FC]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Open Original</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  aria-label="Close image preview"
                  className="rounded p-1 text-[#64748B] hover:bg-[#FAF9F6] hover:text-[#0F172A]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-[#FAF9F6] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxImage.url}
                alt={lightboxImage.name}
                className="mx-auto max-h-[78vh] w-auto rounded-md border border-[#E2E8F0]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
