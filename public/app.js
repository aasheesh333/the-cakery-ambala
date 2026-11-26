/* The Cakery — small, hand-rolled interactions. */
(() => {
  "use strict";

  /* ---------- sticky header state ---------- */
  const head = document.getElementById("siteHead");
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      head.classList.toggle("is-stuck", window.scrollY > 12);
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- the shelf: lightbox ---------- */
  const cakes = [
    {
      src: "/img/m01.webp",
      cap: "A&K — ivory two-tier wedding cake, fresh roses, hand-cut gold initials."
    },
    {
      src: "/img/m05.webp",
      cap: "Shivam — Minecraft birthday cake, every figure modelled by hand."
    },
    {
      src: "/img/m08.webp",
      cap: "Radhika — chocolate with gold script and a sheer organza cage."
    },
    {
      src: "/img/m02.webp",
      cap: "A&B — lavender anniversary cake with a pearl arch and sugar roses."
    },
    {
      src: "/img/m10.webp",
      cap: "Arhaan — fifth birthday, mint dinosaur and a lot of buttercream grass."
    },
    {
      src: "/img/m11.webp",
      cap: "I&S — ivory and gold monogram with sugar roses."
    },
    {
      src: "/img/m09.webp",
      cap: "Bhanni — blush ruffles, red ribbon, gold lettering."
    },
    {
      src: "/img/m06.webp",
      cap: "Congratulations — lilac finish, gold script, pale blooms."
    },
    {
      src: "/img/m04.webp",
      cap: "M&h — white two-tier with deep red roses."
    }
  ];

  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const tiles = Array.from(document.querySelectorAll(".tile"));
  let current = 0;

  const paint = (i) => {
    current = (i + cakes.length) % cakes.length;
    const cake = cakes[current];
    lbImg.src = cake.src;
    lbImg.alt = cake.cap;
    lbCap.textContent = cake.cap;
  };

  const open = (i) => {
    paint(i);
    if (typeof lb.showModal === "function") lb.showModal();
    else lb.setAttribute("open", "");
  };

  tiles.forEach((tile) => {
    tile.addEventListener("click", () => open(Number(tile.dataset.i)));
  });

  document.getElementById("lbClose").addEventListener("click", () => lb.close());
  document.getElementById("lbPrev").addEventListener("click", () => paint(current - 1));
  document.getElementById("lbNext").addEventListener("click", () => paint(current + 1));

  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); paint(current - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); paint(current + 1); }
  });

  /* click on the backdrop closes (the image itself doesn't) */
  lb.addEventListener("click", (e) => {
    if (e.target === lb) lb.close();
  });

  /* swipe on touch */
  let startX = null;
  lb.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 48) paint(current + (dx < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  /* ---------- "what we make" preview stack ---------- */
  const rows = Array.from(document.querySelectorAll(".menu-row"));
  const views = Array.from(document.querySelectorAll("#viewStack img"));
  const showView = (i) => {
    views.forEach((img, n) => img.classList.toggle("is-on", n === i));
  };
  rows.forEach((row, i) => {
    row.addEventListener("pointerenter", () => showView(i));
    row.addEventListener("focusin", () => showView(i));
  });

  /* ---------- reveal on scroll ---------- */
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  /* hero + plate play on load */
  const release = (el, delay) => {
    if (delay) el.style.transitionDelay = delay;
    el.classList.add("is-in");
  };
  const opening = document.querySelectorAll(".rise, .plate, .hero-figure figcaption");
  opening.forEach((el, i) => {
    if (reduced.matches) { el.classList.add("is-in"); return; }
    requestAnimationFrame(() => release(el, el.style.getPropertyValue("--d") ? "" : `${i * 90}ms`));
  });

  if ("IntersectionObserver" in window && !reduced.matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- mark active nav item ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => {
          const on = a.getAttribute("href") === "#" + entry.target.id;
          a.style.color = on ? "var(--ink)" : "";
        });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    sections.forEach((s) => navIo.observe(s));
  }

  /* everything wired: cancel the inline fallback that would otherwise unhide */
  if (window.__cakeryGuard) clearTimeout(window.__cakeryGuard);
})();
