import { MyListView } from "@/components/catalog/MyListView";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Mi lista" };

export default function MyListPage() {
  return <MyListView />
}
