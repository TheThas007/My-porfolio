/**
 * Unified smooth anchor scrolling helper.
 * Provides accurate offset so headings and content are never obscured by the fixed glass navbar.
 * Integrates seamlessly with Lenis desktop smooth scrolling and native mobile scrolling.
 */
export function scrollToSection(hrefOrId: string) {
  if (typeof window === "undefined") return;

  const cleanId = hrefOrId.replace(/^#\/?/, "").replace(/^\//, "");

  if (!cleanId || cleanId === "home") {
    const lenis = (window as any).__lenis;
    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(0, { offset: 0, duration: 0.75 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    window.history.pushState(null, "", "#home");
    return;
  }

  const target = document.getElementById(cleanId);
  if (target) {
    // 92px offset to comfortably clear the fixed navbar (height ~64px) with aesthetic breathing room
    const lenis = (window as any).__lenis;
    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(target, { offset: -92, duration: 0.75 });
    } else {
      const targetTop = target.getBoundingClientRect().top + window.scrollY - 92;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    }
    window.history.pushState(null, "", `#${cleanId}`);
  }
}

