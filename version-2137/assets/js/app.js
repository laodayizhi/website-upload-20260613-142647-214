(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function setupMenu() {
    var button = document.querySelector(".menu-toggle");
    var panel = document.querySelector(".mobile-panel");
    if (!button || !panel) {
      return;
    }
    button.addEventListener("click", function () {
      var isOpen = panel.hasAttribute("hidden") === false;
      if (isOpen) {
        panel.setAttribute("hidden", "");
        button.setAttribute("aria-expanded", "false");
        button.textContent = "☰";
      } else {
        panel.removeAttribute("hidden");
        button.setAttribute("aria-expanded", "true");
        button.textContent = "×";
      }
    });
  }

  function setupHero() {
    var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
    if (slides.length <= 1) {
      return;
    }
    var index = 0;
    var timer = null;
    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, itemIndex) {
        slide.classList.toggle("active", itemIndex === index);
      });
      dots.forEach(function (dot, itemIndex) {
        dot.classList.toggle("active", itemIndex === index);
      });
    }
    function schedule() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-hero-dot")) || 0);
        schedule();
      });
    });
    schedule();
  }

  function setupFilter() {
    var inputs = Array.prototype.slice.call(document.querySelectorAll(".site-search"));
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-card]"));
    if (!inputs.length || !cards.length) {
      return;
    }
    var activeCategory = "all";
    var chips = Array.prototype.slice.call(document.querySelectorAll("[data-filter-value]"));
    function filterCards() {
      var query = inputs.map(function (input) {
        return input.value.trim().toLowerCase();
      }).find(Boolean) || "";
      cards.forEach(function (card) {
        var text = card.getAttribute("data-search") || "";
        var category = card.getAttribute("data-category") || "";
        var matchText = !query || text.indexOf(query) !== -1;
        var matchCategory = activeCategory === "all" || category === activeCategory;
        card.classList.toggle("hidden-by-filter", !(matchText && matchCategory));
      });
    }
    inputs.forEach(function (input) {
      input.addEventListener("input", filterCards);
    });
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCategory = chip.getAttribute("data-filter-value") || "all";
        chips.forEach(function (item) {
          item.classList.toggle("active", item === chip);
        });
        filterCards();
      });
    });
  }

  function loadHls(callback, fallback) {
    if (window.Hls) {
      callback(window.Hls);
      return;
    }
    var existing = document.querySelector('script[data-hls-loader="true"]');
    if (existing) {
      existing.addEventListener("load", function () {
        callback(window.Hls);
      });
      existing.addEventListener("error", fallback);
      return;
    }
    var script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.6.15/dist/hls.min.js";
    script.async = true;
    script.setAttribute("data-hls-loader", "true");
    script.onload = function () {
      if (window.Hls) {
        callback(window.Hls);
      } else {
        fallback();
      }
    };
    script.onerror = fallback;
    document.head.appendChild(script);
  }

  function setupPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll(".movie-player"));
    players.forEach(function (player) {
      var video = player.querySelector("video");
      var button = player.querySelector(".player-start");
      var stream = player.getAttribute("data-stream");
      var started = false;
      if (!video || !stream) {
        return;
      }
      function playNative() {
        video.src = stream;
        player.classList.add("playing");
        video.play().catch(function () {});
      }
      function start() {
        if (started) {
          video.play().catch(function () {});
          return;
        }
        started = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          playNative();
          return;
        }
        loadHls(function (Hls) {
          if (Hls && Hls.isSupported()) {
            var hls = new Hls({ enableWorker: true, lowLatencyMode: true });
            hls.loadSource(stream);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, function () {
              player.classList.add("playing");
              video.play().catch(function () {});
            });
          } else {
            playNative();
          }
        }, playNative);
      }
      if (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          start();
        });
      }
      player.addEventListener("click", function (event) {
        if (event.target === video && started) {
          return;
        }
        start();
      });
    });
  }

  ready(function () {
    setupMenu();
    setupHero();
    setupFilter();
    setupPlayers();
  });
})();
