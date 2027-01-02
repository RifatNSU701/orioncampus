export const CHAT_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const CHAT_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type ChatAllowedMimeType = (typeof CHAT_ALLOWED_MIME_TYPES)[number];
export type ChatRoomType =
  | "course_broadcast"
  | "direct_message"
  | "admin_custom_group";
export type ChatAttachmentType = "image" | "pdf";

export interface ChatCurrentUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: "admin" | "student";
  isAdmin: boolean;
}

export interface ChatRoomSummary {
  id: string;
  roomType: ChatRoomType;
  courseId: string | null;
  courseSlug: string | null;
  courseTitle: string | null;
  title: string;
  description: string | null;
  memberCount: number;
  updatedAt: string;
  peer: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    institute: string | null;
    sharedCourses: string[];
  } | null;
}

export interface ChatClassmate {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  institute: string | null;
  sharedCourses: string[];
}

export interface ChatMessageItem {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string | null;
  senderRole: "admin" | "student";
  body: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  attachmentType: ChatAttachmentType | null;
  attachmentSizeBytes: number | null;
  createdAt: string;
}

export interface ChatRoomsPayload {
  schemaReady: boolean;
  currentUser: ChatCurrentUser;
  courseBroadcasts: ChatRoomSummary[];
  customGroups: ChatRoomSummary[];
  directMessages: ChatRoomSummary[];
  classmates: ChatClassmate[];
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value.trim());
}

export function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "File";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeAttachmentFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[^\w.\-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || "attachment").slice(0, 80);
}

export function buildDmPairKey(userA: string, userB: string): string {
  return [userA, userB].sort().join(":");
}
