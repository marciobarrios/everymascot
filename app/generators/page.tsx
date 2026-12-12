import type { Metadata } from "next";
import { Studio } from "@/components/studio";

export const metadata: Metadata = {
  title: "Studio",
  description: "Type a username and compare free avatar generators.",
};

export default function GeneratorsPage() {
  return <Studio />;
}
