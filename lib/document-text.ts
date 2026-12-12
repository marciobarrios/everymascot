/** Text embedded for each catalog item. Keep in sync with public/embeddings.bin. */
export function documentText(
  item: { name: string; description: string; tags: string[] },
  sourceName: string,
): string {
  return `${item.name}. ${item.description} Tags: ${item.tags.join(", ")}. Source: ${sourceName}.`;
}
