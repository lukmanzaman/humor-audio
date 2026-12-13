document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // I. KONFIGURASI & KONSTANTA
    // =========================================================================
    const METADATA_FILE = 'metadata_hls.json';
    // Prefix base URL otomatis: lokal ('') saat localhost, raw.githubusercontent.com saat di GitHub Pages
    const IS_GITHUB_PAGES = /\.github\.io$/i.test(window.location.hostname);
    const CONTENT_BASE_URL = IS_GITHUB_PAGES
        ? 'https://raw.githubusercontent.com/lukmanzaman/humor-audio/main/'
        : '';

    const DELAY_BETWEEN_TRACKS_MS = 2000;
    const PAGE_SIZE = 24;
    const PLAYBACK_RATES = [0.75, 1.0, 1.25, 1.5, 2.0];
    const SLEEP_MODES = [
        { id: 'off', label: 'Off', minutes: 0 },
        { id: '15m', label: '15m', minutes: 15 },
        { id: '30m', label: '30m', minutes: 30 },
        { id: 'chapter', label: '1 Babak', minutes: -1 }
    ];

    // Palet gradien artistik untuk cerita yang ilustrasinya belum digenerate
    const FALLBACK_PALETTES = [
        'linear-gradient(135deg, #2d1b69 0%, #11998e 100%)',
        'linear-gradient(135deg, #4b1d3f 0%, #c8553d 100%)',
        'linear-gradient(135deg, #1b2845 0%, #274060 55%, #5899e2 100%)',
        'linear-gradient(135deg, #3a1c71 0%, #d76d77 55%, #ffaf7b 100%)',
        'linear-gradient(135deg, #134e5e 0%, #71b280 100%)',
        'linear-gradient(135deg, #2b1055 0%, #7597de 100%)',
        'linear-gradient(135deg, #431259 0%, #9b2c6b 60%, #e07a5f 100%)',
        'linear-gradient(135deg, #16222a 0%, #3a6073 100%)',
        'linear-gradient(135deg, #3b1d5a 0%, #8f3985 55%, #f5b942 100%)',
        'linear-gradient(135deg, #1f1c2c 0%, #928dab 100%)'
    ];

    const STORAGE_KEYS = {
        favorites: 'sc_favorites_v1',
        recent: 'sc_recent_v1',
        fontSize: 'sc_font_size_v1',
        rateIndex: 'sc_rate_idx_v1',
        volume: 'sc_volume_v1'
    };

    // =========================================================================
    // II. REFERENSI ELEMEN DOM
    // =========================================================================
    const els = {
        // Nav
        brandHomeBtn: document.getElementById('brand-home-btn'),
        searchInput: document.getElementById('global-search-input'),
        clearSearchBtn: document.getElementById('clear-search-btn'),
        navRandomBtn: document.getElementById('nav-random-btn'),
        navFavoritesBtn: document.getElementById('nav-favorites-btn'),
        favCountBadge: document.getElementById('favorites-count-badge'),

        // Global UI
        readingProgressBar: document.getElementById('reading-progress-bar'),
        loadingIndicator: document.getElementById('loading-indicator'),
        loadingText: document.getElementById('loading-text'),
        toastContainer: document.getElementById('toast-container'),

        // Views
        exploreView: document.getElementById('explore-view'),
        readerView: document.getElementById('reader-view'),

        // Hero Spotlight
        heroBgImg: document.getElementById('hero-bg-img'),
        heroCategoryTag: document.getElementById('hero-category-tag'),
        heroTitle: document.getElementById('hero-title'),
        heroSubtitle: document.getElementById('hero-subtitle'),
        heroPlayBtn: document.getElementById('hero-play-btn'),
        heroShuffleBtn: document.getElementById('hero-shuffle-btn'),
        heroArtCard: document.getElementById('hero-art-card'),
        heroArtImg: document.getElementById('hero-art-img'),
        heroArtFallback: document.getElementById('hero-art-fallback'),
        statTotalStories: document.getElementById('stat-total-stories'),
        statTotalCategories: document.getElementById('stat-total-categories'),
        statTotalParts: document.getElementById('stat-total-parts'),

        // Discovery Controls
        viewTabs: document.querySelectorAll('.view-tab'),
        categoryChips: document.getElementById('category-chips'),
        resultsCountLabel: document.getElementById('results-count-label'),
        sortSelector: document.getElementById('sort-selector'),
        storyGrid: document.getElementById('story-grid'),
        emptyState: document.getElementById('empty-state'),
        emptyStateTitle: document.getElementById('empty-state-title'),
        emptyStateDesc: document.getElementById('empty-state-desc'),
        emptyResetBtn: document.getElementById('empty-reset-btn'),
        loadMoreWrap: document.getElementById('load-more-wrap'),
        loadMoreBtn: document.getElementById('load-more-btn'),
        loadMoreInfo: document.getElementById('load-more-info'),

        // Reader View
        backToExploreBtn: document.getElementById('back-to-explore-btn'),
        readerFavoriteBtn: document.getElementById('reader-favorite-btn'),
        fontDecBtn: document.getElementById('font-dec-btn'),
        fontIncBtn: document.getElementById('font-inc-btn'),
        autoScrollBtn: document.getElementById('auto-scroll-btn'),
        theaterModeBtn: document.getElementById('theater-mode-btn'),
        sidebarPartCount: document.getElementById('sidebar-part-count'),
        chapterList: document.getElementById('chapter-list'),
        readerIllustrationWrap: document.getElementById('reader-illustration-wrap'),
        readerIllustrationBlur: document.getElementById('reader-illustration-blur'),
        readerIllustrationImg: document.getElementById('reader-illustration-img'),
        zoomIllustrationBtn: document.getElementById('zoom-illustration-btn'),
        readerCategoryPill: document.getElementById('reader-category-pill'),
        readerStatsPill: document.getElementById('reader-stats-pill'),
        readerTitle: document.getElementById('reader-title'),
        readerPlayStartBtn: document.getElementById('reader-play-start-btn'),
        readerNextRandomBtn: document.getElementById('reader-next-random-btn'),
        statusMessage: document.getElementById('status-message'),
        storyDisplayContainer: document.getElementById('story-display-container'),

        // Lightbox
        lightboxModal: document.getElementById('lightbox-modal'),
        lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
        lightboxImg: document.getElementById('lightbox-img'),
        lightboxCaption: document.getElementById('lightbox-caption'),

        // Dock Audio Player
        playerSection: document.getElementById('player-section'),
        masterAudioPlayer: document.getElementById('master-audio-player'),
        seekBar: document.getElementById('audio-seek-bar'),
        dockOpenStoryBtn: document.getElementById('dock-open-story-btn'),
        dockThumbImg: document.getElementById('dock-thumb-img'),
        dockThumbFallback: document.getElementById('dock-thumb-fallback'),
        nowPlayingInfo: document.getElementById('now-playing-info'),
        nowPlayingSub: document.getElementById('now-playing-sub'),
        visualizerCanvas: document.getElementById('audio-visualizer'),
        prevButton: document.getElementById('prev-button'),
        rewindButton: document.getElementById('rewind-button'),
        playPauseButton: document.getElementById('play-pause-button'),
        iconPlay: document.getElementById('icon-play'),
        iconPause: document.getElementById('icon-pause'),
        forwardButton: document.getElementById('forward-button'),
        nextButton: document.getElementById('next-button'),
        currentTimeEl: document.getElementById('audio-current-time'),
        durationEl: document.getElementById('audio-duration'),
        speedButton: document.getElementById('speed-button'),
        sleepButton: document.getElementById('sleep-button'),
        sleepLabel: document.getElementById('sleep-label'),
        muteButton: document.getElementById('mute-button'),
        iconVolOn: document.getElementById('icon-vol-on'),
        iconVolOff: document.getElementById('icon-vol-off'),
        volumeSlider: document.getElementById('volume-slider')
    };

    // =========================================================================
    // III. STATE APLIKASI
    // =========================================================================
    const state = {
        metadata: null,
        categories: [],
        allStories: [],
        storyMap: new Map(),

        // Explore filters
        activeTab: 'all', // 'all' | 'recent' | 'favorites'
        selectedCategory: 'ALL',
        searchQuery: '',
        sortBy: 'default',
        filteredStories: [],
        renderedCount: 0,
        spotlightStory: null,

        // Reader state
        currentView: 'explore', // 'explore' | 'reader'
        openedStory: null,
        autoScroll: true,
        theaterMode: false,
        fontSize: loadNumber(STORAGE_KEYS.fontSize, 1.12),

        // Audio state (independent from browsing so audio keeps playing!)
        playingStory: null,
        audioPlaylist: [],
        currentTrackIndex: -1,
        isAudioPlaying: false,
        hlsInstance: null,
        nextTrackTimerId: null,
        isSeeking: false,
        rateIndex: loadNumber(STORAGE_KEYS.rateIndex, 1),
        volume: loadNumber(STORAGE_KEYS.volume, 1),
        sleepModeIndex: 0,
        sleepTimeoutId: null,

        // User persistence
        favorites: new Set(loadJson(STORAGE_KEYS.favorites, [])),
        recent: loadJson(STORAGE_KEYS.recent, []),

        // Audio visualizer
        audioCtx: null,
        analyser: null,
        visualizerFrameId: null
    };

    // =========================================================================
    // IV. UTILITAS UMUM & PERSISTENCE
    // =========================================================================
    function loadJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function loadNumber(key, fallback) {
        try {
            const v = parseFloat(localStorage.getItem(key));
            return Number.isFinite(v) ? v : fallback;
        } catch {
            return fallback;
        }
    }

    function saveFavorites() {
        try {
            localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...state.favorites]));
        } catch {}
        updateFavoritesBadge();
    }

    function saveRecent() {
        try {
            localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(state.recent.slice(0, 60)));
        } catch {}
    }

    function hashString(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return Math.abs(h);
    }

    function getFallbackPalette(seed) {
        return FALLBACK_PALETTES[hashString(seed) % FALLBACK_PALETTES.length];
    }

    function getMonogram(title) {
        const words = title.replace(/[^a-zA-Z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
        if (words.length === 0) return 'SC';
        if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
    }

    function prettifyBaseName(baseName) {
        return (baseName || 'Tanpa Judul').replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function encodeLocalPath(relPath) {
        const encoded = relPath
            .replace(/^\/+/, '')
            .split('/')
            .map(seg => encodeURIComponent(seg))
            .join('/');
        return `${CONTENT_BASE_URL}${encoded}`;
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function setLoading(show, message = 'Memuat...') {
        els.loadingText.textContent = message;
        els.loadingIndicator.classList.toggle('hidden', !show);
    }

    function setStatus(message, type = 'info') {
        els.statusMessage.textContent = message;
        els.statusMessage.className = `status-banner ${type}`;
        els.statusMessage.classList.toggle('hidden', !message);
    }

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        els.toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(20px)';
            toast.style.transition = 'all 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 2800);
    }

    function updateFavoritesBadge() {
        const count = state.favorites.size;
        els.favCountBadge.textContent = count;
        els.favCountBadge.classList.toggle('hidden', count === 0);
    }

    function toggleFavorite(storyKey, e) {
        if (e) e.stopPropagation();
        if (state.favorites.has(storyKey)) {
            state.favorites.delete(storyKey);
            showToast('Dihapus dari favorit.');
        } else {
            state.favorites.add(storyKey);
            showToast('Disimpan ke favorit!', 'success');
        }
        saveFavorites();
        syncFavoriteButtons(storyKey);
        if (state.activeTab === 'favorites') {
            applyFiltersAndRender();
        }
    }

    function syncFavoriteButtons(storyKey) {
        const isFav = state.favorites.has(storyKey);
        document.querySelectorAll(`.card-fav-btn[data-key="${CSS.escape(storyKey)}"]`).forEach(btn => {
            btn.classList.toggle('active', isFav);
        });
        if (state.openedStory && state.openedStory.key === storyKey) {
            els.readerFavoriteBtn.classList.toggle('fav-active', isFav);
        }
    }

    function recordRecent(storyKey) {
        state.recent = [storyKey, ...state.recent.filter(k => k !== storyKey)].slice(0, 60);
        saveRecent();
    }

    // =========================================================================
    // V. DATA INDEXING (4.095 CERITA, 39 KATEGORI)
    // =========================================================================
    function buildStoryIndex(metadata) {
        const categories = metadata.categories || [];
        const allStories = [];
        let totalParts = 0;

        categories.forEach((cat, catIdx) => {
            const catName = cat.name || 'Umum';
            (cat.stories || []).forEach((story, storyIdx) => {
                const parts = Array.isArray(story.parts) ? story.parts : [];
                const hlsCount = parts.filter(p => Boolean(p.hlsPath)).length;
                totalParts += parts.length;

                const prettyBase = prettifyBaseName(story.storyBaseName);
                const firstPartTitle = parts[0] && parts[0].title ? parts[0].title.trim() : '';
                const useFirstTitle = firstPartTitle && firstPartTitle.toLowerCase() !== 'introduction';
                const displayTitle = useFirstTitle ? firstPartTitle : prettyBase;

                const key = `${catName}::${story.storyBaseName}`;
                const imagePath = story.illustrationPath || `gambar/${catName}/${story.storyBaseName}.png`;

                const entry = {
                    key,
                    catIdx,
                    storyIdx,
                    categoryName: catName,
                    fileName: story.fileName || '',
                    storyBaseName: story.storyBaseName || '',
                    prettyBase,
                    displayTitle,
                    searchHaystack: `${displayTitle} ${prettyBase} ${catName} ${story.fileName || ''}`.toLowerCase(),
                    imagePath,
                    palette: getFallbackPalette(key),
                    monogram: getMonogram(displayTitle),
                    partsCount: parts.length,
                    hlsCount,
                    raw: story
                };
                allStories.push(entry);
                state.storyMap.set(key, entry);
            });
        });

        state.categories = categories;
        state.allStories = allStories;

        els.statTotalStories.textContent = allStories.length.toLocaleString('id-ID');
        els.statTotalCategories.textContent = categories.length.toLocaleString('id-ID');
        els.statTotalParts.textContent = totalParts.toLocaleString('id-ID');
    }

    // =========================================================================
    // VI. SPOTLIGHT HERO & EXPLORE GALLERY
    // =========================================================================
    function setSpotlightStory(story) {
        if (!story) return;
        state.spotlightStory = story;

        els.heroCategoryTag.textContent = story.categoryName;
        els.heroTitle.textContent = story.displayTitle;
        els.heroSubtitle.textContent = `${story.prettyBase} • ${story.partsCount} babak narasi audio (${story.hlsCount} stream HLS siap putar).`;
        els.heroPlayBtn.disabled = false;
        els.heroShuffleBtn.disabled = false;

        // Reset artwork fallback dulu
        els.heroArtFallback.style.background = story.palette;
        els.heroArtFallback.querySelector('.fallback-monogram').textContent = story.monogram;
        els.heroArtFallback.classList.remove('hidden');
        els.heroArtImg.classList.add('hidden');
        els.heroBgImg.classList.add('hidden');

        // Coba muat gambar statis (jika tersedia)
        const imgUrl = encodeLocalPath(story.imagePath);
        const probe = new Image();
        probe.onload = () => {
            if (state.spotlightStory !== story) return;
            els.heroArtImg.src = imgUrl;
            els.heroArtImg.alt = story.displayTitle;
            els.heroArtImg.classList.remove('hidden');
            els.heroArtFallback.classList.add('hidden');
            els.heroBgImg.src = imgUrl;
            els.heroBgImg.classList.remove('hidden');
        };
        probe.src = imgUrl;
    }

    function pickRandomStory(pool = state.allStories) {
        if (!pool.length) return null;
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function renderCategoryChips() {
        const frag = document.createDocumentFragment();

        const allChip = document.createElement('button');
        allChip.type = 'button';
        allChip.className = `cat-chip ${state.selectedCategory === 'ALL' ? 'active' : ''}`;
        allChip.dataset.cat = 'ALL';
        allChip.innerHTML = `<span>Semua</span><span class="cat-chip-count">${state.allStories.length}</span>`;
        frag.appendChild(allChip);

        state.categories.forEach(cat => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = `cat-chip ${state.selectedCategory === cat.name ? 'active' : ''}`;
            chip.dataset.cat = cat.name;
            chip.innerHTML = `<span>${escapeHtml(cat.name)}</span><span class="cat-chip-count">${(cat.stories || []).length}</span>`;
            frag.appendChild(chip);
        });

        els.categoryChips.innerHTML = '';
        els.categoryChips.appendChild(frag);
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function applyFiltersAndRender() {
        let list = [];

        if (state.activeTab === 'favorites') {
            list = state.allStories.filter(s => state.favorites.has(s.key));
        } else if (state.activeTab === 'recent') {
            list = state.recent.map(k => state.storyMap.get(k)).filter(Boolean);
        } else {
            list = state.allStories.slice();
        }

        if (state.selectedCategory !== 'ALL') {
            list = list.filter(s => s.categoryName === state.selectedCategory);
        }

        const q = state.searchQuery.trim().toLowerCase();
        if (q) {
            const tokens = q.split(/\s+/).filter(Boolean);
            list = list.filter(s => tokens.every(tok => s.searchHaystack.includes(tok)));
        }

        if (state.sortBy === 'az') {
            list.sort((a, b) => a.displayTitle.localeCompare(b.displayTitle, 'id'));
        } else if (state.sortBy === 'za') {
            list.sort((a, b) => b.displayTitle.localeCompare(a.displayTitle, 'id'));
        } else if (state.sortBy === 'parts-desc') {
            list.sort((a, b) => b.partsCount - a.partsCount);
        }

        state.filteredStories = list;
        state.renderedCount = 0;
        els.storyGrid.innerHTML = '';

        const total = list.length;
        const tabLabel = state.activeTab === 'favorites'
            ? 'cerita favorit'
            : state.activeTab === 'recent'
                ? 'riwayat terakhir'
                : 'cerita tersedia';
        els.resultsCountLabel.textContent = `${total.toLocaleString('id-ID')} ${tabLabel}`;

        if (total === 0) {
            els.emptyState.classList.remove('hidden');
            els.loadMoreWrap.classList.add('hidden');
            if (state.activeTab === 'favorites') {
                els.emptyStateTitle.textContent = 'Belum ada cerita favorit';
                els.emptyStateDesc.textContent = 'Klik ikon hati pada kartu cerita mana saja untuk menyimpannya di sini.';
            } else if (state.activeTab === 'recent') {
                els.emptyStateTitle.textContent = 'Riwayat masih kosong';
                els.emptyStateDesc.textContent = 'Buka dan dengarkan sebuah cerita untuk mencatatnya otomatis di sini.';
            } else {
                els.emptyStateTitle.textContent = 'Tidak ada cerita yang cocok';
                els.emptyStateDesc.textContent = 'Coba kata kunci lain atau pilih kategori berbeda.';
            }
            return;
        }

        els.emptyState.classList.add('hidden');
        renderNextChunk();
    }

    function createStoryCard(story) {
        const card = document.createElement('article');
        card.className = 'story-card';
        card.dataset.key = story.key;
        if (state.playingStory && state.playingStory.key === story.key) {
            card.classList.add('is-now-playing');
        }

        const isFav = state.favorites.has(story.key);
        const imgUrl = encodeLocalPath(story.imagePath);

        card.innerHTML = `
            <div class="card-cover-wrap">
                <span class="card-badge-hls">${story.hlsCount > 0 ? 'HLS AUDIO' : 'CERITA'}</span>
                <button class="card-fav-btn ${isFav ? 'active' : ''}" data-key="${escapeHtml(story.key)}" type="button" title="Favorit" aria-label="Simpan favorit">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                </button>
                <div class="card-cover-fallback" style="background:${story.palette}">
                    <span class="card-fallback-glyph">${escapeHtml(story.monogram)}</span>
                    <span class="card-fallback-tag">${escapeHtml(story.prettyBase)}</span>
                </div>
                <img class="card-cover-img hidden" src="${imgUrl}" alt="${escapeHtml(story.displayTitle)}" loading="lazy" decoding="async">
                <div class="card-play-overlay">
                    <div class="card-play-circle">
                        <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                    </div>
                </div>
            </div>
            <div class="card-body">
                <div class="card-cat">${escapeHtml(story.categoryName)}</div>
                <h3 class="card-title">${escapeHtml(story.displayTitle)}</h3>
                <div class="card-footer-meta">
                    <span>${escapeHtml(story.prettyBase)}</span>
                    <span>${story.partsCount} Babak</span>
                </div>
            </div>
        `;

        // Tangani gambar statis: tampilkan jika tersedia, biarkan fallback artistik jika belum ada
        const imgEl = card.querySelector('.card-cover-img');
        const fallbackEl = card.querySelector('.card-cover-fallback');
        imgEl.addEventListener('load', () => {
            imgEl.classList.remove('hidden');
            fallbackEl.classList.add('hidden');
        });
        imgEl.addEventListener('error', () => {
            imgEl.remove();
        });

        card.querySelector('.card-fav-btn').addEventListener('click', (e) => {
            toggleFavorite(story.key, e);
        });

        card.addEventListener('click', () => {
            openStoryReader(story, false);
        });

        return card;
    }

    function renderNextChunk() {
        const slice = state.filteredStories.slice(state.renderedCount, state.renderedCount + PAGE_SIZE);
        const frag = document.createDocumentFragment();
        slice.forEach(story => frag.appendChild(createStoryCard(story)));
        els.storyGrid.appendChild(frag);
        state.renderedCount += slice.length;

        const remaining = state.filteredStories.length - state.renderedCount;
        if (remaining > 0) {
            els.loadMoreWrap.classList.remove('hidden');
            els.loadMoreInfo.textContent = `Menampilkan ${state.renderedCount.toLocaleString('id-ID')} dari ${state.filteredStories.length.toLocaleString('id-ID')} cerita`;
        } else {
            els.loadMoreWrap.classList.add('hidden');
        }
    }

    // =========================================================================
    // VII. PENGAMBILAN KONTEN (100% LOKAL / STATIS)
    // =========================================================================
    async function getMarkdownContent(rawStory) {
        if (!rawStory.localMarkdownPath) {
            throw new Error('Path Markdown lokal belum tersedia.');
        }
        const resp = await fetch(encodeLocalPath(rawStory.localMarkdownPath));
        if (!resp.ok) {
            throw new Error(`Gagal memuat Markdown lokal (${resp.status}).`);
        }
        return await resp.text();
    }

    // =========================================================================
    // VIII. CINEMATIC READER VIEW
    // =========================================================================
    function switchView(viewName) {
        state.currentView = viewName;
        if (viewName === 'reader') {
            els.exploreView.classList.add('hidden');
            els.readerView.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'instant' });
        } else {
            els.readerView.classList.add('hidden');
            els.exploreView.classList.remove('hidden');
            els.readingProgressBar.style.width = '0%';
            if (window.location.hash) {
                history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        }
    }

    async function openStoryReader(story, autoPlay = false) {
        if (!story) return;
        state.openedStory = story;
        recordRecent(story.key);
        switchView('reader');

        // Deep link hash
        history.replaceState(null, '', `#story=${story.catIdx}-${story.storyIdx}`);

        // Update header reader
        els.readerCategoryPill.textContent = story.categoryName;
        els.readerStatsPill.textContent = `${story.partsCount} Babak • ${story.hlsCount} HLS`;
        els.readerTitle.textContent = story.displayTitle;
        els.readerFavoriteBtn.classList.toggle('fav-active', state.favorites.has(story.key));
        els.sidebarPartCount.textContent = story.partsCount;

        // Reset ilustrasi reader (akan tampil hanya jika PNG tersedia)
        els.readerIllustrationWrap.classList.add('hidden');
        els.storyDisplayContainer.innerHTML = '';
        setStatus('');
        setLoading(true, `Membuka "${story.displayTitle}"...`);

        try {
            const markdownContent = await getMarkdownContent(story.raw);
            renderReaderMarkdown(markdownContent, story);
            renderChapterSidebar(story);

            // Jika belum ada audio yang sedang diputar, siapkan playlist cerita ini di dock
            const isSamePlaying = state.playingStory && state.playingStory.key === story.key;
            if (autoPlay || !state.playingStory) {
                loadStoryIntoPlayer(story, autoPlay);
            } else if (isSamePlaying) {
                highlightActiveChapterUI();
            }
        } catch (error) {
            console.error(error);
            setStatus(`Terjadi kesalahan saat memuat cerita: ${error.message}`, 'error');
        } finally {
            setLoading(false);
        }
    }

    function renderReaderMarkdown(markdownContent, story) {
        const documentParts = markdownContent.split('**Illustration:**');
        const content = documentParts[0];
        const illustrationPrompt = documentParts.length > 1 ? documentParts[1].replace(/\s+/g, ' ').trim() : '';

        // Cek ilustrasi statis lokal — tampilkan elegan bila tersedia, sembunyikan bila belum
        const imgUrl = encodeLocalPath(story.imagePath);
        const probe = new Image();
        probe.onload = () => {
            if (state.openedStory !== story) return;
            els.readerIllustrationImg.src = imgUrl;
            els.readerIllustrationImg.alt = illustrationPrompt || story.displayTitle;
            els.readerIllustrationBlur.src = imgUrl;
            els.lightboxImg.src = imgUrl;
            els.lightboxCaption.textContent = illustrationPrompt || story.displayTitle;
            els.readerIllustrationWrap.classList.remove('hidden');
        };
        probe.src = imgUrl;

        const partsMeta = (story.raw.parts || []).slice().sort((a, b) => a.originalIndex - b.originalIndex);
        const findPart = (title) => partsMeta.find(p => p.title.trim() === title.trim());

        const rawParts = content.split(/^(##\s+.*)$/m);
        const containerFrag = document.createDocumentFragment();

        const appendPartBlock = (partObj, mdText, fallbackIdx) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'markdown-part';
            if (partObj && partObj.partId) wrapper.id = partObj.partId;

            if (partObj) {
                const playBtn = document.createElement('button');
                playBtn.type = 'button';
                playBtn.className = 'part-play-chip';
                playBtn.innerHTML = `<span>▶ Putar Babak ${partObj.originalIndex + 1}</span>`;
                playBtn.addEventListener('click', () => {
                    playSpecificPartOfOpenedStory(partObj.originalIndex);
                });
                wrapper.appendChild(playBtn);
            }

            const bodyDiv = document.createElement('div');
            bodyDiv.innerHTML = marked.parse(mdText);
            wrapper.appendChild(bodyDiv);
            containerFrag.appendChild(wrapper);
        };

        const introContent = (rawParts.shift() || '').trim();
        if (introContent) {
            let introTitle = 'Introduction';
            const h1Match = introContent.match(/^#\s+(.*)/m);
            if (h1Match) introTitle = h1Match[1].trim();
            const partObj = findPart(introTitle) || partsMeta[0] || null;
            appendPartBlock(partObj, introContent, 0);
        }

        for (let i = 0; i < rawParts.length; i += 2) {
            const heading = rawParts[i];
            const partContent = rawParts[i + 1] || '';
            if (heading) {
                const title = heading.replace(/^##\s+/, '').trim();
                const partObj = findPart(title) || null;
                appendPartBlock(partObj, `${heading}\n${partContent}`, i);
            }
        }

        els.storyDisplayContainer.innerHTML = '';
        els.storyDisplayContainer.appendChild(containerFrag);
    }

    function renderChapterSidebar(story) {
        const parts = (story.raw.parts || []).slice().sort((a, b) => a.originalIndex - b.originalIndex);
        const frag = document.createDocumentFragment();

        parts.forEach((part, idx) => {
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chapter-item';
            btn.dataset.partId = part.partId;
            btn.dataset.index = idx;
            btn.innerHTML = `
                <span class="chapter-num">${idx + 1}</span>
                <span class="chapter-title-text">${escapeHtml(part.title)}</span>
                <span class="mini-eq hidden" aria-hidden="true"><span></span><span></span><span></span></span>
            `;
            btn.addEventListener('click', () => {
                playSpecificPartOfOpenedStory(part.originalIndex);
            });
            li.appendChild(btn);
            frag.appendChild(li);
        });

        els.chapterList.innerHTML = '';
        els.chapterList.appendChild(frag);
    }

    function playSpecificPartOfOpenedStory(originalIndex) {
        if (!state.openedStory) return;
        const isSame = state.playingStory && state.playingStory.key === state.openedStory.key;
        if (!isSame) {
            loadStoryIntoPlayer(state.openedStory, false);
        }
        const trackIdx = state.audioPlaylist.findIndex(t => t.originalIndex === originalIndex);
        loadAndPlayAudioTrack(trackIdx >= 0 ? trackIdx : 0);
    }

    // =========================================================================
    // IX. AUDIO PLAYER ENGINE (HLS.JS + VISUALIZER + SLEEP TIMER + SPEED)
    // =========================================================================
    function clearPendingNextTimer() {
        if (state.nextTrackTimerId !== null) {
            clearTimeout(state.nextTrackTimerId);
            state.nextTrackTimerId = null;
        }
    }

    function destroyActiveAudioSource() {
        clearPendingNextTimer();
        els.masterAudioPlayer.pause();

        if (state.hlsInstance) {
            state.hlsInstance.destroy();
            state.hlsInstance = null;
        }
        els.masterAudioPlayer.removeAttribute('src');
        els.masterAudioPlayer.load();
        resetSeekBar();
    }

    function resetSeekBar() {
        els.seekBar.value = 0;
        els.seekBar.max = 100;
        els.seekBar.style.setProperty('--seek-pct', '0%');
        els.currentTimeEl.textContent = '00:00';
        els.durationEl.textContent = '00:00';
    }

    function loadStoryIntoPlayer(story, startImmediately = false) {
        destroyActiveAudioSource();
        state.playingStory = story;
        state.audioPlaylist = (story.raw.parts || [])
            .map(part => ({
                title: part.title,
                audioPath: part.audioPath,
                hlsPath: part.hlsPath || null,
                partId: part.partId,
                originalIndex: part.originalIndex
            }))
            .sort((a, b) => a.originalIndex - b.originalIndex);

        state.currentTrackIndex = -1;
        state.isAudioPlaying = false;

        // Update dock thumbnail
        els.dockThumbFallback.textContent = story.monogram;
        els.dockThumbFallback.style.background = story.palette;
        els.dockThumbFallback.classList.remove('hidden');
        els.dockThumbImg.classList.add('hidden');
        const imgUrl = encodeLocalPath(story.imagePath);
        const probe = new Image();
        probe.onload = () => {
            if (state.playingStory !== story) return;
            els.dockThumbImg.src = imgUrl;
            els.dockThumbImg.classList.remove('hidden');
            els.dockThumbFallback.classList.add('hidden');
        };
        probe.src = imgUrl;

        // Tandai kartu yang sedang aktif di grid
        document.querySelectorAll('.story-card.is-now-playing').forEach(c => c.classList.remove('is-now-playing'));
        const activeCard = document.querySelector(`.story-card[data-key="${CSS.escape(story.key)}"]`);
        if (activeCard) activeCard.classList.add('is-now-playing');

        updateAudioControlsUI();

        if (startImmediately && state.audioPlaylist.length > 0) {
            loadAndPlayAudioTrack(0);
        }
    }

    function prefetchNextManifest() {
        const nextIndex = state.currentTrackIndex + 1;
        if (nextIndex >= state.audioPlaylist.length) return;
        const nextTrack = state.audioPlaylist[nextIndex];
        if (!nextTrack.hlsPath) return;
        fetch(encodeLocalPath(nextTrack.hlsPath)).catch(() => {});
    }

    function playHlsStream(hlsUrl, trackTitle) {
        return new Promise((resolve, reject) => {
            if (typeof Hls !== 'undefined' && Hls.isSupported()) {
                const hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: false,
                    backBufferLength: 30
                });
                state.hlsInstance = hls;

                hls.on(Hls.Events.MANIFEST_PARSED, async () => {
                    try {
                        els.masterAudioPlayer.playbackRate = PLAYBACK_RATES[state.rateIndex] || 1.0;
                        await els.masterAudioPlayer.play();
                        resolve();
                    } catch (err) {
                        reject(err);
                    }
                });

                hls.on(Hls.Events.ERROR, (event, data) => {
                    if (!data.fatal) return;
                    if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
                        hls.startLoad();
                    } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
                        hls.recoverMediaError();
                    } else {
                        hls.destroy();
                        state.hlsInstance = null;
                        reject(new Error(`HLS fatal error (${data.details}) pada "${trackTitle}"`));
                    }
                });

                hls.loadSource(hlsUrl);
                hls.attachMedia(els.masterAudioPlayer);
            } else if (els.masterAudioPlayer.canPlayType('application/vnd.apple.mpegurl')) {
                els.masterAudioPlayer.src = hlsUrl;
                const onLoaded = async () => {
                    els.masterAudioPlayer.removeEventListener('loadedmetadata', onLoaded);
                    try {
                        els.masterAudioPlayer.playbackRate = PLAYBACK_RATES[state.rateIndex] || 1.0;
                        await els.masterAudioPlayer.play();
                        resolve();
                    } catch (err) {
                        reject(err);
                    }
                };
                els.masterAudioPlayer.addEventListener('loadedmetadata', onLoaded);
            } else {
                reject(new Error('Browser tidak mendukung pemutaran HLS (.m3u8).'));
            }
        });
    }

    async function loadAndPlayAudioTrack(index) {
        if (index < 0 || index >= state.audioPlaylist.length) return;
        destroyActiveAudioSource();

        const track = state.audioPlaylist[index];
        state.currentTrackIndex = index;
        highlightActiveChapterUI(true);
        updateAudioControlsUI();
        initAudioVisualizer();

        try {
            if (track.hlsPath) {
                await playHlsStream(encodeLocalPath(track.hlsPath), track.title);
                state.isAudioPlaying = true;
                setStatus('');
                prefetchNextManifest();
            } else {
                throw new Error('Stream HLS (.m3u8) belum tersedia untuk babak ini.');
            }
        } catch (error) {
            console.error('Audio playback failed:', error);
            showToast(`Gagal memutar "${track.title}": ${error.message}`, 'error');
            state.isAudioPlaying = false;
        } finally {
            updateAudioControlsUI();
        }
    }

    function togglePlayPause() {
        if (state.audioPlaylist.length === 0) return;
        clearPendingNextTimer();
        if (state.currentTrackIndex === -1) {
            loadAndPlayAudioTrack(0);
        } else if (els.masterAudioPlayer.paused) {
            initAudioVisualizer();
            els.masterAudioPlayer.play().catch(err => {
                showToast(`Gagal melanjutkan audio: ${err.message}`, 'error');
            });
        } else {
            els.masterAudioPlayer.pause();
        }
    }

    function playNextTrack() {
        clearPendingNextTimer();
        const nextIdx = state.currentTrackIndex + 1;
        if (nextIdx < state.audioPlaylist.length) {
            loadAndPlayAudioTrack(nextIdx);
        } else {
            showToast('Semua babak cerita selesai diputar.', 'success');
        }
    }

    function playPrevTrack() {
        clearPendingNextTimer();
        const prevIdx = state.currentTrackIndex - 1;
        if (prevIdx >= 0) {
            loadAndPlayAudioTrack(prevIdx);
        }
    }

    function seekRelative(deltaSec) {
        if (!Number.isFinite(els.masterAudioPlayer.duration)) return;
        const target = Math.max(0, Math.min(els.masterAudioPlayer.duration, els.masterAudioPlayer.currentTime + deltaSec));
        els.masterAudioPlayer.currentTime = target;
    }

    function updateAudioControlsUI() {
        const hasPlaylist = state.audioPlaylist.length > 0;
        els.playerSection.classList.toggle('hidden', !hasPlaylist);
        document.body.classList.toggle('is-playing', state.isAudioPlaying);

        if (!hasPlaylist) return;

        els.iconPlay.classList.toggle('hidden', state.isAudioPlaying);
        els.iconPause.classList.toggle('hidden', !state.isAudioPlaying);
        els.prevButton.disabled = state.currentTrackIndex <= 0;
        els.nextButton.disabled = state.currentTrackIndex >= state.audioPlaylist.length - 1;

        if (state.currentTrackIndex !== -1) {
            const track = state.audioPlaylist[state.currentTrackIndex];
            els.nowPlayingInfo.textContent = track.title;
            els.nowPlayingSub.textContent = `${state.playingStory ? state.playingStory.displayTitle : ''} • Babak ${state.currentTrackIndex + 1}/${state.audioPlaylist.length}`;
        } else if (state.playingStory) {
            els.nowPlayingInfo.textContent = state.playingStory.displayTitle;
            els.nowPlayingSub.textContent = `Siap memutar ${state.audioPlaylist.length} babak audio HLS`;
        }
    }

    function highlightActiveChapterUI(shouldScroll = false) {
        if (!state.openedStory || !state.playingStory || state.openedStory.key !== state.playingStory.key) return;
        const track = state.audioPlaylist[state.currentTrackIndex];
        if (!track) return;

        document.querySelectorAll('.markdown-part').forEach(el => el.classList.remove('now-playing-section'));
        const activePartEl = document.getElementById(track.partId);
        if (activePartEl) {
            activePartEl.classList.add('now-playing-section');
            if (shouldScroll && state.autoScroll && state.currentView === 'reader') {
                activePartEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        document.querySelectorAll('.chapter-item').forEach(btn => {
            const isMatch = btn.dataset.partId === track.partId;
            btn.classList.toggle('active', isMatch);
            const eq = btn.querySelector('.mini-eq');
            if (eq) eq.classList.toggle('hidden', !isMatch);
        });
    }

    // Live Audio Visualizer (Web Audio API + Graceful Animated Fallback)
    function initAudioVisualizer() {
        if (state.audioCtx) {
            if (state.audioCtx.state === 'suspended') {
                state.audioCtx.resume().catch(() => {});
            }
            return;
        }
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            state.audioCtx = new AudioCtx();
            const source = state.audioCtx.createMediaElementSource(els.masterAudioPlayer);
            state.analyser = state.audioCtx.createAnalyser();
            state.analyser.fftSize = 64;
            source.connect(state.analyser);
            state.analyser.connect(state.audioCtx.destination);
        } catch {
            // Fallback tetap berjalan mulus tanpa Web Audio API
            state.analyser = null;
        }
    }

    function startVisualizerLoop() {
        const canvas = els.visualizerCanvas;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const bars = 16;
        const dataArr = new Uint8Array(32);

        const draw = (time) => {
            state.visualizerFrameId = requestAnimationFrame(draw);
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            let hasRealSignal = false;
            if (state.analyser && state.isAudioPlaying) {
                state.analyser.getByteFrequencyData(dataArr);
                hasRealSignal = dataArr.some(v => v > 4);
            }

            const barW = 3.5;
            const gap = (canvas.width - bars * barW) / (bars - 1);

            for (let i = 0; i < bars; i++) {
                let h = 3;
                if (state.isAudioPlaying) {
                    if (hasRealSignal) {
                        const val = dataArr[i] / 255;
                        h = Math.max(4, val * canvas.height);
                    } else {
                        // Gelombang organik halus saat sinyal analyser belum aktif
                        const wave = Math.sin(time * 0.008 + i * 0.55) * 0.5 + 0.5;
                        const wave2 = Math.cos(time * 0.005 - i * 0.35) * 0.5 + 0.5;
                        h = 4 + wave * wave2 * (canvas.height - 6);
                    }
                }
                const x = i * (barW + gap);
                const y = (canvas.height - h) / 2;
                const grad = ctx.createLinearGradient(0, y, 0, y + h);
                grad.addColorStop(0, '#f5b942');
                grad.addColorStop(1, '#9b6dff');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.roundRect(x, y, barW, h, 2);
                ctx.fill();
            }
        };
        draw(0);
    }

    // Sleep Timer
    function cycleSleepTimer() {
        if (state.sleepTimeoutId) {
            clearTimeout(state.sleepTimeoutId);
            state.sleepTimeoutId = null;
        }
        state.sleepModeIndex = (state.sleepModeIndex + 1) % SLEEP_MODES.length;
        const mode = SLEEP_MODES[state.sleepModeIndex];
        els.sleepLabel.textContent = mode.label;
        els.sleepButton.classList.toggle('active', mode.id !== 'off');

        if (mode.minutes > 0) {
            state.sleepTimeoutId = setTimeout(() => {
                els.masterAudioPlayer.pause();
                state.sleepModeIndex = 0;
                els.sleepLabel.textContent = 'Off';
                els.sleepButton.classList.remove('active');
                showToast('Timer tidur selesai. Audio dijeda.');
            }, mode.minutes * 60 * 1000);
            showToast(`Timer tidur diatur: ${mode.minutes} menit.`);
        } else if (mode.id === 'chapter') {
            showToast('Audio akan berhenti otomatis setelah babak ini selesai.');
        } else {
            showToast('Timer tidur dimatikan.');
        }
    }

    // =========================================================================
    // X. EVENT LISTENERS & KEYBOARD SHORTCUTS
    // =========================================================================
    function bindEvents() {
        // Brand home
        els.brandHomeBtn.addEventListener('click', () => {
            switchView('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Search with debounce
        let searchTimer = null;
        els.searchInput.addEventListener('input', () => {
            const val = els.searchInput.value;
            els.clearSearchBtn.classList.toggle('hidden', !val);
            if (state.currentView !== 'explore') switchView('explore');
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
                state.searchQuery = val;
                applyFiltersAndRender();
            }, 140);
        });

        els.clearSearchBtn.addEventListener('click', () => {
            els.searchInput.value = '';
            els.clearSearchBtn.classList.add('hidden');
            state.searchQuery = '';
            applyFiltersAndRender();
            els.searchInput.focus();
        });

        // Nav Random & Favorites
        els.navRandomBtn.addEventListener('click', () => {
            const pick = pickRandomStory();
            if (pick) openStoryReader(pick, true);
        });

        els.navFavoritesBtn.addEventListener('click', () => {
            switchView('explore');
            setActiveTab('favorites');
            window.scrollTo({ top: 320, behavior: 'smooth' });
        });

        // Spotlight buttons
        els.heroPlayBtn.addEventListener('click', () => {
            if (state.spotlightStory) openStoryReader(state.spotlightStory, true);
        });
        els.heroArtCard.addEventListener('click', () => {
            if (state.spotlightStory) openStoryReader(state.spotlightStory, false);
        });
        els.heroShuffleBtn.addEventListener('click', () => {
            setSpotlightStory(pickRandomStory());
        });

        // Discovery Tabs
        els.viewTabs.forEach(tab => {
            tab.addEventListener('click', () => setActiveTab(tab.dataset.tab));
        });

        // Category Chips delegation
        els.categoryChips.addEventListener('click', (e) => {
            const chip = e.target.closest('.cat-chip');
            if (!chip) return;
            state.selectedCategory = chip.dataset.cat;
            els.categoryChips.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            applyFiltersAndRender();
        });

        // Sort & Load more & Empty reset
        els.sortSelector.addEventListener('change', () => {
            state.sortBy = els.sortSelector.value;
            applyFiltersAndRender();
        });

        els.loadMoreBtn.addEventListener('click', renderNextChunk);

        els.emptyResetBtn.addEventListener('click', () => {
            state.selectedCategory = 'ALL';
            state.searchQuery = '';
            els.searchInput.value = '';
            els.clearSearchBtn.classList.add('hidden');
            setActiveTab('all');
            renderCategoryChips();
        });

        // Reader Controls
        els.backToExploreBtn.addEventListener('click', () => switchView('explore'));

        els.readerFavoriteBtn.addEventListener('click', () => {
            if (state.openedStory) toggleFavorite(state.openedStory.key);
        });

        els.fontDecBtn.addEventListener('click', () => updateFontSize(state.fontSize - 0.08));
        els.fontIncBtn.addEventListener('click', () => updateFontSize(state.fontSize + 0.08));

        els.autoScrollBtn.addEventListener('click', () => {
            state.autoScroll = !state.autoScroll;
            els.autoScrollBtn.classList.toggle('active', state.autoScroll);
            showToast(state.autoScroll ? 'Auto-scroll aktif.' : 'Auto-scroll dimatikan.');
        });

        els.theaterModeBtn.addEventListener('click', () => {
            state.theaterMode = !state.theaterMode;
            document.body.classList.toggle('theater-mode', state.theaterMode);
            els.theaterModeBtn.classList.toggle('active', state.theaterMode);
        });

        els.readerPlayStartBtn.addEventListener('click', () => {
            if (state.openedStory) {
                loadStoryIntoPlayer(state.openedStory, true);
            }
        });

        els.readerNextRandomBtn.addEventListener('click', () => {
            const pick = pickRandomStory();
            if (pick) openStoryReader(pick, false);
        });

        // Lightbox
        const openLightbox = () => els.lightboxModal.classList.remove('hidden');
        const closeLightbox = () => els.lightboxModal.classList.add('hidden');
        els.readerIllustrationImg.addEventListener('click', openLightbox);
        els.zoomIllustrationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openLightbox();
        });
        els.lightboxCloseBtn.addEventListener('click', closeLightbox);
        els.lightboxModal.addEventListener('click', (e) => {
            if (e.target === els.lightboxModal) closeLightbox();
        });

        // Dock Player Controls
        els.dockOpenStoryBtn.addEventListener('click', () => {
            if (state.playingStory) openStoryReader(state.playingStory, false);
        });
        els.playPauseButton.addEventListener('click', togglePlayPause);
        els.nextButton.addEventListener('click', playNextTrack);
        els.prevButton.addEventListener('click', playPrevTrack);
        els.rewindButton.addEventListener('click', () => seekRelative(-10));
        els.forwardButton.addEventListener('click', () => seekRelative(10));

        // Speed selector
        els.speedButton.addEventListener('click', () => {
            state.rateIndex = (state.rateIndex + 1) % PLAYBACK_RATES.length;
            const rate = PLAYBACK_RATES[state.rateIndex];
            els.masterAudioPlayer.playbackRate = rate;
            els.speedButton.textContent = `${rate.toFixed(rate % 1 === 0 ? 1 : 2)}x`;
            els.speedButton.classList.toggle('active', rate !== 1.0);
            try { localStorage.setItem(STORAGE_KEYS.rateIndex, String(state.rateIndex)); } catch {}
        });

        // Sleep timer
        els.sleepButton.addEventListener('click', cycleSleepTimer);

        // Volume & Mute
        els.volumeSlider.addEventListener('input', () => {
            const v = parseFloat(els.volumeSlider.value);
            els.masterAudioPlayer.volume = v;
            els.masterAudioPlayer.muted = v === 0;
            state.volume = v;
            updateVolumeIcon();
            try { localStorage.setItem(STORAGE_KEYS.volume, String(v)); } catch {}
        });

        els.muteButton.addEventListener('click', () => {
            els.masterAudioPlayer.muted = !els.masterAudioPlayer.muted;
            updateVolumeIcon();
        });

        // Audio element events
        els.masterAudioPlayer.addEventListener('ended', () => {
            state.isAudioPlaying = false;
            updateAudioControlsUI();
            if (SLEEP_MODES[state.sleepModeIndex].id === 'chapter') {
                state.sleepModeIndex = 0;
                els.sleepLabel.textContent = 'Off';
                els.sleepButton.classList.remove('active');
                showToast('Babak selesai. Audio berhenti sesuai timer tidur.');
                return;
            }
            clearPendingNextTimer();
            state.nextTrackTimerId = setTimeout(() => {
                state.nextTrackTimerId = null;
                playNextTrack();
            }, DELAY_BETWEEN_TRACKS_MS);
        });

        els.masterAudioPlayer.addEventListener('play', () => {
            state.isAudioPlaying = true;
            updateAudioControlsUI();
            highlightActiveChapterUI(false);
        });

        els.masterAudioPlayer.addEventListener('pause', () => {
            state.isAudioPlaying = false;
            updateAudioControlsUI();
        });

        els.masterAudioPlayer.addEventListener('loadedmetadata', () => {
            if (Number.isFinite(els.masterAudioPlayer.duration)) {
                els.seekBar.max = els.masterAudioPlayer.duration;
                els.durationEl.textContent = formatTime(els.masterAudioPlayer.duration);
            }
        });

        els.masterAudioPlayer.addEventListener('timeupdate', () => {
            if (!state.isSeeking && Number.isFinite(els.masterAudioPlayer.currentTime)) {
                const dur = els.masterAudioPlayer.duration || 100;
                const cur = els.masterAudioPlayer.currentTime;
                els.seekBar.value = cur;
                els.seekBar.style.setProperty('--seek-pct', `${Math.min(100, (cur / dur) * 100)}%`);
                els.currentTimeEl.textContent = formatTime(cur);
            }
        });

        els.seekBar.addEventListener('input', () => {
            state.isSeeking = true;
            const val = parseFloat(els.seekBar.value);
            const max = parseFloat(els.seekBar.max) || 100;
            els.seekBar.style.setProperty('--seek-pct', `${Math.min(100, (val / max) * 100)}%`);
            els.currentTimeEl.textContent = formatTime(val);
        });

        els.seekBar.addEventListener('change', () => {
            els.masterAudioPlayer.currentTime = parseFloat(els.seekBar.value);
            state.isSeeking = false;
        });

        // Reading progress bar on scroll
        window.addEventListener('scroll', () => {
            if (state.currentView !== 'reader') return;
            const docH = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
            els.readingProgressBar.style.width = `${pct}%`;
        }, { passive: true });

        // Global Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) || '';
            const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

            if (e.key === 'Escape') {
                if (!els.lightboxModal.classList.contains('hidden')) {
                    closeLightbox();
                    return;
                }
                if (isTyping && e.target === els.searchInput) {
                    els.searchInput.blur();
                }
                return;
            }

            if (e.key === '/' && !isTyping) {
                e.preventDefault();
                els.searchInput.focus();
                return;
            }

            if (isTyping || state.audioPlaylist.length === 0) return;

            if (e.code === 'Space') {
                e.preventDefault();
                togglePlayPause();
            } else if (e.key === 'ArrowRight' && e.shiftKey) {
                e.preventDefault();
                playNextTrack();
            } else if (e.key === 'ArrowLeft' && e.shiftKey) {
                e.preventDefault();
                playPrevTrack();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                seekRelative(10);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                seekRelative(-10);
            }
        });
    }

    function setActiveTab(tabName) {
        state.activeTab = tabName;
        els.viewTabs.forEach(t => {
            const isActive = t.dataset.tab === tabName;
            t.classList.toggle('active', isActive);
            t.setAttribute('aria-selected', String(isActive));
        });
        applyFiltersAndRender();
    }

    function updateFontSize(nextSize) {
        const clamped = Math.max(0.92, Math.min(1.5, nextSize));
        state.fontSize = clamped;
        document.documentElement.style.setProperty('--reader-font-size', `${clamped}rem`);
        try { localStorage.setItem(STORAGE_KEYS.fontSize, String(clamped)); } catch {}
    }

    function updateVolumeIcon() {
        const muted = els.masterAudioPlayer.muted || els.masterAudioPlayer.volume === 0;
        els.iconVolOn.classList.toggle('hidden', muted);
        els.iconVolOff.classList.toggle('hidden', !muted);
    }

    function applyInitialPreferences() {
        updateFontSize(state.fontSize);
        const rate = PLAYBACK_RATES[state.rateIndex] || 1.0;
        els.speedButton.textContent = `${rate.toFixed(rate % 1 === 0 ? 1 : 2)}x`;
        els.speedButton.classList.toggle('active', rate !== 1.0);
        els.volumeSlider.value = state.volume;
        els.masterAudioPlayer.volume = state.volume;
        updateVolumeIcon();
        updateFavoritesBadge();
    }

    function checkUrlHash() {
        const match = window.location.hash.match(/^#story=(\d+)-(\d+)$/);
        if (!match) return;
        const catIdx = parseInt(match[1], 10);
        const storyIdx = parseInt(match[2], 10);
        const target = state.allStories.find(s => s.catIdx === catIdx && s.storyIdx === storyIdx);
        if (target) openStoryReader(target, false);
    }

    // =========================================================================
    // XI. INISIALISASI APLIKASI
    // =========================================================================
    async function initializeApp() {
        bindEvents();
        applyInitialPreferences();
        startVisualizerLoop();

        setLoading(true, 'Memuat perpustakaan SejutaCerita...');
        try {
            const response = await fetch(`${METADATA_FILE}?v=${Date.now()}`);
            if (!response.ok) {
                throw new Error(`File ${METADATA_FILE} tidak ditemukan (status: ${response.status}).`);
            }
            state.metadata = await response.json();
            buildStoryIndex(state.metadata);
            renderCategoryChips();
            setSpotlightStory(pickRandomStory());
            applyFiltersAndRender();
            checkUrlHash();
        } catch (error) {
            console.error(error);
            showToast(error.message, 'error');
            els.resultsCountLabel.textContent = 'Gagal memuat metadata.';
        } finally {
            setLoading(false);
        }
    }

    initializeApp();
});
