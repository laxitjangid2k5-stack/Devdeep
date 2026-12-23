/* ==========================================================================
   LUXURY INDIAN WEDDING INVITATION — PAGE-BY-PAGE MOTION & LOGIC
   ========================================================================== */

const WEDDING_CONFIG = {
  coupleNames: "Deepika & Dewanshu",
  // Target wedding date & time: Barat Swagat on 25th January 2027 at 6:00 PM IST
  weddingDateISO: "2027-01-25T18:00:00+05:30",
  // Optional custom MP3 path, e.g. "assets/music/wedding-theme.mp3"
  musicSrc: ""
};

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.remove("no-js");

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof gsap !== "undefined";
  const hasScrollTrigger = typeof ScrollTrigger !== "undefined";

  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ------------------------------------------------------------------------
     1. AMBIENT AUDIO CONTROLLER (MP3 + Web Audio Classical Tanpura Fallback)
     ------------------------------------------------------------------------ */
  const musicToggle = document.getElementById("music-toggle");
  const audioEl = document.getElementById("wedding-audio");

  const AudioAmbience = (() => {
    let isPlaying = false;
    let usingSynth = false;
    let audioCtx = null;
    let masterGain = null;
    let chimeTimer = null;
    let activeNodes = [];

    function stopSynth() {
      if (chimeTimer) {
        clearInterval(chimeTimer);
        chimeTimer = null;
      }
      if (masterGain && audioCtx) {
        masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
      }
      setTimeout(() => {
        activeNodes.forEach((n) => {
          try { n.stop(); } catch (_) {}
        });
        activeNodes = [];
      }, 650);
    }

    function playChimeNote(freq) {
      if (!audioCtx || !masterGain || !isPlaying) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.9);
    }

    function startSynth() {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 1.8);

      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(620, audioCtx.currentTime);

      masterGain.connect(filter);
      filter.connect(audioCtx.destination);

      const droneFreqs = [130.81, 196.0, 261.63];
      droneFreqs.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = idx === 1 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        g.gain.setValueAtTime(idx === 0 ? 0.12 : 0.07, audioCtx.currentTime);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        activeNodes.push(osc);
      });

      const ragaNotes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      let noteIdx = 0;
      playChimeNote(ragaNotes[0]);
      chimeTimer = setInterval(() => {
        noteIdx = (noteIdx + Math.floor(Math.random() * 2) + 1) % ragaNotes.length;
        playChimeNote(ragaNotes[noteIdx]);
      }, 2400);
    }

    function updateUI() {
      if (!musicToggle) return;
      musicToggle.classList.toggle("is-playing", isPlaying);
      musicToggle.setAttribute("aria-pressed", String(isPlaying));
      const label = musicToggle.querySelector(".music-label");
      if (label) label.textContent = isPlaying ? "Playing" : "Music";
    }

    async function play() {
      if (isPlaying) return;
      isPlaying = true;
      updateUI();

      if (audioEl && WEDDING_CONFIG.musicSrc) {
        try {
          if (!audioEl.src) audioEl.src = WEDDING_CONFIG.musicSrc;
          audioEl.volume = 0.55;
          await audioEl.play();
          usingSynth = false;
          return;
        } catch (_) {}
      }

      usingSynth = true;
      startSynth();
    }

    function pause() {
      if (!isPlaying) return;
      isPlaying = false;
      updateUI();

      if (audioEl && !usingSynth) audioEl.pause();
      else stopSynth();
    }

    function toggle() {
      if (isPlaying) pause();
      else play();
    }

    return { play, pause, toggle };
  })();

  if (musicToggle) {
    musicToggle.addEventListener("click", () => AudioAmbience.toggle());
  }

  /* ------------------------------------------------------------------------
     2. CANVAS GOLD DUST & FALLING FLOWER PETALS
     ------------------------------------------------------------------------ */
  function createGoldDustEngine(canvasId, count = 40) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let active = true;
    let rafId = null;

    function resize() {
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
    }

    function initParticles() {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.7,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.35 - 0.12,
        alpha: Math.random() * 0.55 + 0.2,
        phase: Math.random() * Math.PI * 2
      }));
    }

    function draw() {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.18;
        p.y += p.vy;
        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.5));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230, 207, 150, ${twinkle})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    initParticles();
    draw();
    window.addEventListener("resize", resize);

    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        active = entry.isIntersecting;
        if (active && !rafId) draw();
        if (!active && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      });
    }, { threshold: 0.02 }).observe(canvas);
  }

  function createPetalEngine(canvasId, count = 18) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    const colors = [
      "rgba(182, 123, 126, 0.55)",
      "rgba(220, 168, 170, 0.52)",
      "rgba(216, 157, 60, 0.45)",
      "rgba(245, 232, 212, 0.55)"
    ];
    let width = 0;
    let height = 0;
    let petals = [];
    let active = true;
    let rafId = null;

    function resize() {
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
    }

    function spawnPetal(randomY = false) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20,
        size: Math.random() * 6 + 6,
        vy: Math.random() * 0.75 + 0.45,
        vx: (Math.random() - 0.5) * 0.45,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        sway: Math.random() * 0.02 + 0.01,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function draw() {
      if (!active) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        pt.y += pt.vy;
        pt.x += pt.vx + Math.sin(pt.y * pt.sway) * 0.45;
        pt.angle += pt.spin;
        if (pt.y > height + 24) petals[i] = spawnPetal(false);

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.angle);
        ctx.scale(1, Math.cos(pt.angle * 0.8) * 0.5 + 0.7);
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.bezierCurveTo(pt.size * 0.85, -pt.size * 0.4, pt.size * 0.85, pt.size * 0.65, 0, pt.size);
        ctx.bezierCurveTo(-pt.size * 0.85, pt.size * 0.65, -pt.size * 0.85, -pt.size * 0.4, 0, -pt.size);
        ctx.fillStyle = pt.color;
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    petals = Array.from({ length: count }, () => spawnPetal(true));
    draw();
    window.addEventListener("resize", resize);

    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        active = entry.isIntersecting;
        if (active && !rafId) draw();
        if (!active && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      });
    }, { threshold: 0.02 }).observe(canvas);
  }

  createGoldDustEngine("envelope-particles", 46);
  createGoldDustEngine("gold-dust-canvas", 36);
  createGoldDustEngine("vinayak-particles", 34);
  createGoldDustEngine("gritpan-particles", 34);
  createGoldDustEngine("mayra-particles", 34);
  createGoldDustEngine("sangeet-particles", 34);
  createGoldDustEngine("barat-particles", 34);
  createPetalEngine("petals-canvas", 18);
  createPetalEngine("haldi-petals-canvas", 18);
  createPetalEngine("closing-petals-canvas", 16);

  /* ------------------------------------------------------------------------
     3. OPENING EXPERIENCE: ROYAL PALACE DOORS & GOLDEN MANDALA PRELOADER
     ------------------------------------------------------------------------ */
  const envelopeOverlay = document.getElementById("envelope-overlay");
  const weddingEnvelope = document.getElementById("wedding-envelope");
  const preloaderStage = document.getElementById("preloader-stage");
  const doorLeft = document.getElementById("door-left");
  const doorRight = document.getElementById("door-right");
  const preloaderFlash = document.getElementById("preloader-flash");
  const openEnvelopeBtn = document.getElementById("open-envelope-btn");
  const skipIntroBtn = document.getElementById("skip-intro-btn");
  const mainHeader = document.getElementById("main-header");
  const replayEnvelopeBtn = document.getElementById("replay-envelope-btn");

  let isEnvelopeOpened = false;

  function playHeroEntrance() {
    if (prefersReducedMotion || !hasGSAP) return;

    document.querySelectorAll(".draw-ornament").forEach((path) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(path, { strokeDashoffset: 0, duration: 2.1, ease: "power2.out" });
    });

    gsap.fromTo(
      ".hero-reveal",
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.11, ease: "power3.out", clearProps: "transform" }
    );

    gsap.fromTo(
      ".hero-arch-frame",
      { scale: 0.92, opacity: 0, y: 24 },
      { scale: 1, opacity: 1, y: 0, duration: 1.25, ease: "power3.out", delay: 0.2, clearProps: "transform" }
    );
  }

  function finishRevealWebsite() {
    document.body.classList.remove("envelope-locked");
    envelopeOverlay.classList.add("is-hidden");
    envelopeOverlay.setAttribute("aria-hidden", "true");
    mainHeader.classList.add("is-visible");
    if (hasScrollTrigger) ScrollTrigger.refresh();
    playHeroEntrance();
  }

  function openEnvelope({ withMusic = true } = {}) {
    if (isEnvelopeOpened) return;
    isEnvelopeOpened = true;

    if (withMusic) AudioAmbience.play();

    if (prefersReducedMotion || !hasGSAP) {
      finishRevealWebsite();
      return;
    }

    const tl = gsap.timeline({ onComplete: finishRevealWebsite });
    tl.to(preloaderFlash, { opacity: 0.9, scale: 1.5, duration: 0.55, ease: "power2.out" })
      .to(preloaderStage, { scale: 1.18, opacity: 0, duration: 0.6, ease: "power3.in" }, "<")
      .to(".env-corner, #envelope-particles", { opacity: 0, duration: 0.45 }, "<")
      .to(doorLeft, { xPercent: -102, rotateY: -22, duration: 1.3, ease: "power4.inOut" }, "-=0.25")
      .to(doorRight, { xPercent: 102, rotateY: 22, duration: 1.3, ease: "power4.inOut" }, "<")
      .to(preloaderFlash, { opacity: 0, duration: 0.7, ease: "power2.out" }, "<0.2");
  }

  function resetEnvelope() {
    isEnvelopeOpened = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.body.classList.add("envelope-locked");
    mainHeader.classList.remove("is-visible");
    envelopeOverlay.classList.remove("is-hidden");
    envelopeOverlay.removeAttribute("aria-hidden");

    if (hasGSAP) {
      gsap.set(preloaderStage, { scale: 1, opacity: 1 });
      gsap.set(preloaderFlash, { scale: 0.4, opacity: 0 });
      gsap.set([doorLeft, doorRight], { xPercent: 0, rotateY: 0 });
      gsap.set(".env-corner, #envelope-particles", { opacity: 1 });
    }
  }

  if (weddingEnvelope) {
    weddingEnvelope.addEventListener("click", () => openEnvelope({ withMusic: true }));
    weddingEnvelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope({ withMusic: true });
      }
    });
  }
  if (openEnvelopeBtn) openEnvelopeBtn.addEventListener("click", () => openEnvelope({ withMusic: true }));
  if (skipIntroBtn) skipIntroBtn.addEventListener("click", () => openEnvelope({ withMusic: false }));
  if (replayEnvelopeBtn) replayEnvelopeBtn.addEventListener("click", resetEnvelope);

  /* ------------------------------------------------------------------------
     4. NAVIGATION, SCROLL PROGRESS & PAGE INDICATOR RAIL
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const scrollProgress = document.getElementById("scroll-progress");
  const railDots = document.querySelectorAll(".rail-dot");
  const pages = document.querySelectorAll(".invitation-page");

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      mobileDrawer.setAttribute("aria-hidden", String(!open));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
      });
    });
  }

  window.addEventListener("scroll", () => {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  }, { passive: true });

  const pageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        railDots.forEach((dot) => {
          dot.classList.toggle("is-active", dot.dataset.page === id);
        });
      }
    });
  }, { threshold: 0.55 });

  pages.forEach((page) => pageObserver.observe(page));

  /* ------------------------------------------------------------------------
     5. SCROLL-TRIGGERED PAGE ANIMATIONS
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && hasGSAP && hasScrollTrigger) {
    const parallaxEl = document.querySelector("[data-parallax]");
    if (parallaxEl) {
      gsap.to(parallaxEl, {
        y: -40,
        ease: "none",
        scrollTrigger: { trigger: "#page-cover", start: "top top", end: "bottom top", scrub: true }
      });
    }

    gsap.utils.toArray(".reveal-up").forEach((el) => {
      gsap.from(el, {
        y: 32,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 86%", once: true }
      });
    });

    gsap.utils.toArray(".event-anim-scale").forEach((el) => {
      gsap.from(el, {
        scale: 0.82,
        opacity: 0,
        duration: 0.95,
        ease: "back.out(1.4)",
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 84%", once: true }
      });
    });

    gsap.utils.toArray(".event-anim-clip").forEach((el) => {
      gsap.from(el, {
        clipPath: "inset(16% 4% 0% 4% round 220px 220px 18px 18px)",
        opacity: 0,
        y: 26,
        duration: 1.05,
        ease: "power3.out",
        clearProps: "clipPath,transform",
        scrollTrigger: { trigger: el, start: "top 84%", once: true }
      });
    });

    gsap.utils.toArray(".event-anim-slide-right").forEach((el) => {
      gsap.from(el, {
        x: 30,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 85%", once: true }
      });
    });

    gsap.utils.toArray(".event-anim-slide-left").forEach((el) => {
      gsap.from(el, {
        x: -30,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 85%", once: true }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. LIVE COUNTDOWN TIMER (25 JAN 2027)
     ------------------------------------------------------------------------ */
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");
  const countdownGrid = document.getElementById("countdown-grid");
  const countdownCelebration = document.getElementById("countdown-celebration");

  const targetTime = new Date(WEDDING_CONFIG.weddingDateISO).getTime();
  const prevValues = { days: "", hours: "", minutes: "", seconds: "" };

  function updateDigit(el, key, value) {
    if (!el) return;
    const formatted = String(value).padStart(2, "0");
    if (prevValues[key] !== formatted) {
      prevValues[key] = formatted;
      el.textContent = formatted;
      if (hasGSAP && !prefersReducedMotion) {
        gsap.fromTo(el, { y: -6, opacity: 0.45 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
      }
    }
  }

  function tickCountdown() {
    const diff = targetTime - Date.now();
    if (Number.isNaN(targetTime) || diff <= 0) {
      if (countdownGrid) countdownGrid.hidden = true;
      if (countdownCelebration) countdownCelebration.hidden = false;
      return false;
    }

    updateDigit(cdDays, "days", Math.floor(diff / (1000 * 60 * 60 * 24)));
    updateDigit(cdHours, "hours", Math.floor((diff / (1000 * 60 * 60)) % 24));
    updateDigit(cdMinutes, "minutes", Math.floor((diff / (1000 * 60)) % 60));
    updateDigit(cdSeconds, "seconds", Math.floor((diff / 1000) % 60));
    return true;
  }

  if (tickCountdown()) {
    const cdTimer = setInterval(() => {
      if (!tickCountdown()) clearInterval(cdTimer);
    }, 1000);
  }
});
