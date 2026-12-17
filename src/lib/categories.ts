export type BusinessCategory = {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  status?: string;
  sortOrder?: number;
  coverImage?: string;
  businessCount?: number;
  _count?: { businesses: number };
};

export function categoryPath(categories: BusinessCategory[], id: string) {
  const path: BusinessCategory[] = [];
  const visited = new Set<string>();
  let node = categories.find((item) => item.id === id);
  while (node && !visited.has(node.id)) {
    visited.add(node.id);
    path.unshift(node);
    node = categories.find((item) => item.id === node!.parentId);
  }
  return path;
}

export function orderedCategories(categories: BusinessCategory[]) {
  const result: { category: BusinessCategory; depth: number }[] = [];
  const seen = new Set<string>();
  const visit = (parentId: string | null, depth: number) => {
    categories
      .filter((item) => (item.parentId || null) === parentId)
      .sort(
        (a, b) =>
          (a.sortOrder || 0) - (b.sortOrder || 0) ||
          a.name.localeCompare(b.name),
      )
      .forEach((category) => {
        if (seen.has(category.id)) return;
        seen.add(category.id);
        result.push({ category, depth });
        visit(category.id, depth + 1);
      });
  };
  visit(null, 0);
  return result;
}

const catalogueCode = /^(mc(?:00[1-9]|01[0-7]))-/;

export function discoveryCategoryRoots(categories: BusinessCategory[], currentOnly = false) {
  const active = categories.filter((item) => !item.status || item.status === "ACTIVE");
  const all = orderedCategories(active)
    .filter(({ depth }) => depth === 0)
    .map(({ category }) => category);
  const branded = all.flatMap((root) => {
    const code = catalogueCode.exec(root.slug)?.[1] ??
      active
        .filter((item) => item.parentId === root.id)
        .map((item) => catalogueCode.exec(item.slug)?.[1])
        .find(Boolean);
    return code ? [{ root, code }] : [];
  });
  // Keep all existing options if the new catalogue has not fully arrived.
  const ready = branded.length === 17 && new Set(branded.map(({ code }) => code)).size === 17;
  if (!ready && !currentOnly) {
    return { main: all, legacy: [], ready: false };
  }
  const main = branded.sort((a, b) => a.code.localeCompare(b.code)).map(({ root }) => root);
  const ids = new Set(main.map(({ id }) => id));
  return { main, legacy: currentOnly ? [] : all.filter(({ id }) => !ids.has(id)), ready };
}
