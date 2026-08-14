/* =========================================================================
   Agent Code of Conduct — site behaviour

   Progressive enhancement only. Every page is complete and readable with
   this file absent or blocked: the script adds theme switching, the mobile
   drawer, contents highlighting, and copy buttons. It never adds content.

   Controllers bind once, inside boot(), guarded by a flag on the root
   element, so a duplicate include is harmless.
   ========================================================================= */

(function () {
  "use strict";

  var root = document.documentElement;
  if (root.dataset.booted === "true") return;
  root.dataset.booted = "true";

  var THEME_KEY = "acoc-theme";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---- theme ------------------------------------------------------------
     The inline head script has already applied the stored or system theme
     before first paint. This only handles the toggle and the system change. */

  function storedTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function systemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function currentTheme() {
    return root.getAttribute("data-theme") || systemTheme();
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {
        /* storage unavailable; the theme still applies for this page */
      }
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
      button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    });
  }

  applyTheme(currentTheme(), false);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    if (!storedTheme()) applyTheme(e.matches ? "dark" : "light", false);
  });

  /* ---- drawer -----------------------------------------------------------
     Focus is trapped while open, Escape closes, body scroll is locked, and
     focus returns to the trigger. */

  var drawer = document.querySelector("[data-drawer-panel]");
  var drawerTriggers = document.querySelectorAll("[data-drawer-open]");
  var drawerClosers = document.querySelectorAll("[data-drawer-close]");
  var lastTrigger = null;

  function focusables(container) {
    return Array.prototype.filter.call(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ),
      function (el) {
        return el.offsetParent !== null || el === document.activeElement;
      }
    );
  }

  function openDrawer(trigger) {
    if (!drawer) return;
    lastTrigger = trigger || document.activeElement;
    root.setAttribute("data-drawer", "open");
    document.body.style.overflow = "hidden";
    drawerTriggers.forEach(function (t) {
      t.setAttribute("aria-expanded", "true");
    });
    var first = focusables(drawer)[0];
    if (first) first.focus();
  }

  function closeDrawer() {
    if (!drawer || root.getAttribute("data-drawer") !== "open") return;
    root.removeAttribute("data-drawer");
    document.body.style.overflow = "";
    drawerTriggers.forEach(function (t) {
      t.setAttribute("aria-expanded", "false");
    });
    if (lastTrigger) lastTrigger.focus();
  }

  drawerTriggers.forEach(function (trigger) {
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", function () {
      openDrawer(trigger);
    });
  });

  drawerClosers.forEach(function (closer) {
    closer.addEventListener("click", closeDrawer);
  });

  if (drawer) {
    drawer.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeDrawer();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (root.getAttribute("data-drawer") !== "open") return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer();
      return;
    }

    if (event.key === "Tab" && drawer) {
      var items = focusables(drawer);
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---- navigation shadow on scroll --------------------------------------
     The chrome does not hide or condense; past 8px the shadow deepens and
     nothing else changes, so the layout underneath never shifts. */

  var scrolled = false;
  function onScroll() {
    var next = window.scrollY > 8;
    if (next !== scrolled) {
      scrolled = next;
      root.setAttribute("data-scrolled", next ? "true" : "false");
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- contents rail: scrollspy ------------------------------------------
     Resolves "which heading is current" to the topmost heading in the upper
     third of the viewport. */

  var tocLinks = document.querySelectorAll("[data-toc] a[href^='#']");

  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    var targets = [];

    tocLinks.forEach(function (link) {
      var id = decodeURIComponent(link.getAttribute("href").slice(1));
      var target = document.getElementById(id);
      if (target) {
        byId[id] = link;
        targets.push(target);
      }
    });

    var visible = new Set();

    function mark() {
      var current = null;
      for (var i = 0; i < targets.length; i++) {
        if (visible.has(targets[i].id)) {
          current = targets[i].id;
          break;
        }
      }
      if (!current) return;
      Object.keys(byId).forEach(function (id) {
        if (id === current) byId[id].setAttribute("aria-current", "location");
        else byId[id].removeAttribute("aria-current");
      });
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });
        mark();
      },
      {
        rootMargin: "-" + getComputedStyle(root).getPropertyValue("--scroll-offset").trim() +
          " 0px -70% 0px",
        threshold: 0
      }
    );

    targets.forEach(function (target) {
      observer.observe(target);
    });
  }

  /* ---- copy buttons -------------------------------------------------------
     Copies the referenced element's text, swaps the label for 1600ms, and
     announces through a polite live region. */

  var live = document.getElementById("live-region");

  function announce(message) {
    if (!live) return;
    live.textContent = "";
    window.setTimeout(function () {
      live.textContent = message;
    }, 60);
  }

  document.querySelectorAll("[data-copy-target]").forEach(function (button) {
    var label = button.querySelector("[data-copy-label]");
    var original = label ? label.textContent : "";

    button.addEventListener("click", function () {
      var target = document.getElementById(button.getAttribute("data-copy-target"));
      if (!target) return;
      var text = target.innerText;

      function done(ok) {
        button.setAttribute("data-copied", ok ? "true" : "false");
        if (label) label.textContent = ok ? "Copied" : "Copy failed";
        announce(ok ? "Copied to clipboard" : "Copy failed. Select the text and copy it manually.");
        window.setTimeout(function () {
          button.removeAttribute("data-copied");
          if (label) label.textContent = original;
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true);
          },
          function () {
            done(false);
          }
        );
      } else {
        done(false);
      }
    });
  });

  /* ---- anchor focus -------------------------------------------------------
     In-page links move focus to the target, not only the scroll position. */

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href^='#']");
    if (!link) return;
    var id = decodeURIComponent(link.getAttribute("href").slice(1));
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });
})();
