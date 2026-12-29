export const layouts = {
  auto: "Auto Fit",
  single: "Fit to One Page",
  multi: "Multi Page",
};
export type Layout = keyof typeof layouts;

// Fixed-width table columns keep wrapped row heights stable across page breaks.
// Minimise pages first, then prefer balanced breaks before section headings.
export function partitions(heights: number[], sections: boolean[], notes: boolean[], budget: number) {
  const n = heights.length;
  const cost = Array<number>(n + 1).fill(Infinity);
  const next = Array<number>(n);
  cost[n] = 0;
  for (let start = n - 1; start >= 0; start--) {
    let used = 0;
    for (let end = start + 1; end <= n; end++) {
      used += heights[end - 1];
      if (used > budget) break;
      if (end < n && sections[end - 1]) continue;
      const penalty = end === n || sections[end] ? 0 : notes[end] ? 2 : 0.07;
      const score = 100 + (1 - used / budget) ** 2 + penalty + cost[end];
      if (score < cost[start]) {
        cost[start] = score;
        next[start] = end;
      }
    }
  }
  const pages: number[][] = [];
  for (let i = 0; i < n; i = next[i]) {
    if (!next[i]) return null;
    pages.push([i, next[i]]);
  }
  return pages;
}

export function paginate(source: HTMLElement, output: HTMLElement, mode: Layout) {
  const rows = Array.from(source.querySelectorAll("tbody tr"));
  const sections = rows.map(r => r.classList.contains("programme-section"));
  const notes = rows.map(r => r.classList.contains("programme-note"));
  const footer = source.querySelector<HTMLElement>(".doc-end")!;
  const height = (node: Element) => node.getBoundingClientRect().height;
  // Footer has an auto top margin. Measure the space up to its reserved slot,
  // including notes, totals and repeated headings even when the page overflows.
  function measure(tightness: number) {
    source.style.setProperty("--tight", String(tightness));
    const bottom = source.getBoundingClientRect().bottom -
      parseFloat(getComputedStyle(source).paddingBottom) - height(footer) - 18;
    const spare = bottom - footer.previousElementSibling!.getBoundingClientRect().bottom;
    return spare;
  }
  let pages = [[0, rows.length]];
  let blocked = false;
  if (measure(0) < 0) {
    const limit = mode === "multi" ? 0 : mode === "single" ? 1 : 0.78;
    if (measure(limit) >= 0) {
      let lo = 0, hi = limit;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        if (measure(mid) >= 0) hi = mid;
        else lo = mid;
      }
      measure(hi);
    } else {
      // For long programmes reduce whitespace before adding another sheet.
      // Keep the original font sizes across every page.
      function splitAt(density: number) {
        const spare = measure(density);
        const heights = rows.map(height);
        const budget = spare + heights.reduce((sum, h) => sum + h, 0);
        return partitions(heights, sections, notes, budget);
      }
      let split = splitAt(0);
      if (mode !== "multi" && (!split || split.length > 2)) {
        const target = splitAt(.55);
        if (target && (!split || target.length < split.length)) {
          split = target;
          for (const density of [.15, .3, .45, .55]) {
            const candidate = splitAt(density);
            if (candidate && candidate.length <= target.length) {
              split = candidate;
              break;
            }
          }
        } else measure(0);
      }
      if (split?.length) pages = split;
      else blocked = true;
    }
  }
  const fragment = document.createDocumentFragment();
  pages.forEach(([start, end], index) => {
    const page = source.cloneNode(true) as HTMLElement;
    page.querySelectorAll("tbody tr").forEach((row, i) => {
      if (i < start || i >= end) row.remove();
    });
    if (index < pages.length - 1) {
      page.querySelectorAll(".doc-sum,.doc-notes").forEach(node => node.remove());
    }
    if (pages.length > 1) {
      const number = document.createElement("span");
      number.className = "page-count";
      number.textContent = "Page " + (index + 1) + " of " + pages.length;
      page.querySelector(".agenda-brand,.doc-mast")!.prepend(number);
    }
    const frame = document.createElement("div");
    frame.className = "page-frame";
    frame.append(page);
    fragment.append(frame);
  });
  output.replaceChildren(fragment);
  return { count: pages.length, blocked };
}
