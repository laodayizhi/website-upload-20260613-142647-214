(function () {
    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function escapeHtml(value) {
        return String(value || '').replace(/[&<>"]/g, function (char) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;'
            }[char];
        });
    }

    function initMobileMenu() {
        var toggle = qs('[data-mobile-toggle]');
        var panel = qs('[data-mobile-panel]');
        if (!toggle || !panel) {
            return;
        }
        toggle.addEventListener('click', function () {
            var isHidden = panel.hasAttribute('hidden');
            if (isHidden) {
                panel.removeAttribute('hidden');
                toggle.setAttribute('aria-label', '关闭导航');
            } else {
                panel.setAttribute('hidden', '');
                toggle.setAttribute('aria-label', '打开导航');
            }
        });
    }

    function initHero() {
        var hero = qs('[data-hero]');
        if (!hero) {
            return;
        }
        var panels = qsa('[data-hero-panel]', hero);
        var dots = qsa('[data-hero-dot]', hero);
        if (panels.length < 2) {
            return;
        }
        var index = 0;
        var timer = null;
        function show(next) {
            index = (next + panels.length) % panels.length;
            panels.forEach(function (panel, i) {
                panel.classList.toggle('is-active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('is-active', i === index);
            });
        }
        function start() {
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }
        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                show(i);
                stop();
                start();
            });
        });
        hero.addEventListener('mouseenter', stop);
        hero.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    function initLocalFilters() {
        qsa('[data-filter-scope]').forEach(function (scope) {
            var searchInput = qs('[data-local-search]', scope);
            var yearSelect = qs('[data-year-filter]', scope);
            var chips = qsa('[data-filter-chip]', scope);
            var cards = qsa('.searchable-card', scope);
            var activeKind = 'all';
            function apply() {
                var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                var year = yearSelect ? yearSelect.value : 'all';
                cards.forEach(function (card) {
                    var haystack = (card.getAttribute('data-search') || '').toLowerCase();
                    var cardYear = card.getAttribute('data-year') || '';
                    var cardKind = card.getAttribute('data-kind') || '';
                    var matchedQuery = !query || haystack.indexOf(query) !== -1;
                    var matchedYear = year === 'all' || cardYear === year;
                    var matchedKind = activeKind === 'all' || cardKind.indexOf(activeKind) !== -1;
                    card.classList.toggle('hidden-by-filter', !(matchedQuery && matchedYear && matchedKind));
                });
            }
            if (searchInput) {
                searchInput.addEventListener('input', apply);
            }
            if (yearSelect) {
                yearSelect.addEventListener('change', apply);
            }
            chips.forEach(function (chip) {
                chip.addEventListener('click', function () {
                    chips.forEach(function (item) {
                        item.classList.remove('is-active');
                    });
                    chip.classList.add('is-active');
                    activeKind = chip.getAttribute('data-filter-chip') || 'all';
                    apply();
                });
            });
            apply();
        });
    }

    function cardTemplate(item) {
        var tags = Array.isArray(item.tags) ? item.tags.slice(0, 3) : [];
        return [
            '<article class="movie-card">',
            '<a class="poster-wrap" href="' + escapeHtml(item.url) + '" aria-label="' + escapeHtml(item.title) + '">',
            '<img src="' + escapeHtml(item.cover) + '" alt="' + escapeHtml(item.title) + '" loading="lazy">',
            '<span class="poster-shade"></span>',
            '<span class="type-badge">' + escapeHtml(item.type) + '</span>',
            '<span class="year-badge">' + escapeHtml(item.year) + '</span>',
            '<span class="play-float">▶</span>',
            '</a>',
            '<div class="movie-card-body">',
            '<h3><a href="' + escapeHtml(item.url) + '">' + escapeHtml(item.title) + '</a></h3>',
            '<p>' + escapeHtml(item.oneLine) + '</p>',
            '<div class="card-meta"><span>' + escapeHtml(item.region) + '</span><span>' + escapeHtml(item.category) + '</span></div>',
            '<div class="tag-row">' + tags.map(function (tag) { return '<span>' + escapeHtml(tag) + '</span>'; }).join('') + '</div>',
            '</div>',
            '</article>'
        ].join('');
    }

    function initSearchPage() {
        var page = qs('[data-search-page]');
        if (!page || !window.MOVIE_INDEX) {
            return;
        }
        var input = qs('[data-search-input]', page);
        var form = qs('[data-search-form]', page);
        var results = qs('[data-search-results]', page);
        var empty = qs('[data-empty-state]', page);
        var params = new URLSearchParams(window.location.search);
        var initial = params.get('q') || '';
        if (input) {
            input.value = initial;
        }
        function render() {
            var query = input ? input.value.trim().toLowerCase() : '';
            var matches = window.MOVIE_INDEX.filter(function (item) {
                if (!query) {
                    return true;
                }
                return [item.title, item.region, item.type, item.year, item.genre, item.category, (item.tags || []).join(' '), item.oneLine].join(' ').toLowerCase().indexOf(query) !== -1;
            }).slice(0, 120);
            results.innerHTML = matches.map(cardTemplate).join('');
            if (empty) {
                empty.classList.toggle('is-visible', matches.length === 0);
            }
        }
        if (form) {
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                render();
            });
        }
        if (input) {
            input.addEventListener('input', render);
        }
        render();
    }

    function initPlayers() {
        qsa('[data-player]').forEach(function (player) {
            var video = qs('video', player);
            var start = qs('[data-player-start]', player);
            var src = player.getAttribute('data-src');
            var loaded = false;
            function load() {
                if (loaded || !video || !src) {
                    return;
                }
                loaded = true;
                if (window.Hls && window.Hls.isSupported()) {
                    var hls = new window.Hls({ enableWorker: true });
                    hls.loadSource(src);
                    hls.attachMedia(video);
                    video._hls = hls;
                } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = src;
                } else {
                    video.src = src;
                }
            }
            function play() {
                load();
                var playPromise = video.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(function () {});
                }
            }
            load();
            if (start) {
                start.addEventListener('click', function (event) {
                    event.preventDefault();
                    play();
                });
            }
            player.addEventListener('click', function (event) {
                if (event.target === player) {
                    play();
                }
            });
            video.addEventListener('play', function () {
                player.classList.add('is-playing');
            });
            video.addEventListener('pause', function () {
                player.classList.remove('is-playing');
            });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initMobileMenu();
        initHero();
        initLocalFilters();
        initSearchPage();
        initPlayers();
    });
})();
