import ZmanimTrainApp from "@/features/zmanim/components/ZmanimTrainApp";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Zmanim Train",
  description:
    "Live zmanim and Shabbat times for Jerusalem, Haifa, Tiberias and more, presented as a station departure board.",
  locale: "en_US",
});

export default function CalendarPage() {
  return <ZmanimTrainApp />;
}
