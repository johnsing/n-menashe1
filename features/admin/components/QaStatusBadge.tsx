import type { QaStatus } from "@/features/qa/lib/qa-data";
import type { Locale } from "@/lib/i18n";

import { ADMIN_QA_STATUS_LABELS } from "../lib/messages";

export default function QaStatusBadge({
  status,
  locale,
}: {
  status: QaStatus;
  locale: Locale;
}) {
  return (
    <span className={`admin-badge admin-badge-qa-${status}`}>
      {ADMIN_QA_STATUS_LABELS[locale][status]}
    </span>
  );
}
