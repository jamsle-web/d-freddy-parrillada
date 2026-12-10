
(() => {
  "use strict";

  const doc = document;
  const win = window;

  const header = doc.querySelector("#header");
  const menuToggle = doc.querySelector(".menu-toggle");
  const navigation = doc.querySelector("#navigation");
  const yearElement = doc.querySelector("#currentYear");

  const reducedMotion = win.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const desktopMotion = win.matchMedia(
    "(min-width: 851px) and (hover: hover)"
  ).matches;

  /* -------------------------------------------------------
     BASICS
  ------------------------------------------------------- */

  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  /*
   * Keep the page visible if JS doesn't initialize.
   * Reveal animation CSS is activated only after setup.
   */

  doc.documentElement.classList.add("js-ready");

  /* -------------------------------------------------------
     HEADER SCROLL STATE
  ------------------------------------------------------- */

  let lastScrollY = win.scrollY;
  let scrollTicking = false;

  function updateHeader() {
    if (!header) return;

    const currentY = win.scrollY;

    header.classList.toggle("scrolled", currentY > 35);

    lastScrollY = currentY;
    scrollTicking = false;
  }

  win.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;

      scrollTicking = true;
      win.requestAnimationFrame(updateHeader);
    },
    { passive: true }
  );

  updateHeader();

  /* -------------------------------------------------------
     MOBILE NAVIGATION
  ------------------------------------------------------- */

  function closeNavigation() {
    if (!menuToggle || !navigation) return;

    menuToggle.classList.remove("active");
    navigation.classList.remove("open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir navegación");

    doc.body.classList.remove("menu-open");
  }

  function openNavigation() {
    if (!menuToggle || !navigation) return;

    menuToggle.classList.add("active");
    navigation.classList.add("open");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Cerrar navegación");

    doc.body.classList.add("menu-open");
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen =
      navigation?.classList.contains("open") ?? false;

    if (isOpen) {
      closeNavigation();
    } else {
      openNavigation();
    }
  });

  navigation?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  doc.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNavigation();
    }
  });

  win.addEventListener("resize", () => {
    if (win.innerWidth > 850) {
      closeNavigation();
    }
  });

  /* -------------------------------------------------------
     IMAGE ERROR FALLBACK
  ------------------------------------------------------- */

  doc.querySelectorAll("img").forEach((image) => {
    image.addEventListener(
      "error",
      () => {
        image.classList.add("image-failed");

        /*
         * Preserve card/background layout.
         * Avoid repeated error processing.
         */

        image.dataset.failed = "true";
      },
      { once: true }
    );
  });

  /* -------------------------------------------------------
     INTERSECTION OBSERVER REVEALS
     Works without GSAP.
  ------------------------------------------------------- */

  const revealElements = [...doc.querySelectorAll(".reveal")];

  function revealAll() {
    revealElements.forEach((element) => {
      element.classList.add("is-visible");
    });
  }

  if (reducedMotion || !("IntersectionObserver" in win)) {
    revealAll();
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }

  /* -------------------------------------------------------
     GSAP SCROLL MOTION ENHANCEMENT
     Native reveal observer remains the fallback.
  ------------------------------------------------------- */

  function initGSAP() {
    if (
      reducedMotion ||
      !win.gsap ||
      !win.ScrollTrigger
    ) {
      return;
    }

    const gsap = win.gsap;
    const ScrollTrigger = win.ScrollTrigger;

    gsap.registerPlugin(ScrollTrigger);

    /*
     * Hero image slow parallax.
     * Motion is intentionally subtle to avoid excessive
     * movement and visual fatigue.
     */

    const heroImage = doc.querySelector(".hero-background img");

    if (heroImage && desktopMotion) {
      gsap.to(heroImage, {
        yPercent: 8,
        scale: 1.1,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 1.2
        }
      });
    }

    /*
     * Cinematic image parallax on selected sections.
     */

    if (desktopMotion) {
      doc.querySelectorAll(
        ".statement-image img, .final-cta-bg"
      ).forEach((image) => {
        gsap.fromTo(
          image,
          { yPercent: -4 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: image.closest("section"),
              start: "top bottom",
              end: "bottom top",
              scrub: 1
            }
          }
        );
      });
    }

    /*
     * Section heading entrance.
     * Skip items already visible, so there is no double reveal.
     */

    doc.querySelectorAll(".section-heading").forEach((heading) => {
      const items = heading.querySelectorAll(".eyebrow, .section-title");

      items.forEach((item) => {
        if (item.classList.contains("is-visible")) return;

        gsap.fromTo(
          item,
          {
            y: 24,
            autoAlpha: 0
          },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: heading,
              start: "top 82%",
              once: true
            }
          }
        );
      });
    });

    /*
     * Gentle image zoom-in on scroll.
     */

    doc.querySelectorAll(
      ".signature-card, .gallery-item"
    ).forEach((card) => {
      const image = card.querySelector("img");

      if (!image) return;

      gsap.fromTo(
        image,
        { scale: 1.08 },
        {
          scale: 1,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true
          }
        }
      );
    });

    ScrollTrigger.refresh();
  }

  /*
   * GSAP scripts are loaded with defer before this script.
   * If CDN is blocked, native CSS and IntersectionObserver
   * effects continue to work.
   */

  initGSAP();

  /* -------------------------------------------------------
     HERO POINTER DEPTH
  ------------------------------------------------------- */

  const hero = doc.querySelector(".hero");
  const heroImage = doc.querySelector(".hero-background img");

  if (
    hero &&
    heroImage &&
    desktopMotion &&
    !reducedMotion &&
    !win.gsap
  ) {
    let pointerFrame = null;

    hero.addEventListener("pointermove", (event) => {
      if (pointerFrame) {
        win.cancelAnimationFrame(pointerFrame);
      }

      pointerFrame = win.requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();

        const normalizedX =
          (event.clientX - rect.left) / rect.width - 0.5;

        const normalizedY =
          (event.clientY - rect.top) / rect.height - 0.5;

        heroImage.style.transform =
          `scale(1.06) translate(${normalizedX * -10}px, ${normalizedY * -8}px)`;
      });
    });

    hero.addEventListener("pointerleave", () => {
      heroImage.style.transform = "scale(1.04)";
    });
  }

  /* -------------------------------------------------------
     MAGNETIC-LITE BUTTON MICROINTERACTION
     Small translation only; no cursor chasing.
  ------------------------------------------------------- */

  if (desktopMotion && !reducedMotion) {
    doc.querySelectorAll(
      ".hero-actions .glass-button, .final-cta .glass-button"
    ).forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();

        const x =
          (event.clientX - rect.left - rect.width / 2) * 0.04;

        const y =
          (event.clientY - rect.top - rect.height / 2) * 0.04;

        button.style.transform =
          `translate3d(${x}px, ${y}px, 0)`;
      });

      button.addEventListener("pointerleave", () => {
        button.style.transform = "";
      });
    });
  }

  /* -------------------------------------------------------
     ANCHOR OFFSET
     Smooth scroll respects fixed header height.
  ------------------------------------------------------- */

  doc.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");

      if (!href || href === "#") return;

      const target = doc.querySelector(href);

      if (!target) return;

      event.preventDefault();

      const headerHeight =
        header?.getBoundingClientRect().height ?? 0;

      const targetTop =
        target.getBoundingClientRect().top +
        win.scrollY -
        headerHeight -
        12;

      win.scrollTo({
        top: targetTop,
        behavior: reducedMotion ? "auto" : "smooth"
      });

      closeNavigation();
    });
  });

})();
