/* Interactivity for the prerendered portfolio. The DC runtime bound these
   handlers as React props; the static build re-attaches them with delegation,
   so no per-element wiring and nothing to re-run after the DOM is painted. */
(function () {
  "use strict";

  /* ---- video tiles: tap to play, tap again to pause -------------------- */
  function paint(btn, v) {
    var badge = btn.firstElementChild;
    if (badge) {
      badge.textContent = v.paused ? "▶" : "❙❙";
      badge.style.paddingLeft = v.paused ? "4px" : "0";
    }
    btn.style.opacity = v.paused ? "1" : "0";
  }

  function toggleVideo(btn) {
    var box = btn.parentElement;
    var v = box && box.querySelector("video");
    if (!v) return;
    if (!v.dataset.omWired) {
      v.dataset.omWired = "1";
      ["play", "pause", "ended"].forEach(function (ev) {
        v.addEventListener(ev, function () { paint(btn, v); });
      });
    }
    if (v.paused) {
      document.querySelectorAll("video").forEach(function (o) {
        if (o !== v) o.pause();
      });
      v.muted = false;
      var p = v.play();
      if (p && p.catch) p.catch(function () { v.muted = true; v.play(); });
    } else {
      v.pause();
    }
  }

  /* ---- template carousels --------------------------------------------- */
  function paintDots(track) {
    var box = track.parentElement;
    if (!box) return;
    var i = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
    box.querySelectorAll("[data-om-dot]").forEach(function (d, n) {
      d.style.background = n === i ? "#171519" : "#FFFFFF";
    });
  }

  function step(btn, dir) {
    var box = btn.parentElement;
    var track = box && box.querySelector("[data-om-track]");
    if (!track) return;
    var w = track.clientWidth;
    var count = track.children.length || 1;
    var i = Math.min(count - 1, Math.max(0, Math.round(track.scrollLeft / Math.max(w, 1)) + dir));
    var from = track.scrollLeft;
    var to = i * w;
    var steps = 12;
    for (var s = 1; s <= steps; s++) {
      (function (s) {
        setTimeout(function () {
          var p = s / steps;
          var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          track.scrollLeft = from + (to - from) * e;
          if (s === steps) paintDots(track);
        }, s * 22);
      })(s);
    }
  }

  document.addEventListener("click", function (e) {
    var play = e.target.closest('button[aria-label^="Відтворити або спинити"],button[aria-label^="Play or pause"]');
    if (play) { toggleVideo(play); return; }
    var prev = e.target.closest("[data-om-prev]");
    if (prev) { step(prev, -1); return; }
    var next = e.target.closest("[data-om-next]");
    if (next) { step(next, 1); }
  });

  /* scroll is not delegable — bind per track, once */
  document.querySelectorAll("[data-om-track]").forEach(function (track) {
    track.addEventListener("scroll", function () { paintDots(track); }, { passive: true });
  });

  /* ---- mobile burger menu --------------------------------------------- */
  document.querySelectorAll("[data-om-burger]").forEach(function (b) {
    b.addEventListener("click", function () {
      var menu = document.querySelector("[data-om-mobilemenu]");
      if (menu) menu.style.display = menu.style.display === "flex" ? "none" : "flex";
    });
  });

  /* ---- foldable sections: open when linked to, and for printing -------- */
  function openFold(hash) {
    var el = hash && hash.length > 1 && document.getElementById(hash.slice(1));
    var d = el && el.querySelector("details.om-fold");
    if (d) d.open = true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (a) openFold(a.hash);
  });
  window.addEventListener("hashchange", function () { openFold(location.hash); });
  openFold(location.hash);
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details.om-fold").forEach(function (d) { d.open = true; });
  });
})();
