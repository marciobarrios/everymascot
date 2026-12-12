import type { Metadata } from "next";
import { SourcesBoard } from "@/components/sources-board";

export const metadata: Metadata = {
  title: "Sources",
  description: "Licences for every mascot and avatar source in the directory.",
};

export default function SourcesPage() {
  return <SourcesBoard />;
}
