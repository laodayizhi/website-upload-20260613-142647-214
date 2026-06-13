(function () {
    var menuButton = document.querySelector('.menu-toggle');
    var mobileNav = document.querySelector('.mobile-nav');

    if (menuButton && mobileNav) {
        menuButton.addEventListener('click', function () {
            var isOpen = mobileNav.classList.toggle('open');
            menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
    var currentSlide = 0;

    function showSlide(index) {
        if (!slides.length) {
            return;
        }

        currentSlide = (index + slides.length) % slides.length;
        slides.forEach(function (slide, position) {
            slide.classList.toggle('active', position === currentSlide);
        });
        dots.forEach(function (dot, position) {
            dot.classList.toggle('active', position === currentSlide);
        });
    }

    dots.forEach(function (dot, position) {
        dot.addEventListener('click', function () {
            showSlide(position);
        });
    });

    if (slides.length > 1) {
        setInterval(function () {
            showSlide(currentSlide + 1);
        }, 5200);
    }

    function normalize(text) {
        return String(text || '').toLowerCase().trim();
    }

    function setupFilterPanel(panel) {
        var scope = panel.parentElement || document;
        var searchInput = panel.querySelector('.movie-search');
        var filters = Array.prototype.slice.call(panel.querySelectorAll('.movie-filter'));
        var items = Array.prototype.slice.call(scope.querySelectorAll('.movie-card, .rank-item'));

        function applyFilters() {
            var query = normalize(searchInput ? searchInput.value : '');
            var activeFilters = {};

            filters.forEach(function (filter) {
                if (filter.value) {
                    activeFilters[filter.getAttribute('data-filter')] = normalize(filter.value);
                }
            });

            items.forEach(function (item) {
                var text = normalize([
                    item.getAttribute('data-title'),
                    item.getAttribute('data-year'),
                    item.getAttribute('data-type'),
                    item.getAttribute('data-region'),
                    item.getAttribute('data-genre')
                ].join(' '));

                var matched = !query || text.indexOf(query) !== -1;

                Object.keys(activeFilters).forEach(function (key) {
                    if (normalize(item.getAttribute('data-' + key)) !== activeFilters[key]) {
                        matched = false;
                    }
                });

                item.classList.toggle('is-hidden', !matched);
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', applyFilters);
        }

        filters.forEach(function (filter) {
            filter.addEventListener('change', applyFilters);
        });
    }

    Array.prototype.slice.call(document.querySelectorAll('.filter-panel')).forEach(setupFilterPanel);

    var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tab-button'));
    tabButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            var tabId = button.getAttribute('data-tab');
            var container = button.closest('.detail-content-card') || document;

            tabButtons.forEach(function (item) {
                item.classList.toggle('active', item === button);
            });

            Array.prototype.slice.call(container.querySelectorAll('.tab-panel')).forEach(function (panel) {
                panel.classList.toggle('active', panel.id === tabId);
            });
        });
    });
})();
