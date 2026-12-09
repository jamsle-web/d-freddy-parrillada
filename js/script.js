
(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktopQuery = window.matchMedia("(min-width: 761px)");

  const header = $(".site-header");
  const preloader = $(".preloader");
  const menuToggle = $(".menu-toggle");
  const navLinks = $(".nav-links");

  /* =====================================================
     PRELOADER
  ===================================================== */

  const hidePreloader = () => {
    preloader?.classList.add("done");
    document.body.classList.remove("is-loading");
  };

  if (document.readyState === "complete") {
    window.setTimeout(hidePreloader, 350);
  } else {
    window.addEventListener("load", () => {
      window.setTimeout(hidePreloader, 350);
    }, { once: true });
  }

  // Safety fallback: the site must not remain hidden if an external image stalls.
  window.setTimeout(hidePreloader, 2600);

  /* =====================================================
     HEADER
  ===================================================== */

  const updateHeader = () => {
    header?.classList.toggle("scrolled", window.scrollY > 30);
  };

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* =====================================================
     MOBILE NAVIGATION
  ===================================================== */

  const closeMenu = () => {
    navLinks?.classList.remove("open");
    menuToggle?.classList.remove("active");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("menu-open");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks?.classList.toggle("open") ?? false;

    menuToggle.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("menu-open", isOpen);
  });

  $$(".nav-links a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });

  /* =====================================================
     FOOTER YEAR
  ===================================================== */

  const year = $("#year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  /* =====================================================
     MENU FILTER
  ===================================================== */

  const filterButtons = $$(".menu-tab");
  const menuCards = $$(".menu-card");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach(item => {
        const active = item === button;

        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      menuCards.forEach(card => {
        const visible = filter === "all" || card.dataset.category === filter;

        card.classList.toggle("is-hidden", !visible);

        if (visible && window.gsap && !reduceMotion) {
          gsap.fromTo(
            card,
            { autoAlpha: 0, y: 18 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.45,
              ease: "power2.out",
              clearProps: "opacity,visibility,transform"
            }
          );
        }
      });
    });
  });

  /* =====================================================
     STORY RAIL — HORIZONTAL SCROLL ON DESKTOP
  ===================================================== */

  const storySection = $(".story-section");
  const storyViewport = $(".story-viewport");
  const storyTrack = $(".story-track");
  const storyProgress = $(".story-progress i");
  const storyCounter = $(".story-counter");

  let storyTrigger = null;

  const updateStoryProgress = progress => {
    if (storyProgress) {
      storyProgress.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
    }

    if (storyCounter) {
      const current = Math.min(3, Math.floor(progress * 3) + 1);
      storyCounter.innerHTML = `${String(current).padStart(2, "0")} <b>/ 03</b>`;
    }
  };

  /* =====================================================
     GSAP ANIMATIONS
  ===================================================== */

  const initAnimations = () => {
    if (!window.gsap || !window.ScrollTrigger || reduceMotion) {
      $$(".reveal").forEach(element => element.classList.add("is-visible"));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* HERO INTRO */

    const heroTimeline = gsap.timeline({
      defaults: { ease: "power3.out" }
    });

    heroTimeline
      .from(".hero-eyebrow", {
        y: 18,
        autoAlpha: 0,
        duration: 0.8
      })
      .from(".hero-title span", {
        yPercent: 110,
        autoAlpha: 0,
        duration: 1.05,
        stagger: 0.12
      }, "-=0.35")
      .from(".hero-title em", {
        yPercent: 85,
        autoAlpha: 0,
        duration: 1.1
      }, "-=0.7")
      .from(".hero-description", {
        y: 20,
        autoAlpha: 0,
        duration: 0.7
      }, "-=0.65")
      .from(".hero-actions .button", {
        y: 15,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.12
      }, "-=0.45")
      .from(".hero-bottom", {
        y: 12,
        autoAlpha: 0,
        duration: 0.6
      }, "-=0.3");

    /* EDITORIAL REVEALS */

    $$(".reveal").forEach(element => {
      gsap.fromTo(
        element,
        {
          autoAlpha: 0,
          y: 34
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true
          }
        }
      );
    });

    /* IMAGE PARALLAX */

    $$(".intro-visual img, .gallery-item img").forEach(image => {
      gsap.fromTo(
        image,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: image,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
          }
        }
      );
    });

    /* HERO IMAGE PARALLAX */

    const heroImage = $(".hero-media img");

    if (heroImage) {
      gsap.to(heroImage, {
        yPercent: 13,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });
    }

    /* SPECIALTY IMAGE REVEAL */

    $$(".specialty-card").forEach((card, index) => {
      const image = $("img", card);

      if (!image) return;

      gsap.fromTo(
        image,
        { scale: 1.13, clipPath: "inset(8% 4% 8% 4% round 28px)" },
        {
          scale: 1,
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 86%",
            once: true
          }
        }
      );
    });

    /* HORIZONTAL STORY — DESKTOP ONLY */

    const media = gsap.matchMedia();

    media.add("(min-width: 761px)", () => {
      if (!storySection || !storyViewport || !storyTrack) return;

      const distance = () => Math.max(
        0,
        storyTrack.scrollWidth - window.innerWidth + 72
      );

      if (distance() <= 0) return;

      const horizontalTween = gsap.to(storyTrack, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: storySection,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: storyViewport,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,

          onUpdate: self => {
            updateStoryProgress(self.progress);
          }
        }
      });

      storyTrigger = horizontalTween.scrollTrigger;

      return () => {
        storyTrigger = null;
        updateStoryProgress(0);
      };
    });

    /* STORY RAIL — MOBILE NATURAL SCROLL */

    media.add("(max-width: 760px)", () => {
      updateStoryProgress(0);

      const panels = $$(".story-panel");

      if (!panels.length || !("IntersectionObserver" in window)) return;

      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const index = panels.indexOf(entry.target);
          updateStoryProgress((index + 1) / panels.length);
        });
      }, {
        root: storyTrack,
        threshold: 0.6
      });

      panels.forEach(panel => observer.observe(panel));

      return () => observer.disconnect();
    });

    /* REFRESH AFTER FONTS AND IMAGES */

    window.addEventListener("load", () => {
      ScrollTrigger.refresh();
    }, { once: true });

    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
    });
  };

  /* =====================================================
     3D CARD TILT — POINTER DEVICES ONLY
  ===================================================== */

  const initCardTilt = () => {
    if (
      reduceMotion ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    $$(".specialty-card, .menu-card").forEach(card => {
      let frame = null;

      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * 3;
        const rotateX = (0.5 - y) * 3;

        if (frame) cancelAnimationFrame(frame);

        frame = requestAnimationFrame(() => {
          card.style.transform =
            `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
        });
      });

      card.addEventListener("pointerleave", () => {
        if (frame) cancelAnimationFrame(frame);

        card.style.transform =
          "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
      });
    });
  };

  /* =====================================================
     BUTTON POINTER FEEDBACK
  ===================================================== */

  const initButtonFeedback = () => {
    if (
      reduceMotion ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    $$(".button").forEach(button => {
      button.addEventListener("pointermove", event => {
        const rect = button.getBoundingClientRect();

        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 3;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 3;

        button.style.transform =
          `translate3d(${x}px, ${y - 2}px, 0)`;
      });

      button.addEventListener("pointerleave", () => {
        button.style.transform = "";
      });
    });
  };

  /* =====================================================
     FALLBACK REVEALS
  ===================================================== */

  const initFallbackReveals = () => {
    if (window.gsap && window.ScrollTrigger && !reduceMotion) return;

    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach(element => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -30px 0px"
    });

    $$(".reveal").forEach(element => observer.observe(element));
  };

  /* =====================================================
     INITIALIZE
  ===================================================== */

  const initialize = () => {
    initFallbackReveals();
    initAnimations();
    initCardTilt();
    initButtonFeedback();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }

})();
