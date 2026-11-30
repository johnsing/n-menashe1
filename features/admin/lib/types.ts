import type { Video } from "@/features/videos/lib/video-data";

export interface AdminIdentity {
  id: string;
  email: string;
}

export interface AdminVideo extends Video {
  createdAt: string;
}

export type ContactStatus = "new" | "read" | "archived";

export type ContactTopic =
  | "general"
  | "accessibility"
  | "content"
  | "other";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: ContactTopic;
  message: string;
  locale: "he" | "en";
  status: ContactStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  videos: number;
  questions: number;
  messages: number;
  newMessages: number;
}

export interface QaCounts {
  all: number;
  new: number;
  published: number;
  archived: number;
}

export interface MessageCounts {
  all: number;
  new: number;
  read: number;
  archived: number;
}
