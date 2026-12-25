(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Stagger delays for grouped reveals */
  document.querySelectorAll(".cards, .steps, .work-grid, .stat-cards, .timeline").forEach(function (group) {
    group.querySelectorAll(".reveal").forEach(function (el, i) {
      el.style.setProperty("--d", (i % 6) * 0.09 + "s");
    });
  });

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal, .step, .job");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Animated counters */
  function animateCounter(el) {
    var target = parseFloat(el.dataset.target), decimals = parseInt(el.dataset.decimals || "0", 10);
    if (reduced) { el.textContent = target.toFixed(decimals); return; }
    var start = null, duration = 1600;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll(".counter");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else { counters.forEach(animateCounter); }

  /* Rotating role text */
  var roles = ["Business Developer", "Meta Ads Expert", "Shopify Developer", "E-commerce Growth Partner"];
  var rotator = document.getElementById("roleRotator"), ri = 0;
  if (rotator && !reduced) {
    setInterval(function () {
      ri = (ri + 1) % roles.length;
      rotator.classList.remove("swap");
      void rotator.offsetWidth;
      rotator.textContent = roles[ri];
      rotator.classList.add("swap");
    }, 2600);
  }

  /* Header, progress bar, back-to-top, timeline fill */
  var header = document.getElementById("header"),
      bar = document.getElementById("progressBar"),
      toTop = document.getElementById("toTop"),
      timeline = document.querySelector(".timeline");
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 30);
    toTop.classList.toggle("show", y > 700);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    if (timeline) {
      var r = timeline.getBoundingClientRect();
      var p = Math.min(Math.max((window.innerHeight * 0.72 - r.top) / r.height, 0), 1);
      timeline.style.setProperty("--tl", p * 100 + "%");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* Active nav link */
  var navLinks = document.querySelectorAll(".nav a");
  if ("IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["about", "services", "work", "experience", "contact"].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) sio.observe(s);
    });
  }

  /* Mobile menu */
  var menuBtn = document.getElementById("menuBtn"), nav = document.getElementById("nav");
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("open"); menuBtn.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  /* Card spotlight follows the mouse */
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });

  /* Hero photo tilt + cursor glow (fine pointers only) */
  var fine = window.matchMedia("(pointer: fine)").matches;
  var visual = document.getElementById("heroVisual"), photo = document.getElementById("photoCard");
  if (fine && !reduced && visual && photo) {
    visual.addEventListener("pointermove", function (e) {
      var r = visual.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      photo.style.transform = "rotateY(" + x * 10 + "deg) rotateX(" + -y * 10 + "deg)";
    });
    visual.addEventListener("pointerleave", function () { photo.style.transform = ""; });
  }
  var glow = document.getElementById("cursorGlow");
  if (fine && !reduced && glow) {
    window.addEventListener("pointermove", function (e) {
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    }, { passive: true });
  } else if (glow) { glow.remove(); }

  /* Magnetic buttons */
  if (fine && !reduced) {
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.18 + "px," +
          (e.clientY - r.top - r.height / 2) * 0.28 + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  /* Contact form -> Supabase lead (if configured) else mailto.
     See BACKEND.md + config.js + supabase/schema.sql */
  var form = document.getElementById("contactForm");
  var supabaseClientPromise = null;
  function getSupabase() {
    var cfg = window.RAKIB_CONFIG || {};
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return Promise.resolve(null);
    if (supabaseClientPromise) return supabaseClientPromise;
    supabaseClientPromise = new Promise(function (resolve) {
      var script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      script.onload = function () {
        try { resolve(window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey)); }
        catch (e) { resolve(null); }
      };
      script.onerror = function () { resolve(null); };
      document.head.appendChild(script);
    });
    return supabaseClientPromise;
  }
  function mailtoFallback(d) {
    var subject = encodeURIComponent("Portfolio enquiry — " + d.get("service"));
    var body = encodeURIComponent(
      "Name: " + d.get("name") + "\nEmail: " + d.get("email") +
      "\nService: " + d.get("service") + "\n\n" + d.get("message")
    );
    window.location.href = "mailto:rabibullah01@gmail.com?subject=" + subject + "&body=" + body;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var note = form.querySelector(".form-note");
    getSupabase().then(function (client) {
      if (!client) { mailtoFallback(d); return; }
      return client.from("portfolio_leads").insert({
        name: d.get("name"), email: d.get("email"),
        service: d.get("service"), message: d.get("message")
      }).then(function (res) {
        if (res.error) { mailtoFallback(d); return; }
        form.reset();
        if (note) note.textContent = "✓ Message received — Rakib will reply by email. Thank you!";
      });
    }).catch(function () { mailtoFallback(d); });
  });

  /* Visitor counter (Supabase, optional) */
  getSupabase().then(function (client) {
    if (!client) return;
    client.from("portfolio_page_views").insert({ path: location.pathname }).then(function () {
      return client.rpc("portfolio_view_count");
    }).then(function (res) {
      if (res && !res.error && typeof res.data === "number") {
        document.getElementById("visitorCount").textContent = res.data.toLocaleString();
        document.getElementById("visitorCounter").hidden = false;
      }
    }).catch(function () {});
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ===== Advanced technology layer ===== */

  /* Preloader with progress */
  var preloader = document.getElementById("preloader"),
      preBar = document.getElementById("preloaderBar"),
      prePct = document.getElementById("preloaderPct");
  if (preloader) {
    var pct = 0;
    var preTimer = setInterval(function () {
      pct = Math.min(pct + Math.random() * 26 + 14, 100);
      preBar.style.width = pct + "%";
      prePct.textContent = Math.floor(pct);
      if (pct >= 100) {
        clearInterval(preTimer);
        setTimeout(function () { preloader.classList.add("done"); }, 80);
      }
    }, reduced ? 10 : 16);
  }

  /* Dark / light theme toggle (saved) */
  var themeBtn = document.getElementById("themeBtn");
  function syncThemeBtn() {
    var dark = document.documentElement.dataset.theme === "dark";
    themeBtn.textContent = dark ? "☀" : "☾";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  if (themeBtn) {
    syncThemeBtn();
    themeBtn.addEventListener("click", function () {
      var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("rakib-theme", next); } catch (e) {}
      syncThemeBtn();
    });
  }

  /* Particle constellation in the hero (canvas) */
  var canvas = document.getElementById("particleCanvas");
  if (canvas && !reduced) {
    var ctx = canvas.getContext("2d"), pts = [], mouse = { x: -999, y: -999 }, running = true;
    function sizeCanvas() {
      canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
      var count = Math.min(38, Math.floor(canvas.width / 34));
      pts = Array.from({ length: count }, function () {
        return { x: Math.random() * canvas.width, y: Math.random() * canvas.height,
                 vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45,
                 r: Math.random() * 2 + 1 };
      });
    }
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { running = en[0].isIntersecting; }).observe(canvas);
    }
    (function drawParticles() {
      requestAnimationFrame(drawParticles);
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(function (pt) {
        var dx = pt.x - mouse.x, dy = pt.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0) { pt.x += dx / d * 1.4; pt.y += dy / d * 1.4; }
        pt.x += pt.vx; pt.y += pt.vy;
        if (pt.x < 0 || pt.x > canvas.width) pt.vx *= -1;
        if (pt.y < 0 || pt.y > canvas.height) pt.vy *= -1;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(242,66,10,.55)"; ctx.fill();
      });
      for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
        var a = pts[i], b = pts[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 120) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = "rgba(242,66,10," + (0.22 * (1 - dist / 120)) + ")";
          ctx.lineWidth = 1; ctx.stroke();
        }
      }
    })();
  }

  /* Custom cursor */
  var dot = document.getElementById("cursorDot"), ring = document.getElementById("cursorRing");
  if (fine && !reduced && dot && ring) {
    var rx = -100, ry = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.left = tx + "px"; dot.style.top = ty + "px";
    }, { passive: true });
    (function cursorLoop() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(cursorLoop);
    })();
    document.querySelectorAll("a, button, .card, .work-card").forEach(function (el) {
      el.addEventListener("pointerenter", function () { ring.classList.add("grow"); });
      el.addEventListener("pointerleave", function () { ring.classList.remove("grow"); });
    });
  } else { if (dot) dot.remove(); if (ring) ring.remove(); }

  /* Work filter */
  var filterBtns = document.querySelectorAll(".filter-btn"),
      filterItems = document.querySelectorAll(".filter-item");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
      var f = btn.dataset.filter;
      filterItems.forEach(function (item) {
        var show = f === "all" || (item.dataset.cat || "").split(" ").indexOf(f) > -1;
        item.classList.toggle("hide", !show);
        if (show) { item.classList.add("in"); item.classList.remove("pop"); void item.offsetWidth; item.classList.add("pop"); }
      });
    });
  });

  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q"), a = item.querySelector(".faq-a");
    q.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", open);
      a.style.maxHeight = open ? a.scrollHeight + "px" : "0px";
    });
  });

  /* Live Dhaka clock */
  var clock = document.getElementById("dhakaClock");
  if (clock) {
    var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    var tickClock = function () { clock.textContent = fmt.format(new Date()) + " (GMT+6)"; };
    tickClock(); setInterval(tickClock, 1000);
  }

  /* Copy email + share */
  var copyNote = document.getElementById("copyNote");
  function note(msg) { if (copyNote) { copyNote.textContent = msg; setTimeout(function(){ copyNote.textContent=""; }, 3200); } }
  var copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var email = "rabibullah01@gmail.com";
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(function(){ note("Email copied: " + email); });
    else note(email);
  });
  var shareBtn = document.getElementById("shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", function () {
    var data = { title: document.title, text: "Rabibullah Rakib — Business Developer, Meta Ads & Shopify Expert", url: location.href };
    if (navigator.share) navigator.share(data).catch(function(){});
    else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function(){ note("Portfolio link copied."); });
  });

  /* PWA: install prompt + service worker (offline) */
  var installBtn = document.getElementById("installBtn"), deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn) installBtn.addEventListener("click", function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function () { deferredPrompt = null; installBtn.hidden = true; });
  });
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function(){});
    });
  }

  /* Esc closes mobile menu */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { nav.classList.remove("open"); menuBtn.classList.remove("open"); }
  });



  /* ===== Advanced layer 2 ===== */

  /* Confetti */
  var confettiCanvas = document.getElementById("confettiCanvas");
  function confetti() {
    if (!confettiCanvas || reduced) return;
    var c = confettiCanvas, x = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    var colors = ["#f2420a", "#ffc400", "#37d67a", "#4da3ff", "#ffffff"];
    var parts = Array.from({ length: 130 }, function () {
      return { x: innerWidth / 2, y: innerHeight * 0.72,
        vx: (Math.random() - .5) * 16, vy: -(Math.random() * 13 + 7),
        s: Math.random() * 9 + 5, r: Math.random() * Math.PI,
        vr: (Math.random() - .5) * .3, col: colors[Math.floor(Math.random() * colors.length)] };
    });
    var frames = 0;
    (function draw() {
      x.clearRect(0, 0, c.width, c.height);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.42; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r);
        x.fillStyle = p.col; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.62); x.restore();
      });
      if (++frames < 130) requestAnimationFrame(draw);
      else x.clearRect(0, 0, c.width, c.height);
    })();
  }

  /* AI assistant (rule-based, English + Banglish) */
  var aiFab = document.getElementById("aiFab"), aiChat = document.getElementById("aiChat"),
      aiMessages = document.getElementById("aiMessages"), aiForm = document.getElementById("aiForm"),
      aiInput = document.getElementById("aiInput"), aiGreeted = false;
  function aiAdd(text, who) {
    var div = document.createElement("div");
    div.className = "ai-msg " + who;
    div.innerHTML = text;
    aiMessages.appendChild(div);
    aiMessages.scrollTop = aiMessages.scrollHeight;
    return div;
  }
  function aiAnswer(qRaw) {
    var q = qRaw.toLowerCase();
    function has() { return Array.prototype.some.call(arguments, function (w) { return q.indexOf(w) > -1; }); }
    if (has("service", "ki ki", "offer", "kaj")) return "Rakib offers: <b>Business Development, Meta Ads, Shopify Development, E-commerce Growth & SEO, Product Sourcing</b> and <b>Order & Billing</b> operations. <a href='#services'>See services ↓</a>";
    if (has("shopify", "store", "dokane", "website")) return "Yes — Rakib builds and customizes Shopify stores: product pages, collections and storefront sections. Featured work: <a href='https://petcarevet.com.bd/' target='_blank' rel='noopener'>Pet Care Vet ↗</a>. Tell him about your store in the <a href='#contact'>contact form ↓</a>";
    if (has("ads", "facebook", "instagram", "meta", "campaign", "boost")) return "Rakib is a <b>Meta Ads Expert</b> — Facebook & Instagram campaigns for reach, engagement, messages and sales. Share your goal (sales or messages) via <a href='#contact'>contact ↓</a> and he will plan the campaign.";
    if (has("experience", "years", "oviggota", "company", "job")) return "Rakib has <b>6.8 years</b> of experience across <b>9 companies</b> — sales, product sourcing, pharmacy and e-commerce operations. Currently Manager at Unical Corporation, Faridpur. <a href='#experience'>Full experience ↓</a>";
    if (has("work", "portfolio", "project", "pet care")) return "Featured projects: <b>Pet Care Vet</b> (Shopify · SEO · product setup) — <a href='https://petcarevet.com.bd/' target='_blank' rel='noopener'>petcarevet.com.bd ↗</a>  <b>Dibedex</b> (website, Meta Ads & business development) — <a href='https://dibedex.com/' target='_blank' rel='noopener'>dibedex.com ↗</a> , <b>CamCornerBD</b> (Shopify drone & camera gear store) — <a href='https://www.camcornerbd.com/' target='_blank' rel='noopener'>camcornerbd.com ↗</a> , <b>Drone Accessories BD</b> (Shopify DJI accessories & spare parts) — <a href='https://droneaccessoriesbd.com/' target='_blank' rel='noopener'>droneaccessoriesbd.com ↗</a> <b>Biyebazar</b> (React PWA wedding store) and the <b>Pet Care Vet POS</b> (full web POS & business dashboard, shown with demo data) — <a href='https://www.biyebazar.com.bd/' target='_blank' rel='noopener'>biyebazar.com.bd ↗</a>. More in the <a href='#work'>Work section ↓</a>";
    if (has("contact", "email", "phone", "jogajog", "facebook page")) return "Email: <a href='mailto:rabibullah01@gmail.com'>rabibullah01@gmail.com</a><br>Facebook: <a href='https://www.facebook.com/rabibullahrakib.1' target='_blank' rel='noopener'>rabibullahrakib.1 ↗</a><br>Or use the <a href='#contact'>contact form ↓</a>";
    if (has("price", "cost", "dam", "koto", "charge", "budget")) return "Price depends on your store, products and goal — Rakib does not quote blind. Use the <b>Project planner</b> in the <a href='#contact'>contact section ↓</a> to generate a brief, and he will reply with a clear plan.";
    if (has("python", "code", "programming")) return "This site even runs <b>real Python in your browser</b> — try the <a href='#python'>Python Lab ↓</a> (ROI calculator, sales summary, growth forecast).";
    if (has("seo", "google", "search")) return "SEO work includes search-focused collection titles and descriptions for Bangladesh customers, plus product presentation that turns visits into orders. <a href='#services'>Services ↓</a>";
    if (has("hello", "hi", "assalamu", "hey", "salam")) return "Hello! 👋 I am Rakib AI. Ask me about <b>services, Shopify, Meta Ads, experience</b> or <b>contact</b> — English or Banglish, both fine.";
    if (has("location", "where", "kothay", "dhaka", "faridpur")) return "Rakib is based in <b>Bangladesh</b> (Dhaka / Faridpur) and works with online businesses remotely.";
    if (has("start", "hire", "kaj korbo", "begin")) return "Great — start with the <b>Project planner</b> or contact form in the <a href='#contact'>contact section ↓</a>. Process: Discover → Build → Promote → Grow.";
    return "Good question. I can answer about <b>services, Shopify, Meta Ads, work, experience, price</b> and <b>contact</b>. For anything else, email <a href='mailto:rabibullah01@gmail.com'>rabibullah01@gmail.com</a>.";
  }
  function aiAsk(q) {
    if (!q.trim()) return;
    aiAdd(q.replace(/</g, "&lt;"), "user");
    var typing = aiAdd("<span class='ai-typing'><i></i><i></i><i></i></span>", "bot");
    setTimeout(function () { typing.innerHTML = aiAnswer(q); aiMessages.scrollTop = aiMessages.scrollHeight; }, reduced ? 60 : 750);
  }
  if (aiFab) {
    aiFab.addEventListener("click", function () {
      var open = aiChat.hidden;
      aiChat.hidden = !open;
      aiFab.setAttribute("aria-expanded", open);
      if (open && !aiGreeted) {
        aiGreeted = true;
        aiAdd("Hello! 👋 I am <b>Rakib AI</b>. Ask me about services, Shopify, Meta Ads, work or contact — English or Banglish.", "bot");
      }
      if (open) aiInput.focus();
    });
    document.getElementById("aiClose").addEventListener("click", function () {
      aiChat.hidden = true; aiFab.setAttribute("aria-expanded", "false");
    });
    aiForm.addEventListener("submit", function (e) {
      e.preventDefault(); aiAsk(aiInput.value); aiInput.value = "";
    });
    document.querySelectorAll(".ai-chips button").forEach(function (chip) {
      chip.addEventListener("click", function () { aiAsk(chip.dataset.q); });
    });
    var voiceBtn = document.getElementById("aiVoice");
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      voiceBtn.addEventListener("click", function () {
        var rec = new SR(); rec.lang = "en-US";
        voiceBtn.textContent = "●";
        rec.onresult = function (e) { aiAsk(e.results[0][0].transcript); };
        rec.onend = function () { voiceBtn.textContent = "🎙"; };
        rec.start();
      });
    } else { voiceBtn.hidden = true; }
  }

  /* Command palette (Ctrl/⌘ + K) */
  var paletteBackdrop = document.getElementById("paletteBackdrop"),
      paletteInput = document.getElementById("paletteInput"),
      paletteList = document.getElementById("paletteList"), paletteSel = 0, paletteItems = [];
  var commands = [
    { label: "Go to About", hint: "Section", go: "#about" },
    { label: "Go to Services", hint: "Section", go: "#services" },
    { label: "Go to Work", hint: "Section", go: "#work" },
    { label: "Open Python Lab", hint: "Live Python", go: "#python" },
    { label: "Go to Experience", hint: "Section", go: "#experience" },
    { label: "Go to FAQ", hint: "Section", go: "#faq" },
    { label: "Contact / Start a project", hint: "Section", go: "#contact" },
    { label: "Toggle dark / light mode", hint: "Action", act: function () { themeBtn.click(); } },
    { label: "Ask Rakib AI", hint: "Chat", act: function () { if (aiChat.hidden) aiFab.click(); } },
    { label: "Copy email address", hint: "Action", act: function () { document.getElementById("copyEmailBtn").click(); } },
    { label: "Visit Pet Care Vet", hint: "External", act: function () { window.open("https://petcarevet.com.bd/", "_blank"); } },
    { label: "Visit Dibedex", hint: "External", act: function () { window.open("https://dibedex.com/", "_blank"); } },
    { label: "Visit CamCornerBD", hint: "External", act: function () { window.open("https://www.camcornerbd.com/", "_blank"); } },
    { label: "Visit Drone Accessories BD", hint: "External", act: function () { window.open("https://droneaccessoriesbd.com/", "_blank"); } },
    { label: "Visit Biyebazar", hint: "External", act: function () { window.open("https://www.biyebazar.com.bd/", "_blank"); } },
    { label: "Back to top", hint: "Action", act: function () { window.scrollTo({ top: 0, behavior: "smooth" }); } }
  ];
  function renderPalette(filter) {
    paletteItems = commands.filter(function (c) {
      return c.label.toLowerCase().indexOf((filter || "").toLowerCase()) > -1;
    });
    paletteSel = 0;
    paletteList.innerHTML = paletteItems.map(function (c, i) {
      return "<li data-i='" + i + "'" + (i === 0 ? " class='sel'" : "") + ">" + c.label + "<small>" + c.hint + "</small></li>";
    }).join("") || "<li>No match<small>Esc</small></li>";
    paletteList.querySelectorAll("li[data-i]").forEach(function (li) {
      li.addEventListener("click", function () { runCommand(paletteItems[+li.dataset.i]); });
    });
  }
  function runCommand(cmd) {
    if (!cmd) return;
    paletteBackdrop.hidden = true;
    if (cmd.go) document.querySelector(cmd.go).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    else if (cmd.act) cmd.act();
  }
  function openPalette() {
    paletteBackdrop.hidden = false;
    paletteInput.value = ""; renderPalette("");
    setTimeout(function () { paletteInput.focus(); }, 30);
  }
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
    if (e.key === "Escape") paletteBackdrop.hidden = true;
    if (!paletteBackdrop.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      paletteSel = Math.min(Math.max(paletteSel + (e.key === "ArrowDown" ? 1 : -1), 0), paletteItems.length - 1);
      paletteList.querySelectorAll("li").forEach(function (li, i) { li.classList.toggle("sel", i === paletteSel); });
    }
    if (!paletteBackdrop.hidden && e.key === "Enter" && document.activeElement === paletteInput) {
      runCommand(paletteItems[paletteSel]);
    }
  });
  if (paletteInput) paletteInput.addEventListener("input", function () { renderPalette(paletteInput.value); });
  if (paletteBackdrop) paletteBackdrop.addEventListener("click", function (e) {
    if (e.target === paletteBackdrop) paletteBackdrop.hidden = true;
  });

  /* Accessibility toolbar */
  var a11yFab = document.getElementById("a11yFab"), a11yPanel = document.getElementById("a11yPanel"),
      fontScale = 100;
  if (a11yFab) {
    a11yFab.addEventListener("click", function () {
      a11yPanel.hidden = !a11yPanel.hidden;
      a11yFab.setAttribute("aria-expanded", !a11yPanel.hidden);
    });
    document.getElementById("fontUp").addEventListener("click", function () {
      fontScale = Math.min(fontScale + 10, 140);
      document.documentElement.style.fontSize = fontScale + "%";
    });
    document.getElementById("fontDown").addEventListener("click", function () {
      fontScale = Math.max(fontScale - 10, 80);
      document.documentElement.style.fontSize = fontScale + "%";
    });
    var contrastBtn = document.getElementById("contrastBtn");
    contrastBtn.addEventListener("click", function () {
      var on = document.documentElement.classList.toggle("high-contrast");
      contrastBtn.textContent = on ? "On" : "Off";
      contrastBtn.setAttribute("aria-pressed", on);
    });
    var motionBtn = document.getElementById("motionBtn");
    motionBtn.addEventListener("click", function () {
      var on = document.documentElement.classList.toggle("no-motion");
      motionBtn.textContent = on ? "On" : "Off";
      motionBtn.setAttribute("aria-pressed", on);
    });
    document.getElementById("speakBtn").addEventListener("click", function () {
      if (!("speechSynthesis" in window)) return;
      if (speechSynthesis.speaking) { speechSynthesis.cancel(); this.textContent = "▶ Play"; return; }
      var u = new SpeechSynthesisUtterance(
        "Hello, I am Rabibullah Rakib. Business Developer, Meta Ads Expert, and Shopify and E-commerce Developer based in Bangladesh. I help businesses build online stores, reach customers through Meta advertising, and grow sales.");
      u.rate = 0.98;
      u.onend = function () { document.getElementById("speakBtn").textContent = "▶ Play"; };
      this.textContent = "■ Stop";
      speechSynthesis.speak(u);
    });
  }

  /* Project planner + calendar file */
  var planOutput = document.getElementById("planOutput");
  function planValues() {
    return {
      service: document.getElementById("planService").value,
      stage: document.getElementById("planStage").value,
      goal: document.getElementById("planGoal").value,
      date: document.getElementById("planDate").value
    };
  }
  var briefBtn = document.getElementById("planBriefBtn");
  if (briefBtn) briefBtn.addEventListener("click", function () {
    var v = planValues();
    var brief = "Project brief\n• Service: " + v.service + "\n• Stage: " + v.stage +
      "\n• Goal: " + v.goal + (v.date ? "\n• Preferred date: " + v.date : "") +
      "\nNext step: Discover → Build → Promote → Grow. Send this brief to rabibullah01@gmail.com";
    planOutput.textContent = brief;
    var msg = document.querySelector("#contactForm textarea[name=message]");
    if (msg) msg.value = brief;
    confetti();
  });
  var icsBtn = document.getElementById("planIcsBtn");
  if (icsBtn) icsBtn.addEventListener("click", function () {
    var v = planValues();
    var d = v.date ? new Date(v.date + "T11:00:00") : new Date(Date.now() + 86400000);
    function stamp(dt) { return dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"; }
    var end = new Date(d.getTime() + 30 * 60000);
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rakib Portfolio//EN", "BEGIN:VEVENT",
      "UID:" + Date.now() + "@rakib-portfolio", "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(d), "DTEND:" + stamp(end),
      "SUMMARY:Consultation with Rabibullah Rakib — " + v.service,
      "DESCRIPTION:Stage: " + v.stage + " | Goal: " + v.goal + " | Email: rabibullah01@gmail.com",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "rakib-consultation.ics";
    a.click();
    URL.revokeObjectURL(a.href);
    planOutput.textContent = "Calendar file downloaded — open it to add the consultation to your calendar.";
  });

  /* Confetti on contact submit */
  if (form) form.addEventListener("submit", function () { confetti(); });

  /* GSAP + Lenis smooth scroll (progressive enhancement, CDN) */
  if (!reduced && window.Lenis) {
    try {
      var lenis = new Lenis({ duration: 0.9, smoothWheel: false });
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      document.querySelectorAll("a[href^='#']").forEach(function (a) {
        a.addEventListener("click", function (e) {
          var target = document.querySelector(a.getAttribute("href"));
          if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
        });
      });
    } catch (e) {}
  }
  if (!reduced && window.gsap && window.ScrollTrigger) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(".blob-a", { y: 140, x: -60, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
      gsap.to(".hero-visual", { y: -50, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
      document.querySelectorAll(".section-title").forEach(function (title) {
        gsap.fromTo(title, { x: -46 }, { x: 0, ease: "none",
          scrollTrigger: { trigger: title, start: "top 92%", end: "top 45%", scrub: 1 } });
      });
      gsap.to(".browser", { rotate: 0, y: -18, ease: "none",
        scrollTrigger: { trigger: ".featured", start: "top 85%", end: "bottom 40%", scrub: 1 } });
    } catch (e) {}
  }

  /* ===== Python Lab (Pyodide / WebAssembly) ===== */
  var pyExamples = {
    roi: "# Meta Ads ROI calculator\nad_spend = 10000      # BDT\norders = 85\navg_order_value = 650 # BDT\n\nrevenue = orders * avg_order_value\nprofit = revenue - ad_spend\nroas = revenue / ad_spend\ncost_per_order = ad_spend / orders\n\nprint(f\"Revenue:        ৳{revenue:,}\")\nprint(f\"Ad spend:       ৳{ad_spend:,}\")\nprint(f\"Profit:         ৳{profit:,}\")\nprint(f\"ROAS:           {roas:.2f}x\")\nprint(f\"Cost per order: ৳{cost_per_order:.0f}\")",
    sales: "# E-commerce sales summary\nproducts = [\n    (\"Cat Food 1.5kg\", 42, 850),\n    (\"Cat Litter 5L\", 35, 550),\n    (\"Pet Shampoo\", 18, 400),\n    (\"Dog Food 3kg\", 12, 1450),\n]\n\ntotal = 0\nfor name, qty, price in products:\n    amount = qty * price\n    total += amount\n    print(f\"{name:<16} {qty:>3} x ৳{price:,} = ৳{amount:,}\")\n\nprint(\"-\" * 42)\nprint(f\"Total sales: ৳{total:,}\")\nprint(f\"Best seller: {max(products, key=lambda p: p[1])[0]}\")",
    growth: "# 30-day growth forecast (compound)\nstart_orders = 20      # orders per day\ndaily_growth = 0.03    # 3% per day\navg_value = 700        # BDT\n\norders = start_orders\ntotal_revenue = 0\nfor day in range(1, 31):\n    total_revenue += orders * avg_value\n    if day in (1, 10, 20, 30):\n        print(f\"Day {day:>2}: {orders:.0f} orders/day\")\n    orders *= (1 + daily_growth)\n\nprint(f\"\\n30-day revenue forecast: ৳{total_revenue:,.0f}\")",
    hello: "# Hello from Python in your browser!\nname = \"Rabibullah Rakib\"\nroles = [\"Business Developer\", \"Meta Ads Expert\", \"Shopify Developer\"]\n\nprint(f\"Hello, I am {name}.\")\nfor i, role in enumerate(roles, 1):\n    print(f\"{i}. {role}\")\n\nprint(\"\\nEdit this code and press Run again.\")"
  };
  var pyCode = document.getElementById("pyCode"), pyOutput = document.getElementById("pyOutput"),
      pyStatus = document.getElementById("pyStatus"), pyExample = document.getElementById("pyExample"),
      pyRun = document.getElementById("pyRun"), pyodideReady = null;
  if (pyCode) {
    pyCode.value = pyExamples.roi;
    pyExample.addEventListener("change", function () { pyCode.value = pyExamples[pyExample.value]; });
    pyCode.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        var s = pyCode.selectionStart;
        pyCode.setRangeText("    ", s, pyCode.selectionEnd, "end");
      }
    });
    function loadPyodideOnce() {
      if (pyodideReady) return pyodideReady;
      pyStatus.textContent = "Loading Python engine… (first time only)";
      pyodideReady = new Promise(function (resolve, reject) {
        var script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
        script.onload = function () {
          loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" })
            .then(resolve).catch(reject);
        };
        script.onerror = function () { reject(new Error("Could not load Python engine. Check internet connection.")); };
        document.head.appendChild(script);
      });
      return pyodideReady;
    }
    pyRun.addEventListener("click", function () {
      pyRun.disabled = true;
      pyRun.textContent = "Running…";
      pyOutput.classList.remove("error");
      loadPyodideOnce().then(function (pyodide) {
        pyStatus.textContent = "Python ready ✓";
        var out = [];
        pyodide.setStdout({ batched: function (line) { out.push(line); } });
        pyodide.setStderr({ batched: function (line) { out.push(line); } });
        return pyodide.runPythonAsync(pyCode.value).then(function () {
          pyOutput.textContent = out.join("\n") || "(no output — add a print() call)";
        });
      }).catch(function (err) {
        pyOutput.classList.add("error");
        pyOutput.textContent = String(err && err.message ? err.message : err);
        pyStatus.textContent = "Error — fix the code and run again";
      }).then(function () {
        pyRun.disabled = false;
        pyRun.textContent = "▶ Run Python";
      });
    });
  }


  /* Click a project card -> open its website (new tab, with fallback) */
  document.querySelectorAll("a[data-visit]").forEach(function (card) {
    card.addEventListener("click", function (e) {
      e.preventDefault();
      var url = card.dataset.visit;
      var win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
    });
  });


  /* Project screenshot gallery */
  document.querySelectorAll("[data-gallery]").forEach(function (gal) {
    var main = gal.querySelector(".g-main"), cap = gal.querySelector(".g-cap"),
        thumbs = Array.prototype.slice.call(gal.querySelectorAll(".g-thumb")), idx = 0;
    var labels = thumbs.map(function (t) { return t.dataset.label || (t.getAttribute("aria-label")||"").replace(/^Show | screen$/g, ""); });
    var gname = gal.dataset.name || "Pet Care Vet POS";
    function show(i) {
      idx = (i + thumbs.length) % thumbs.length;
      main.style.opacity = "0";
      setTimeout(function () {
        main.src = thumbs[idx].querySelector("img").src;
        main.alt = gname + " " + labels[idx] + " screen" + (gname.indexOf("POS") > -1 ? " with demo data" : "");
        cap.textContent = labels[idx] + (gname.indexOf("POS") > -1 ? " · Demo data" : "") + " · " + (idx + 1) + "/" + thumbs.length;
        main.style.opacity = "1";
      }, 160);
      thumbs.forEach(function (t, j) { t.classList.toggle("active", j === idx); });
    }
    var gp=gal.querySelector(".g-prev"); if(gp) gp.addEventListener("click", function () { show(idx - 1); });
    var gn=gal.querySelector(".g-next"); if(gn) gn.addEventListener("click", function () { show(idx + 1); });
    thumbs.forEach(function (t, j) { t.addEventListener("click", function () { show(j); }); });
    var startX = null;
    gal.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    gal.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 42) show(idx + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
  });


  /* Service card -> contact with service preselected */
  document.querySelectorAll(".cards .card").forEach(function (card) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "link");
    var title = (card.querySelector("h3") || {}).textContent || "";
    card.setAttribute("aria-label", title + " — start a project");
    function go() {
      var sel = document.querySelector('#contactForm select[name="service"]');
      var plan = document.getElementById("planService");
      [sel, plan].forEach(function (el) {
        if (!el) return;
        Array.prototype.forEach.call(el.options, function (o) {
          if (title.toLowerCase().indexOf(o.textContent.split(" ")[0].toLowerCase()) > -1) el.value = o.value || o.textContent;
        });
      });
      document.getElementById("contact").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
    card.addEventListener("click", go);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });

})();

