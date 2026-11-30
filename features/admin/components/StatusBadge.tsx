import type { Locale } from "@/lib/i18n";

import { ADMIN_STATUS_LABELS } from "../lib/messages";
import type { ContactStatus } from "../lib/types";

export default function StatusBadge({
  status,
  locale,
}: {
  status: ContactStatus;
  locale: Locale;
}) {
  return (
    <span className={`admin-badge admin-badge-${status}`}>
      {ADMIN_STATUS_LABELS[locale][status]}
    </span>
  );
}
