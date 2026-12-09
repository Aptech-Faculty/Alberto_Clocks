(function () {
  var state = {
    line: "all",
    brand: "all",
    price: "all",
    sort: "featured",
    query: "",
    list: [],
    index: 0
  };
  var priceState = { line: "all", sort: "featured" };
  var shortlist = [];
  var modalLast = null;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function byId(id) {
    var i;
    for (i = 0; i < ALBERTO.products.length; i += 1) {
      if (ALBERTO.products[i].id === id) return ALBERTO.products[i];
    }
    return null;
  }

  function matchesPrice(product, band) {
    if (band === "u500") return product.price < 500;
    if (band === "mid") return product.price >= 500 && product.price <= 2000;
    if (band === "high") return product.price > 2000 && product.price <= 8000;
    if (band === "top") return product.price > 8000;
    return true;
  }

  function compare(list, sort) {
    var copy = list.slice();
    if (sort === "name") {
      copy.sort(function (a, b) {
        return (a.brand + a.name).localeCompare(b.brand + b.name);
      });
    } else if (sort === "asc") {
      copy.sort(function (a, b) { return a.price - b.price; });
    } else if (sort === "desc") {
      copy.sort(function (a, b) { return b.price - a.price; });
    }
    return copy;
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    return compare(ALBERTO.products.filter(function (product) {
      var hay = (product.brand + " " + product.name + " " + product.blurb + " " + ALBERTO.lineShort(product.lines)).toLowerCase();
      if (state.line !== "all" && product.lines.indexOf(state.line) === -1) return false;
      if (state.brand !== "all" && product.brand !== state.brand) return false;
      if (!matchesPrice(product, state.price)) return false;
      if (q && hay.indexOf(q) === -1) return false;
      return true;
    }), state.sort);
  }

  function media(product, className) {
    if (product.image) {
      return '<img class="' + className + '" src="' + esc(product.image) + '" alt="' + esc(product.alt) + '" loading="lazy">';
    }
    return '<span class="plate ' + className + '"><b>' + esc(product.brand) + '</b><small>Photograph not on file</small></span>';
  }

  function renderCatalog() {
    var grid = document.getElementById("catalog-grid");
    var count = document.getElementById("catalog-count");
    var list = filtered();
    state.list = list;
    if (!grid) return;
    grid.classList.add("is-fading");
    window.setTimeout(function () {
      if (!list.length) {
        grid.innerHTML = '<p class="empty">No watches match. Clear the filters to see the full case.</p>';
      } else {
        grid.innerHTML = list.map(function (product) {
          return '<article class="watch"><button type="button" class="watch-hit" data-open="' + esc(product.id) + '">' +
            '<span class="watch-media">' + media(product, "") + '</span>' +
            '<span class="watch-body"><span class="watch-brand">' + esc(product.brand) + '</span>' +
            '<span class="watch-name">' + esc(product.name) + '</span>' +
            '<span class="watch-blurb">' + esc(product.blurb) + '</span>' +
            '<span class="watch-foot"><span class="watch-lines">' + esc(ALBERTO.lineShort(product.lines)) + '</span>' +
            '<span class="price">' + ALBERTO.money(product.price) + '</span></span></span></button></article>';
        }).join("");
      }
      count.textContent = list.length + (list.length === 1 ? " watch" : " watches");
      grid.classList.remove("is-fading");
    }, reduced ? 0 : 120);
  }

  function priceRows() {
    return compare(ALBERTO.products.filter(function (product) {
      return priceState.line === "all" || product.lines.indexOf(priceState.line) !== -1;
    }), priceState.sort);
  }

  function renderPrices() {
    var body = document.getElementById("price-body");
    if (!body) return;
    body.innerHTML = priceRows().map(function (product) {
      return '<tr><td data-label="Photograph">' + media(product, "thumb") + '</td>' +
        '<td data-label="Watch">' + esc(product.name) + '</td>' +
        '<td data-label="Brand">' + esc(product.brand) + '</td>' +
        '<td data-label="Category">' + esc(ALBERTO.lineLabel(product.lines[0])) + '</td>' +
        '<td data-label="Price">' + ALBERTO.money(product.price) + '</td>' +
        '<td data-label="Details"><button type="button" class="linkish" data-open="' + esc(product.id) + '" data-from="price">Details</button></td></tr>';
    }).join("");
  }

  function fillBrands() {
    var select = document.getElementById("filter-brand");
    var seen = {};
    var brands = [];
    ALBERTO.products.forEach(function (product) {
      if (!seen[product.brand]) {
        seen[product.brand] = true;
        brands.push(product.brand);
      }
    });
    brands.sort();
    select.innerHTML = '<option value="all">All brands</option>' + brands.map(function (brand) {
      return '<option value="' + esc(brand) + '">' + esc(brand) + '</option>';
    }).join("");
  }

  function readFilters() {
    state.line = document.getElementById("filter-line").value;
    state.brand = document.getElementById("filter-brand").value;
    state.price = document.getElementById("filter-price").value;
    state.sort = document.getElementById("filter-sort").value;
    state.query = document.getElementById("catalog-search").value;
    renderCatalog();
  }

  ALBERTO.showLine = function (line) {
    var select = document.getElementById("filter-line");
    if (!select) return;
    select.value = line || "all";
    document.getElementById("filter-brand").value = "all";
    document.getElementById("filter-price").value = "all";
    document.getElementById("filter-sort").value = "featured";
    document.getElementById("catalog-search").value = "";
    readFilters();
  };

  function openModal(id, source) {
    var list = source === "price" ? priceRows() : filtered();
    var i;
    state.list = list;
    state.index = 0;
    for (i = 0; i < list.length; i += 1) {
      if (list[i].id === id) state.index = i;
    }
    paintModal();
    var overlay = document.getElementById("product-modal");
    modalLast = document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(function () {
      overlay.classList.add("is-open");
      document.getElementById("modal-close").focus();
    });
  }

  function closeModal() {
    var overlay = document.getElementById("product-modal");
    overlay.classList.remove("is-open");
    window.setTimeout(function () {
      overlay.hidden = true;
      var lightbox = document.getElementById("lightbox");
      var drawer = document.getElementById("shortlist");
      if ((lightbox && !lightbox.hidden) || (drawer && !drawer.hidden)) return;
      document.body.style.overflow = "";
      if (modalLast && modalLast.focus) modalLast.focus();
    }, reduced ? 0 : 200);
  }

  function paintModal() {
    var product = state.list[state.index];
    if (!product) return;
    document.getElementById("modal-kicker").textContent = product.availability;
    document.getElementById("modal-media").innerHTML = product.image
      ? '<img src="' + esc(product.image) + '" alt="' + esc(product.alt) + '">'
      : media(product, "");
    document.getElementById("modal-brand").textContent = product.brand;
    document.getElementById("modal-title").textContent = product.name;
    document.getElementById("modal-price").textContent = ALBERTO.money(product.price) + " illustrative";
    document.getElementById("modal-copy").textContent = product.description;
    document.getElementById("modal-specs").innerHTML = [
      ["Movement", product.movement],
      ["Case", product.caseMaterial],
      ["Diameter", product.diameter],
      ["Strap", product.strap],
      ["Water resistance", product.water],
      ["Colors", product.colors],
      ["Collection", ALBERTO.lineShort(product.lines)],
      ["Availability", product.availability]
    ].map(function (row) {
      return "<div><dt>" + esc(row[0]) + "</dt><dd>" + esc(row[1]) + "</dd></div>";
    }).join("");
    var saved = shortlist.indexOf(product.id) !== -1;
    var saveBtn = document.getElementById("modal-save");
    saveBtn.textContent = saved ? "Remove from shortlist" : "Save to shortlist";
    saveBtn.setAttribute("aria-pressed", saved ? "true" : "false");
    document.getElementById("modal-prev").disabled = state.list.length < 2;
    document.getElementById("modal-next").disabled = state.list.length < 2;
  }

  function stepModal(dir) {
    if (state.list.length < 2) return;
    state.index = (state.index + dir + state.list.length) % state.list.length;
    paintModal();
  }

  function loadShortlist() {
    try {
      shortlist = JSON.parse(sessionStorage.getItem("albertoShortlist") || "[]");
    } catch (err) {
      shortlist = [];
    }
    if (!Array.isArray(shortlist)) shortlist = [];
  }

  function saveShortlist() {
    sessionStorage.setItem("albertoShortlist", JSON.stringify(shortlist));
    renderShortlist();
    if (!document.getElementById("product-modal").hidden) paintModal();
  }

  function renderShortlist() {
    var list = document.getElementById("shortlist-items");
    var badge = document.getElementById("shortlist-count");
    badge.hidden = shortlist.length === 0;
    badge.textContent = String(shortlist.length);
    if (!shortlist.length) {
      list.innerHTML = "<p>Nothing saved. Open a watch and add it here. This list stays in this browser tab and nothing is reserved or sold.</p>";
      return;
    }
    list.innerHTML = shortlist.map(function (id) {
      var product = byId(id);
      if (!product) return "";
      return '<article class="short-item">' + media(product, "thumb") +
        '<p><strong>' + esc(product.brand) + '</strong><br>' + esc(product.name) + '<br>' + ALBERTO.money(product.price) + '</p>' +
        '<button type="button" class="linkish" data-remove="' + esc(id) + '">Remove</button></article>';
    }).join("");
  }

  function openDrawer() {
    var drawer = document.getElementById("shortlist");
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(function () {
      drawer.classList.add("is-open");
      document.getElementById("shortlist-close").focus();
    });
  }

  function closeDrawer() {
    var drawer = document.getElementById("shortlist");
    drawer.classList.remove("is-open");
    window.setTimeout(function () {
      drawer.hidden = true;
      var modal = document.getElementById("product-modal");
      var lightbox = document.getElementById("lightbox");
      if ((modal && !modal.hidden) || (lightbox && !lightbox.hidden)) return;
      document.body.style.overflow = "";
    }, reduced ? 0 : 200);
  }

  function bindForm(form, successText) {
    var success = form.querySelector(".form-success");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var ok = true;
      Array.prototype.forEach.call(form.querySelectorAll("[required]"), function (field) {
        var error = form.querySelector('[data-for="' + field.id + '"]');
        var message = "";
        var value = field.value.trim();
        if (!value) message = "This field is required.";
        else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Enter an email address with a name and a domain.";
        else if (field.type === "tel" && value.replace(/\D/g, "").length < 7) message = "Enter a phone number with at least 7 digits.";
        field.setAttribute("aria-invalid", message ? "true" : "false");
        if (error) error.textContent = message;
        if (message) ok = false;
      });
      if (!ok) {
        success.hidden = true;
        var first = form.querySelector("[aria-invalid='true']");
        if (first) first.focus();
        return;
      }
      form.reset();
      Array.prototype.forEach.call(form.querySelectorAll("[aria-invalid]"), function (field) {
        field.setAttribute("aria-invalid", "false");
      });
      success.hidden = false;
      success.textContent = successText;
    });
  }

  function initVisitors() {
    var key = "albertoVisitorCount";
    var flag = "albertoVisitorSession";
    var n = parseInt(localStorage.getItem(key) || "1284", 10);
    if (isNaN(n)) n = 1284;
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, "1284");
      n = 1284;
    }
    if (!sessionStorage.getItem(flag)) {
      if (localStorage.getItem(key + "Seen")) {
        n += 1;
        localStorage.setItem(key, String(n));
      } else {
        localStorage.setItem(key + "Seen", "1");
      }
      sessionStorage.setItem(flag, "1");
    }
    var text = String(n);
    while (text.length < 6) text = "0" + text;
    document.getElementById("visitor-count").textContent = text;
  }

  function init() {
    document.getElementById("filters").addEventListener("submit", function (event) {
      event.preventDefault();
    });
    fillBrands();
    renderCatalog();
    renderPrices();
    loadShortlist();
    renderShortlist();
    initVisitors();

    ["filter-line", "filter-brand", "filter-price", "filter-sort"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", readFilters);
    });
    document.getElementById("catalog-search").addEventListener("input", readFilters);
    document.getElementById("filter-clear").addEventListener("click", function () {
      ALBERTO.showLine("all");
      if (window.location.hash !== "#products") history.pushState(null, "", "#products");
    });
    document.getElementById("price-line").addEventListener("change", function (event) {
      priceState.line = event.target.value;
      renderPrices();
    });
    document.getElementById("price-sort").addEventListener("change", function (event) {
      priceState.sort = event.target.value;
      renderPrices();
    });

    document.body.addEventListener("click", function (event) {
      var node = event.target;
      while (node && node !== document.body) {
        if (node.getAttribute && node.getAttribute("data-open")) {
          openModal(node.getAttribute("data-open"), node.getAttribute("data-from"));
          return;
        }
        if (node.getAttribute && node.getAttribute("data-service")) {
          var select = document.getElementById("service-type");
          select.value = node.getAttribute("data-service");
          document.getElementById("service-form").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
          select.focus();
          return;
        }
        if (node.getAttribute && node.getAttribute("data-remove")) {
          shortlist = shortlist.filter(function (id) { return id !== node.getAttribute("data-remove"); });
          saveShortlist();
          return;
        }
        node = node.parentElement;
      }
    });

    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-prev").addEventListener("click", function () { stepModal(-1); });
    document.getElementById("modal-next").addEventListener("click", function () { stepModal(1); });
    document.getElementById("product-modal").addEventListener("click", function (event) {
      if (event.target.id === "product-modal") closeModal();
    });
    document.getElementById("modal-save").addEventListener("click", function () {
      var product = state.list[state.index];
      var at = shortlist.indexOf(product.id);
      if (at === -1) shortlist.push(product.id);
      else shortlist.splice(at, 1);
      saveShortlist();
    });

    document.getElementById("open-shortlist").addEventListener("click", openDrawer);
    document.getElementById("shortlist-close").addEventListener("click", closeDrawer);
    document.getElementById("shortlist").addEventListener("click", function (event) {
      if (event.target.id === "shortlist") closeDrawer();
    });
    document.getElementById("open-search").addEventListener("click", function () {
      var field = document.getElementById("catalog-search");
      if (ALBERTO.closeMenu) ALBERTO.closeMenu(true);
      if (window.location.hash !== "#products") history.pushState(null, "", "#products");
      var products = document.getElementById("products");
      var headerEl = document.querySelector(".site-header");
      var headerTop = headerEl.querySelector(".header-top");
      var desktopNav = headerEl.querySelector(".desktop-nav");
      var header = headerTop ? headerTop.offsetHeight : headerEl.offsetHeight;
      if (desktopNav && desktopNav.offsetParent !== null) header += desktopNav.offsetHeight;
      var top = products.getBoundingClientRect().top + window.pageYOffset - header - 8;
      window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
      field.focus();
    });

    function trapTab(container, event) {
      var focusable = container.querySelectorAll("button, [href], input, select, textarea");
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", function (event) {
      var modal = document.getElementById("product-modal");
      var drawer = document.getElementById("shortlist");
      var lightbox = document.getElementById("lightbox");
      var lightboxOpen = lightbox && !lightbox.hidden;
      if (event.key === "Escape") {
        if (lightboxOpen) return;
        if (drawer && !drawer.hidden) closeDrawer();
        else if (modal && !modal.hidden) closeModal();
      }
      if (lightboxOpen) return;
      if (modal && !modal.hidden && event.key === "ArrowRight") stepModal(1);
      if (modal && !modal.hidden && event.key === "ArrowLeft") stepModal(-1);
      if (event.key === "Tab") {
        if (drawer && !drawer.hidden) trapTab(drawer, event);
        else if (modal && !modal.hidden) trapTab(modal, event);
      }
    });

    bindForm(document.getElementById("service-form"), "This form stays in the browser. Nothing was sent, and no service request was submitted to Alberto Watch Company.");
    bindForm(document.getElementById("contact-form"), "This form stays in the browser. Nothing was sent, and no message was delivered to Alberto Watch Company.");

    document.querySelectorAll("[data-year]").forEach(function (node) {
      node.textContent = String(new Date().getFullYear());
    });

    ALBERTO.initGallery();
    ALBERTO.initNav();
    ALBERTO.initTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}());