/* Compact cards: click opens project details modal */
(function(){
  var modal=document.createElement('div');modal.className='project-modal';
  modal.innerHTML='<div class="project-modal-box"><button class="modal-close" aria-label="Close">×</button><div class="modal-body"></div></div>';
  document.body.appendChild(modal);
  var body=modal.querySelector('.modal-body');
  function close(){modal.classList.remove('open');document.body.style.overflow='';}
  modal.querySelector('.modal-close').addEventListener('click',close);
  modal.addEventListener('click',function(e){if(e.target===modal)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  document.querySelectorAll('.work-card').forEach(function(card){
    var btn=document.createElement('button');btn.className='details-btn';btn.textContent='View Details →';
    card.appendChild(btn);
    card.addEventListener('click',function(e){
      if(e.target.closest('a'))return;
      var clone=card.cloneNode(true);clone.classList.remove('reveal');
      body.innerHTML='';body.appendChild(clone);
      var main=clone.querySelector('.g-main'),cap=clone.querySelector('.g-cap');
      var thumbs=[].slice.call(clone.querySelectorAll('.g-thumb')),ci=0;
      function showThumb(i){if(!thumbs.length)return;ci=(i+thumbs.length)%thumbs.length;var img=thumbs[ci].querySelector('img');if(main&&img)main.src=img.src;if(cap)cap.textContent=(thumbs[ci].dataset.label||'Screen')+' · '+(ci+1)+'/'+thumbs.length;thumbs.forEach(function(t,j){t.classList.toggle('active',j===ci);});}
      thumbs.forEach(function(th,j){th.addEventListener('click',function(){showThumb(j);});});
      var pv=clone.querySelector('.g-prev'),nx=clone.querySelector('.g-next');
      if(pv)pv.addEventListener('click',function(e){e.stopPropagation();showThumb(ci-1);});
      if(nx)nx.addEventListener('click',function(e){e.stopPropagation();showThumb(ci+1);});
      modal.classList.add('open');document.body.style.overflow='hidden';
      modal.scrollTop=0;
    });
  });
})();

/* Project category tabs: POS / E-commerce / Website */
document.addEventListener('DOMContentLoaded',function(){
  var first=document.querySelector('#work .work-card'); if(!first) return;
  var grid=document.createElement('div'); grid.className='work-grid';
  first.parentNode.insertBefore(grid,first);
  document.querySelectorAll('#work .work-card').forEach(function(c){grid.appendChild(c);});
  var tabs=document.createElement('div'); tabs.className='cat-tabs';
  tabs.innerHTML='<button class="cat-tab active" data-cat="all">All Projects</button><button class="cat-tab" data-cat="ecommerce">🛒 E-commerce</button><button class="cat-tab" data-cat="pos">🧾 POS Systems</button><button class="cat-tab" data-cat="website">🌐 Websites</button>';
  grid.parentNode.insertBefore(tabs,grid);
  function catOf(card){var t=(card.querySelector('h3')||{}).textContent||'';
    if(/Business & Meta|Shopify Setup|SEO Improvement|Sales Operations/.test(t)) return 'none';
    if(/POS/i.test(t)) return 'pos';
    if(/Pet Care Vet$|Dibedex|CamCorner|Drone Accessories|Biyebazar —|Isra Security|URO/i.test(t)) return 'ecommerce';
    return 'website';}
  var cards=[].slice.call(grid.querySelectorAll('.work-card'));
  cards.forEach(function(c){c.dataset.pcat=catOf(c);});
  tabs.addEventListener('click',function(e){var btn=e.target.closest('.cat-tab');if(!btn)return;
    tabs.querySelectorAll('.cat-tab').forEach(function(b){b.classList.toggle('active',b===btn);});
    cards.forEach(function(c){c.classList.toggle('cat-hide',btn.dataset.cat!=='all'&&c.dataset.pcat!==btn.dataset.cat);});
  });
})();

document.addEventListener('DOMContentLoaded',function(){
 var stage=document.getElementById('labStage');if(!stage)return;var timer=null;
 function react(){var code="function Shop(){\n  const [cart,setCart]=useState([]);\n  // Add to cart click\n  return <Cart count={cart.length}/>;\n}\n\n// ✓ UI updated instantly";var i=0;
  stage.innerHTML='<pre id="tp"></pre>';var el=document.getElementById('tp');
  timer=setInterval(function(){i++;el.innerHTML=code.slice(0,i).replace(/</g,'&lt;')+'<span class="cursor"></span>';if(i>=code.length)clearInterval(timer);},28);}
 function shopify(){stage.innerHTML=['🖼️ Hero Banner — PET FOOD AT YOUR DOOR','🛍️ Product Grid — Cat Food, Litter, Medicine','💳 COD Checkout — Cash on Delivery','⭐ Reviews — Happy Customers'].map(function(t,i){return '<div class="dd-block" style="animation-delay:'+(i*0.55)+'s">↕ Drag & Drop<br>'+t+'</div>';}).join('')+'<p style="color:#94a3b8">Drag kore sajalei store ready — code charai UI.</p>';}
 function pos(){stage.innerHTML='<div class="dash-num">৳<span id="dn">0</span> <small style="font-size:1rem;color:#3ECF8E">▲ Today Sales</small></div><div class="dash-bars">'+[35,55,42,70,58,88,100].map(function(v,i){return '<div class="dash-bar" style="height:'+v+'%;animation-delay:'+(i*0.12)+'s"></div>';}).join('')+'</div><p style="color:#94a3b8">POS dashboard — sales, stock, due live update hocche.</p>';
  var n=0,el=document.getElementById('dn');timer=setInterval(function(){n+=137;if(n>=12450){n=12450;clearInterval(timer);}el.textContent=n.toLocaleString();},30);}
 function meta(){stage.innerHTML='<p style="color:#fff;font-weight:900">🎯 Meta Pixel — Purchase Event</p>'+['🛒 Order #1051 — Cat Food ৳850','🛒 Order #1052 — Cat Litter ৳450','🛒 Order #1053 — Medicine ৳1,200','✅ ROAS 4.2x — Ads theke order asche'].map(function(t,i){return '<div class="order-pop" style="animation-delay:'+(i*0.6)+'s">'+t+'</div>';}).join('');}
 function flutter(){stage.innerHTML='<div class="phone"><div class="phone-screen"><b>URO</b><h3>Fast Delivery<br>Faridpur</h3><p>🍔 Food<br>💊 Medicine<br>🛒 Grocery<br>📦 Parcel</p><button style="background:#f2420a;color:#fff;border:0;padding:.7rem 1rem;border-radius:99px;font-weight:800">Order Now</button></div></div><p style="color:#94a3b8;text-align:center">Flutter — ek code, Android + iOS.</p>';}
 var fns={react:react,shopify:shopify,pos:pos,meta:meta,flutter:flutter};
 react();
 document.querySelectorAll('.lab-tab').forEach(function(b){b.addEventListener('click',function(){clearInterval(timer);
  document.querySelectorAll('.lab-tab').forEach(function(x){x.classList.toggle('active',x===b);});fns[b.dataset.lab]();});});
});
