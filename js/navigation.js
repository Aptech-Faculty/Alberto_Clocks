window.ALBERTO = window.ALBERTO || {};

ALBERTO.initNav = function () {
  var toggle = document.getElementById("nav-toggle");
  var panel = document.getElementById("mobile-nav");
  var header = document.querySelector(".site-header");
  var links = document.querySelectorAll(".desktop-nav a, .mobile-nav a");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function headerOffset() {
    if (!header) return 0;
    var top = header.querySelector(".header-top");
    var nav = header.querySelector(".desktop-nav");
    var height = top ? top.offsetHeight : header.offsetHeight;
    if (nav && nav.offsetParent !== null) height += nav.offsetHeight;
    return height + 8;
  }

  function scrollToEl(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
  }

  function closeMenu(immediate) {
    if (!panel || panel.hidden) return;
    panel.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (immediate) {
      panel.hidden = true;
      return;
    }
    window.setTimeout(function () {
      panel.hidden = true;
    }, reduced ? 0 : 200);
  }

  ALBERTO.closeMenu = closeMenu;

  function openMenu() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(function () {
      panel.classList.add("is-open");
    });
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      if (panel.hidden) openMenu();
      else closeMenu();
    });
  }

  function sectionForHash(hash) {
    var lines = {
      luxury: "products",
      vintage: "products",
      smart: "products",
      classic: "products",
      sports: "products",
      designer: "products",
      mens: "products",
      womens: "products"
    };
    return lines[hash] || hash;
  }

  function applyHash(hash, shouldScroll) {
    var id = (hash || "").replace("#", "");
    if (!id) id = "home";
    if (ALBERTO.lines) {
      var isLine = ALBERTO.lines.some(function (line) { return line.id === id; });
      if (isLine && ALBERTO.showLine) {
        ALBERTO.showLine(id);
      } else if (id === "products" && ALBERTO.showLine) {
        ALBERTO.showLine("all");
      }
    }
    if (shouldScroll) {
      // Collapse the menu first so the header height and the target agree.
      closeMenu(true);
      scrollToEl(document.getElementById(sectionForHash(id)));
    }
    closeMenu();
  }

  document.addEventListener("click", function (event) {
    var node = event.target;
    var anchor = null;
    while (node && node !== document) {
      if (node.tagName === "A" && node.getAttribute("href") && node.getAttribute("href").charAt(0) === "#") {
        anchor = node;
        break;
      }
      node = node.parentElement;
    }
    if (!anchor) return;
    var href = anchor.getAttribute("href");
    if (href.length < 2) return;
    event.preventDefault();
    if (window.location.hash !== href) {
      history.pushState(null, "", href);
    }
    applyHash(href, true);
  });

  window.addEventListener("hashchange", function () {
    applyHash(window.location.hash, true);
  });

  var sections = ["home", "collections", "products", "pricelist", "technology", "services", "support", "gallery", "locator", "about", "contact"];
  var map = {
    home: "home",
    collections: "products",
    products: "products",
    pricelist: "products",
    technology: "technology",
    services: "services",
    support: "support",
    gallery: "gallery",
    locator: "locator",
    about: "about",
    contact: "contact"
  };

  function setCurrent(sectionId) {
    var key = map[sectionId] || sectionId;
    Array.prototype.forEach.call(links, function (link) {
      var href = link.getAttribute("href");
      var on = href === "#" + key;
      if (key === "products" && (href === "#products" || href === "#pricelist")) {
        on = href === "#products";
      }
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 });

    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  if (window.location.hash) {
    window.setTimeout(function () {
      applyHash(window.location.hash, true);
    }, 60);
  }
};
