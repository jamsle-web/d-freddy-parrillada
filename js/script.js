(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const preloader = document.querySelector(".preloader");

  // Preloader
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      preloader?.classList.add("done");
      document.body.classList.remove("is-loading");
    }, 850);
  });

  // Header on scroll
  const updateHeader = () => {
    header?.classList.toggle("scrolled", window.scrollY > 24);
  };

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  // Mobile navigation
  menuToggle?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");

    menuToggle.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });

  navLinks?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.classList.remove("active");
      menuToggle?.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });

  // Scroll reveal animations
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    });

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  // Feature carousel
  const cards = [...document.querySelectorAll(".feature-card")];
  const dots = [...document.querySelectorAll(".feature-dots button")];

  let current = 0;
  let carouselTimer = null;

  const showCard = index => {
    if (!cards.length) return;

    current = (index + cards.length) % cards.length;

    cards.forEach((card, i) => {
      card.classList.toggle("active", i === current);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === current);
    });
  };

  const stopCarousel = () => {
    if (carouselTimer) {
      window.clearInterval(carouselTimer);
    }

    carouselTimer = null;
  };

  const startCarousel = () => {
    stopCarousel();

    if (!reduceMotion && cards.length > 1) {
      carouselTimer = window.setInterval(() => {
        showCard(current + 1);
      }, 5600);
    }
  };

  document.querySelector(".feature-next")?.addEventListener("click", () => {
    showCard(current + 1);
    startCarousel();
  });

  document.querySelector(".feature-prev")?.addEventListener("click", () => {
    showCard(current - 1);
    startCarousel();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      showCard(i);
      startCarousel();
    });
  });

  document.querySelector("#featureStage")?.addEventListener("mouseenter", stopCarousel);
  document.querySelector("#featureStage")?.addEventListener("mouseleave", startCarousel);

  showCard(0);
  startCarousel();

  // Menu category filter
  const tabs = [...document.querySelectorAll(".menu-tab")];
  const items = [...document.querySelectorAll(".menu-item")];

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      tabs.forEach(item => {
        const active = item === tab;

        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      items.forEach(item => {
        item.classList.toggle(
          "is-hidden",
          filter !== "all" && item.dataset.category !== filter
        );
      });
    });
  });

  // Cinematic pinned story with GSAP + ScrollTrigger
  const story = document.querySelector("#fireStory");
  const scenes = [...document.querySelectorAll(".fire-scene")];
  const progress = document.querySelector(".fire-progress i");
  const counter = document.querySelector(".fire-counter span");

  if (
    !reduceMotion &&
    story &&
    scenes.length === 3 &&
    window.gsap &&
    window.ScrollTrigger
  ) {
    gsap.registerPlugin(ScrollTrigger);

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: story,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,

        onUpdate: self => {
          if (progress) {
            progress.style.width = `${self.progress * 100}%`;
          }

          if (counter) {
            counter.textContent = String(
              Math.min(3, Math.floor(self.progress * 3) + 1)
            ).padStart(2, "0");
          }
        }
      }
    });

    timeline
      .to(scenes[0], {
        autoAlpha: 0,
        y: -28,
        duration: 0.25
      }, 0.26)

      .fromTo(
        scenes[1],
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.2
        },
        0.34
      )

      .to(scenes[1], {
        autoAlpha: 0,
        y: -28,
        duration: 0.2
      }, 0.61)

      .fromTo(
        scenes[2],
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.2
        },
        0.69
      );

    gsap.to(".fire-bg", {
      scale: 1.12,
      ease: "none",

      scrollTrigger: {
        trigger: story,
        start: "top top",
        end: "bottom bottom",
        scrub: 1
      }
    });
  }

  // Hero parallax
  const hero = document.querySelector(".hero");
  const heroImage = document.querySelector(".hero-image");

  if (
    !reduceMotion &&
    hero &&
    heroImage &&
    window.matchMedia("(hover:hover)").matches
  ) {
    hero.addEventListener("pointermove", event => {
      const rect = hero.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      heroImage.style.transform =
        `scale(1.06) translate(${x * -10}px, ${y * -8}px)`;
    });

    hero.addEventListener("pointerleave", () => {
      heroImage.style.transform = "scale(1.04)";
    });
  }

  // Automatic footer year
  const year = document.querySelector("#year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }
})();
