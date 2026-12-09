window.ALBERTO = window.ALBERTO || {};

ALBERTO.initGallery = function () {
  var figures = Array.prototype.slice.call(document.querySelectorAll("[data-gallery]"));
  var overlay = document.getElementById("lightbox");
  var image = document.getElementById("lightbox-img");
  var caption = document.getElementById("lightbox-caption");
  var closeBtn = document.getElementById("lightbox-close");
  var prevBtn = document.getElementById("lightbox-prev");
  var nextBtn = document.getElementById("lightbox-next");
  var index = 0;
  var lastFocus = null;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!overlay || !figures.length) return;

  function sources() {
    return figures.map(function (button) {
      var img = button.querySelector("img");
      var fig = button.parentElement;
      var cap = fig ? fig.querySelector("figcaption") : null;
      return {
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") : "",
        caption: cap ? cap.textContent : ""
      };
    });
  }

  function paint() {
    var item = sources()[index];
    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = item.caption;
  }

  function open(i, opener) {
    index = i;
    lastFocus = opener || document.activeElement;
    paint();
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(function () {
      overlay.classList.add("is-open");
      closeBtn.focus();
    });
  }

  function close() {
    overlay.classList.remove("is-open");
    window.setTimeout(function () {
      overlay.hidden = true;
      image.src = "";
      if (!document.getElementById("product-modal") || document.getElementById("product-modal").hidden) {
        document.body.style.overflow = "";
      }
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }, reduced ? 0 : 200);
  }

  function step(dir) {
    var list = sources();
    index = (index + dir + list.length) % list.length;
    paint();
  }

  figures.forEach(function (button, i) {
    button.addEventListener("click", function () { open(i, button); });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", function () { step(-1); });
  nextBtn.addEventListener("click", function () { step(1); });
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) close();
  });

  document.addEventListener("keydown", function (event) {
    if (overlay.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "Tab") {
      var items = [closeBtn, prevBtn, nextBtn];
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

  ALBERTO.closeLightbox = close;
};
