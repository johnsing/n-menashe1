import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Q&A Community",
  description:
    "Ask questions about the sources and read answers reviewed by the N-MENASHE team.",
  locale: "en_US",
});

export default function QaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
