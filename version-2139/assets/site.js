(function () {
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.site-nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var hero = document.querySelector('.js-hero');

  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var backgrounds = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-bg]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var activeIndex = 0;
    var timer = null;

    function setHero(index) {
      activeIndex = index;
      slides.forEach(function (item, current) {
        item.classList.toggle('is-active', current === index);
      });
      backgrounds.forEach(function (item, current) {
        item.classList.toggle('is-active', current === index);
      });
      dots.forEach(function (item, current) {
        item.classList.toggle('is-active', current === index);
      });
    }

    function startHero() {
      if (timer) {
        clearInterval(timer);
      }
      timer = setInterval(function () {
        setHero((activeIndex + 1) % slides.length);
      }, 5200);
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        setHero(index);
        startHero();
      });
    });

    slides.forEach(function (slide, index) {
      slide.addEventListener('mouseenter', function () {
        setHero(index);
      });
    });

    if (slides.length > 1) {
      startHero();
    }
  }

  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-filter-panel]'));

  panels.forEach(function (panel) {
    var root = panel.parentElement;
    var cards = Array.prototype.slice.call(root.querySelectorAll('.js-movie-card'));
    var input = panel.querySelector('.js-search-input');
    var selects = Array.prototype.slice.call(panel.querySelectorAll('.js-filter-select'));
    var empty = root.querySelector('.js-empty-state');

    function normalize(value) {
      return (value || '').toString().trim().toLowerCase();
    }

    function applyFilters() {
      var keyword = normalize(input ? input.value : '');
      var selected = {};

      selects.forEach(function (select) {
        selected[select.getAttribute('data-filter')] = normalize(select.value);
      });

      var visible = 0;

      cards.forEach(function (card) {
        var searchText = normalize(card.getAttribute('data-search'));
        var matched = !keyword || searchText.indexOf(keyword) !== -1;

        Object.keys(selected).forEach(function (key) {
          if (selected[key] && normalize(card.getAttribute('data-' + key)) !== selected[key]) {
            matched = false;
          }
        });

        card.classList.toggle('is-hidden', !matched);

        if (matched) {
          visible += 1;
        }
      });

      if (empty) {
        empty.classList.toggle('is-visible', visible === 0);
      }
    }

    if (input) {
      input.addEventListener('input', applyFilters);
    }

    selects.forEach(function (select) {
      select.addEventListener('change', applyFilters);
    });
  });
})();
