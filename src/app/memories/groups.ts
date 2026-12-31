export type Item = {
  id: string;
  author: string;
  status?: string;
  mime: string;
  favorite?: boolean;
  wish: string;
  bytes: number;
};
export function cleanName(name: string) {
  return name.normalize("NFC").trim().replace(/\s+/gu, " ");
}
export function groupMemories(items: Item[], query: string, kind: string) {
  const groups = new Map<string, { name: string; items: Item[] }>();
  const match = cleanName(query).toLowerCase();
  for (const item of items) {
    const name = cleanName(item.author || "");
    const key = name.toLowerCase();
    const type = item.wish
      ? "wishes"
      : item.mime.startsWith("image/")
        ? "photos"
        : "videos";
    if (!key.includes(match) || (kind !== "all" && type !== kind)) continue;
    const group = groups.get(key) ?? { name, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
}
