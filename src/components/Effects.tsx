"use client";
import { useEffect } from "react";

/* Magnetic hover on the primary CTA only ([data-magnetic]); hover-capable devices, motion allowed. */
export function Effects() {
  useEffect(() => {
    const ok = () => matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const find = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>("[data-magnetic]") : null);
    const move = (e: PointerEvent) => {
      const b = find(e);
      if (!b || !ok()) return;
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`;
    };
    const out = (e: PointerEvent) => { const b = find(e); if (b) b.style.translate = ""; };
    // ponytail: svg goo filter repaints hero; desktop-only, drop filter if FPS dips.
    let raf = 0;
    const goo = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>("[data-goo]") : null);
    const place = (sec: HTMLElement, x: number, y: number) => {
      sec.style.setProperty("--gx", `${x}px`);
      sec.style.setProperty("--gy", `${y}px`);
      sec.querySelector(".goo")?.classList.add("on");
    };
    const gmove = (e: PointerEvent) => {
      const sec = goo(e);
      if (!sec || !ok() || raf) return;
      const { clientX, clientY } = e;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = sec.getBoundingClientRect();
        place(sec, clientX - r.left, clientY - r.top);
      });
    };
    const gleave = (e: Event) => { goo(e)?.querySelector(".goo")?.classList.remove("on"); };
    const gfocus = (e: FocusEvent) => {
      const sec = goo(e);
      if (!sec || !ok()) return;
      const r = sec.getBoundingClientRect(), f = (e.target as HTMLElement).getBoundingClientRect();
      place(sec, f.left - r.left + f.width / 2, f.top - r.top + f.height / 2);
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerout", out);
    document.addEventListener("pointermove", gmove);
    document.addEventListener("pointerleave", gleave, true);
    document.addEventListener("focusin", gfocus);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerout", out);
      document.removeEventListener("pointermove", gmove); document.removeEventListener("pointerleave", gleave, true);
      document.removeEventListener("focusin", gfocus);
    };
  }, []);
  return null;
}
