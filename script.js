(function () {
  "use strict";
  var cfg = window.RAKIB_CONFIG || {};

  /* WhatsApp buttons appear only once a number is set in config.js */
  var wa = String(cfg.whatsapp || "").replace(/\D/g, "");
  if (wa) document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent("Hello Rakib, I saw your website and want to talk about a project.");
    a.hidden = false;
  });

  /* Project filter; the "All" view starts with six */
  var cards = Array.prototype.slice.call(document.querySelectorAll(".project"));
  var chips = document.querySelectorAll(".filters button");
  var more = document.querySelector(".more");
  var expanded = false, current = "all";
  function filter(f) {
    current = f;
    chips.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.f === f)); });
    cards.forEach(function (c, i) {
      var match = f === "all" || c.dataset.cat.split(" ").indexOf(f) > -1;
      c.hidden = !match || (f === "all" && !expanded && i >= 6);
    });
    more.hidden = expanded || f !== "all";
  }
  chips.forEach(function (b) { b.addEventListener("click", function () { filter(b.dataset.f); }); });
  more.querySelector("button").addEventListener("click", function () { expanded = true; filter(current); });
  document.querySelectorAll("[data-filter]").forEach(function (a) {
    a.addEventListener("click", function () { filter(a.dataset.filter); });
  });
  filter("all");

  /* Screenshot viewer */
  var dlg = document.getElementById("viewer"), img = dlg.querySelector("img");
  var shots = [], n = 0;
  function show(i) {
    n = (i + shots.length) % shots.length;
    img.src = shots[n][1];
    img.alt = dlg.querySelector("strong").textContent + " — " + shots[n][0];
    dlg.querySelector(".v-bar span").textContent = shots[n][0] + " · " + (n + 1) + " / " + shots.length;
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open]");
    if (!t) return;
    var p = window.PROJECTS[+t.dataset.open];
    shots = p.s;
    dlg.querySelector("strong").textContent = p.t;
    show(0);
    dlg.showModal();
  });
  dlg.querySelector(".v-prev").addEventListener("click", function () { show(n - 1); });
  dlg.querySelector(".v-next").addEventListener("click", function () { show(n + 1); });
  dlg.querySelector(".v-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(n - 1);
    if (e.key === "ArrowRight") show(n + 1);
  });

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

  /* Scroll reveal (progressive: only hides content when JS runs) */
  document.documentElement.classList.add("js");
  var revealEls = document.querySelectorAll("section h2, .project, .services li, .why > div, .steps li, .exp li, #contactForm");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px 0px 0px", threshold: 0 });
    revealEls.forEach(function (el) { if (el.closest("details")) return; el.classList.add("reveal-on"); io.observe(el); });
  }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
