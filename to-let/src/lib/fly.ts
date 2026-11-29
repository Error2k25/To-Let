/** Animates a heart from `from` into the header's list button ([data-list-target]). */
export function flyToList(from: Element) {
  const target = document.querySelector("[data-list-target]");
  if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  // Header may be hidden off-screen while scrolled; fall back to the top-right corner.
  const bx = b.bottom > 0 ? b.left + b.width / 2 : window.innerWidth - 40;
  const by = b.bottom > 0 ? b.top + b.height / 2 : 24;
  const dx = bx - (a.left + a.width / 2);
  const dy = by - (a.top + a.height / 2);

  const el = document.createElement("div");
  el.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="#ff5a3c"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  Object.assign(el.style, {
    position: "fixed",
    left: `${a.left + a.width / 2 - 11}px`,
    top: `${a.top + a.height / 2 - 11}px`,
    zIndex: "100",
    pointerEvents: "none",
  });
  document.body.appendChild(el);
  el.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(1.6)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.4)`, opacity: 0.2 },
    ],
    { duration: 700, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
  ).onfinish = () => el.remove();
}
