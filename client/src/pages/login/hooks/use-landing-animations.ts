import { useEffect, type RefObject } from "react";

export function useLandingAnimations(
  lpScrollRef: RefObject<HTMLDivElement | null>,
  dashWrapRef: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scroller = lpScrollRef.current;
    if (!scroller || reduced) return;

    // gsap is ~112 KB and only used by this desktop-only marketing animation.
    // A static import made Vite emit a `modulepreload` for it, so every first
    // visit downloaded it even though the landing is gated behind
    // `useIsDesktop()`. Loading it on demand keeps it off the critical path and
    // skips it entirely for reduced-motion users.
    let cancelled = false;
    let teardown: (() => void) | null = null;

    void (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const extraCleanup: Array<() => void> = [];

      const ctx = gsap.context(() => {
        gsap.set(".gsap-h-line > *", { y: "108%", opacity: 0 });
        gsap.set(".gsap-h-sub", { opacity: 0, y: 28, filter: "blur(8px)" });
        gsap.set(".gsap-h-ctas", { opacity: 0, y: 20, scale: 0.95 });
        gsap.set(".gsap-h-trust > *", { opacity: 0, y: 12 });
        gsap.set(".gsap-h-dash", {
          opacity: 0,
          x: 55,
          rotateY: -14,
          scale: 0.94,
          transformPerspective: 900,
        });

        gsap
          .timeline({ defaults: { ease: "expo.out" }, delay: 0.05 })
          .to(
            ".gsap-h-line > *",
            { y: "0%", opacity: 1, stagger: 0.11, duration: 0.78, ease: "back.out(1.5)" },
            0,
          )
          .to(".gsap-h-sub", { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.85 }, 0.55)
          .to(
            ".gsap-h-ctas",
            { opacity: 1, y: 0, scale: 1, duration: 0.72, ease: "back.out(1.5)" },
            0.62,
          )
          .to(
            ".gsap-h-trust > *",
            { opacity: 1, y: 0, stagger: 0.09, duration: 0.6, ease: "back.out(1.8)" },
            0.7,
          )
          .to(
            ".gsap-h-dash",
            { opacity: 1, x: 0, rotateY: 0, scale: 1, duration: 1.2, ease: "expo.out" },
            0.3,
          );

        const dashWrap = dashWrapRef.current;
        const dashCard = dashWrap?.querySelector<HTMLElement>(".gsap-dash-card");
        if (dashWrap && dashCard) {
          const onMove = (e: MouseEvent) => {
            const r = dashWrap.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            gsap.to(dashCard, {
              rotateY: nx * 20,
              rotateX: -ny * 14,
              duration: 0.5,
              ease: "power2.out",
              transformPerspective: 900,
            });
            gsap.to(".gsap-d-l1", { x: nx * -10, y: ny * -7, duration: 0.5, ease: "power2.out" });
            gsap.to(".gsap-d-l2", { x: nx * -18, y: ny * -12, duration: 0.5, ease: "power2.out" });
            gsap.to(".gsap-d-l3", { x: nx * -26, y: ny * -16, duration: 0.5, ease: "power2.out" });
          };
          const onLeave = () => {
            gsap.to(dashCard, {
              rotateX: 0,
              rotateY: 0,
              duration: 1.0,
              ease: "elastic.out(1,0.45)",
            });
            gsap.to([".gsap-d-l1", ".gsap-d-l2", ".gsap-d-l3"], {
              x: 0,
              y: 0,
              duration: 1.0,
              ease: "elastic.out(1,0.45)",
            });
          };
          dashWrap.addEventListener("mousemove", onMove);
          dashWrap.addEventListener("mouseleave", onLeave);
          extraCleanup.push(() => {
            dashWrap.removeEventListener("mousemove", onMove);
            dashWrap.removeEventListener("mouseleave", onLeave);
          });
        }

        const addMagnetic = (selector: string) => {
          const btn = scroller.querySelector<HTMLElement>(selector);
          if (!btn) return;
          const onMove = (e: MouseEvent) => {
            const r = btn.getBoundingClientRect();
            gsap.to(btn, {
              x: (e.clientX - r.left - r.width / 2) * 0.27,
              y: (e.clientY - r.top - r.height / 2) * 0.27,
              duration: 0.35,
              ease: "power2.out",
            });
          };
          const onLeave = () =>
            gsap.to(btn, { x: 0, y: 0, duration: 0.65, ease: "elastic.out(1,0.45)" });
          btn.addEventListener("mousemove", onMove);
          btn.addEventListener("mouseleave", onLeave);
          extraCleanup.push(() => {
            btn.removeEventListener("mousemove", onMove);
            btn.removeEventListener("mouseleave", onLeave);
          });
        };
        addMagnetic(".hero-primary");
        addMagnetic(".cta-primary");

        const hiwLine = scroller.querySelector<HTMLElement>(".gsap-hiw-line");
        if (hiwLine) {
          gsap.set(hiwLine, { scaleX: 0, transformOrigin: "left center" });
          ScrollTrigger.create({
            trigger: hiwLine,
            start: "top 82%",
            scroller,
            onEnter: () => gsap.to(hiwLine, { scaleX: 1, duration: 1.1, ease: "power3.inOut" }),
            once: true,
          });
        }

        gsap.utils.toArray<HTMLElement>(".lp-step-circle").forEach((el, i) => {
          gsap.set(el, { scale: 0, rotation: -15 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            scroller,
            onEnter: () =>
              gsap.to(el, {
                scale: 1,
                rotation: 0,
                duration: 0.7,
                delay: i * 0.11,
                ease: "back.out(2.3)",
              }),
            once: true,
          });
        });

        const secPink = scroller.querySelector<HTMLElement>(".sec-card-pink");
        const secBlue = scroller.querySelector<HTMLElement>(".sec-card-blue");
        if (secPink) {
          gsap.set(secPink, { x: -60, rotateY: 15, transformPerspective: 900 });
          ScrollTrigger.create({
            trigger: secPink,
            start: "top 82%",
            scroller,
            onEnter: () => gsap.to(secPink, { x: 0, rotateY: 0, duration: 1.0, ease: "expo.out" }),
            once: true,
          });
        }
        if (secBlue) {
          gsap.set(secBlue, { x: 60, rotateY: -15, transformPerspective: 900 });
          ScrollTrigger.create({
            trigger: secBlue,
            start: "top 82%",
            scroller,
            onEnter: () =>
              gsap.to(secBlue, { x: 0, rotateY: 0, duration: 1.0, delay: 0.12, ease: "expo.out" }),
            once: true,
          });
        }

        gsap.utils.toArray<HTMLElement>(".price-card").forEach((el, i) => {
          gsap.set(el, { y: 40, scale: 0.94 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 86%",
            scroller,
            onEnter: () =>
              gsap.to(el, {
                y: 0,
                scale: 1,
                duration: 0.85,
                delay: i * 0.12,
                ease: "back.out(1.4)",
              }),
            once: true,
          });
        });
      });

      teardown = () => {
        ctx.revert();
        ScrollTrigger.getAll().forEach((t) => t.kill());
        extraCleanup.forEach((fn) => fn());
      };
    })().catch(() => {});

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [dashWrapRef, lpScrollRef]);
}
