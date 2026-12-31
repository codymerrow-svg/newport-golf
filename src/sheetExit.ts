const MS = 170;
/** Lets a pull-up page slide away. React drops the page at once, so the page it dropped is put back for a moment as a picture nobody can touch, then removed.
 *  Skipped when another page takes its place, and for people who ask for less motion. */
export function sheetExit(header: HTMLElement | null): () => void {
  const page = header?.closest<HTMLElement>(".sheet"); let top = 0; const note = () => { top = page!.scrollTop; };
  page?.parentElement?.querySelectorAll(":scope > .leaving").forEach((e) => e.remove()); // a new page never shares the screen with the old one
  page?.addEventListener("scroll", note, { passive: true });
  return () => {
    const box = page?.parentElement; if (!page || !box) return; page.removeEventListener("scroll", note);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    queueMicrotask(() => {
      if (page.isConnected || !box.isConnected || box.querySelector(":scope > .sheet")) return;
      const dim = document.createElement("div"); dim.className = "scrim leaving";
      page.classList.add("leaving"); page.inert = true; page.setAttribute("aria-hidden", "true"); page.removeAttribute("id");
      box.append(dim, page); page.scrollTop = top; setTimeout(() => { dim.remove(); page.remove(); }, MS);
    });
  };
}
