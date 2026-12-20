"use client";

import { useEffect } from "react";

/**
 * Keeps the app inside the part of the screen the person can see, so the question box sits right
 * above the on-screen keyboard and the chat's last words sit right above the box.
 *
 * On an iPhone the keyboard does not make the page shorter. Safari slides the whole page up to
 * show the box instead, which pushed the top bar away and could leave the box high on the screen
 * with an empty gap under it. Here the page itself never scrolls (html.app-locked), and the app is
 * sized to the visible part of the screen (the visual viewport) and placed where that part is
 * (--app-h, --app-top). Android Chrome resizes the page itself (interactive-widget in
 * app/layout.tsx), and there the two numbers simply match the window.
 *
 * Pinch zoom also changes the visible part; while the page is zoomed nothing is changed, so a
 * zoomed page pans as the browser usually does.
 */
export function useKeyboardViewport() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("app-locked");
    const vv = window.visualViewport;
    if (!vv) return () => root.classList.remove("app-locked");

    let frame = 0;
    const apply = () => {
      frame = 0;
      if (Math.abs(vv.scale - 1) > 0.01) return;
      const h = Math.round(vv.height);
      const top = Math.max(0, Math.round(vv.offsetTop));
      root.style.setProperty("--app-h", `${h}px`);
      root.style.setProperty("--app-top", `${top}px`);
      // A keyboard (or a large accessory bar) takes more than a toolbar's height off the screen.
      const open = window.innerHeight - h > 120 || (vv.height < window.screen.height * 0.6 && isTyping());
      root.classList.toggle("kb-open", open);
      // The page is locked, but iOS can still nudge the window while the keyboard opens.
      if (window.scrollY !== 0 && !open) window.scrollTo(0, 0);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    vv.addEventListener("resize", schedule);
    vv.addEventListener("scroll", schedule);
    window.addEventListener("orientationchange", schedule);
    // The keyboard's own animation can end after the last resize event on some iPhones.
    const late = () => window.setTimeout(schedule, 350);
    window.addEventListener("focusin", late);
    window.addEventListener("focusout", late);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      vv.removeEventListener("resize", schedule);
      vv.removeEventListener("scroll", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.removeEventListener("focusin", late);
      window.removeEventListener("focusout", late);
      root.classList.remove("app-locked", "kb-open");
      root.style.removeProperty("--app-h");
      root.style.removeProperty("--app-top");
    };
  }, []);

  // The app bar's height, for the siddur to slide it away by exactly that much (--top-h).
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".convo > .top");
    if (!bar || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty("--top-h", `${bar.offsetHeight}px`));
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);
}

/** A text field has the focus (a keyboard may be up). */
function isTyping(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return !["button", "checkbox", "radio", "range", "submit", "file", "color"].includes(el.type);
  return (el as HTMLElement).isContentEditable === true;
}
