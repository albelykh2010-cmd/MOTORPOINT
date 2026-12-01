import { createElement, useEffect, useRef, type HTMLAttributes } from "react";

/** Registers each mounted element, including cards added after the initial render. */
export function useReveal() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || element.closest("dialog")) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const show = () => element.classList.add("is-revealed");
    if (preference.matches) {
      show();
      return;
    }
    element.classList.add("scroll-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show();
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" },
    );
    observer.observe(element);
    preference.addEventListener("change", show);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", show);
    };
  }, []);
  return ref;
}

export default function Reveal({
  as = "div",
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { as?: "div" | "article" | "button" }) {
  const ref = useReveal();
  return createElement(as, { ...props, className, ref }, children);
}
