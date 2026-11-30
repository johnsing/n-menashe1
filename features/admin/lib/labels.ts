import type { Locale } from "@/lib/i18n";

import {
  ADMIN_STATUS_LABELS,
  ADMIN_TOPIC_LABELS,
} from "./messages";
import type { ContactStatus, ContactTopic } from "./types";

export function contactStatusLabel(
  locale: Locale,
  status: ContactStatus,
) {
  return ADMIN_STATUS_LABELS[locale][status];
}

export function contactTopicLabel(
  locale: Locale,
  topic: ContactTopic,
) {
  return ADMIN_TOPIC_LABELS[locale][topic];
}
