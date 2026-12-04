(function () {
  "use strict";

  var box, imgEl, closeBtn, prevBtn, nextBtn, counter;
  var items = [];      /* [{src, alt}] of the group being viewed */
  var index = 0;
  var lastFocus = null;

  function build() {
    box = document.createElement("div");
    box.className = "lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<button type="button" class="lightbox__btn lightbox__close" aria-label="Close">&times;</button>' +
      '<button type="button" class="lightbox__btn lightbox__nav lightbox__prev" aria-label="Previous">&#8249;</button>' +
      '<figure class="lightbox__stage"><img class="lightbox__img" alt=""></figure>' +
      '<button type="button" class="lightbox__btn lightbox__nav lightbox__next" aria-label="Next">&#8250;</button>' +
      '<div class="lightbox__count"></div>';
    document.body.appendChild(box);
    imgEl = box.querySelector(".lightbox__img");
    closeBtn = box.querySelector(".lightbox__close");
    prevBtn = box.querySelector(".lightbox__prev");
    nextBtn = box.querySelector(".lightbox__next");
    counter = box.querySelector(".lightbox__count");

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function (e) { e.stopPropagation(); step(-1); });
    nextBtn.addEventListener("click", function (e) { e.stopPropagation(); step(1); });
    /* click on the dark area (not on the photo or a button) closes */
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target.classList.contains("lightbox__stage")) close();
    });
  }

  function show() {
    var it = items[index];
    imgEl.src = it.src;
    imgEl.alt = it.alt || "";
    var many = items.length > 1;
    prevBtn.hidden = nextBtn.hidden = counter.hidden = !many;
    counter.textContent = (index + 1) + " / " + items.length;
    /* warm the neighbours so arrows feel instant */
    if (many) {
      [items[(index + 1) % items.length], items[(index - 1 + items.length) % items.length]].forEach(function (n) {
        new Image().src = n.src;
      });
    }
  }

  function step(d) {
    if (items.length < 2) return;
    index = (index + d + items.length) % items.length;
    show();
  }

  function open(list, i) {
    if (!box) build();
    items = list;
    index = i;
    lastFocus = document.activeElement;
    show();
    box.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    closeBtn.focus();
  }

  function close() {
    if (!box || box.hidden) return;
    box.hidden = true;
    imgEl.removeAttribute("src");
    document.documentElement.classList.remove("lightbox-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("keydown", function (e) {
    if (!box || box.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowLeft") { step(-1); }
    else if (e.key === "ArrowRight") { step(1); }
    else if (e.key === "Tab") {
      /* keep focus inside the dialog */
      var f = [closeBtn, prevBtn, nextBtn].filter(function (b) { return !b.hidden; });
      var pos = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(pos + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  function srcOf(img) { return img.currentSrc || img.src; }

  /* One delegated handler for every photo on the page */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;

    /* gallery and equipment photos: <a class="zoom"> */
    var a = e.target.closest && e.target.closest("a.zoom");
    if (a) {
      e.preventDefault();
      var group = a.closest(".thumbs") || a.parentNode;
      var links = Array.prototype.slice.call(group.querySelectorAll("a.zoom"));
      var list = links.map(function (l) {
        var im = l.querySelector("img");
        return { src: l.href, alt: im ? im.alt : "" };
      });
      open(list, Math.max(0, links.indexOf(a)));
      return;
    }

    /* member photos */
    var p = e.target.closest && e.target.closest(".person__photo img");
    if (p) {
      e.preventDefault();
      open([{ src: srcOf(p), alt: p.alt }], 0);
    }
  });
})();
