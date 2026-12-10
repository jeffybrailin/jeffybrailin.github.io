(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".nav-links");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (toggle && nav && menu) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var sections = links
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  function spy() {
    if (!sections.length) return;
    var mark = window.scrollY + 140;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= mark) current = section;
    });
    var id = "#" + current.id;
    links.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === id);
    });
  }

  spy();
  window.addEventListener("scroll", spy, { passive: true });

  if (!reduce) {
    var revealables = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
      revealables.forEach(function (el) { revealObserver.observe(el); });
    } else {
      revealables.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  var notes = Array.prototype.slice.call(document.querySelectorAll(".note"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".note-dot"));
  var region = document.querySelector(".notes");
  if (!notes.length || !region) return;

  var index = 0;
  var timer = 0;

  function show(next) {
    index = (next + notes.length) % notes.length;
    notes.forEach(function (note, i) {
      var on = i === index;
      note.classList.toggle("is-active", on);
      note.setAttribute("aria-hidden", on ? "false" : "true");
    });
    dots.forEach(function (dot, i) {
      var on = i === index;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-current", on ? "true" : "false");
    });
  }

  function stop() {
    if (timer) window.clearInterval(timer);
    timer = 0;
  }

  function start() {
    if (reduce) return;
    stop();
    timer = window.setInterval(function () { show(index + 1); }, 7200);
  }

  var prev = region.querySelector("[data-note='prev']");
  var nextBtn = region.querySelector("[data-note='next']");
  if (prev) prev.addEventListener("click", function () { show(index - 1); start(); });
  if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1); start(); });
  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      show(Number(dot.getAttribute("data-index")));
      start();
    });
  });

  region.addEventListener("mouseenter", stop);
  region.addEventListener("mouseleave", start);
  region.addEventListener("focusin", stop);
  region.addEventListener("focusout", start);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  show(0);
  start();
})();
