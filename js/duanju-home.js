// 首页「热门短剧」推荐模块（替代旧版豆瓣电影/剧集推荐，直接拉取短剧源最新内容并支持一键播放）
(function () {
    'use strict';

    const CATEGORIES = [
        {
            id: 'hot',
            label: '热门短剧',
            feeds: [
                { source: 'he-md', typeId: 38 },
                { source: 'he-lz', typeId: 46 },
                { source: 'he-dy', typeId: 36 },
                { source: 'he-ff', typeId: 36 },
                { source: 'he-bf', typeId: 58 },
                { source: 'he-iq', typeId: 38 }
            ]
        },
        {
            id: 'reverse',
            label: '反转爽文',
            feeds: [
                { source: 'he-bf', typeId: 62 },
                { source: 'he-bd', typeId: 65 },
                { source: 'he-ik', typeId: 45 }
            ]
        },
        {
            id: 'ceo',
            label: '女恋总裁',
            feeds: [
                { source: 'he-bf', typeId: 63 },
                { source: 'he-bd', typeId: 64 }
            ]
        },
        {
            id: 'marriage',
            label: '闪婚离婚',
            feeds: [
                { source: 'he-bf', typeId: 64 },
                { source: 'he-md', typeId: 38 }
            ]
        },
        {
            id: 'romance',
            label: '现代言情',
            feeds: [
                { source: 'he-bf', typeId: 61 },
                { source: 'he-bd', typeId: 69 }
            ]
        },
        {
            id: 'urban',
            label: '都市脑洞',
            feeds: [
                { source: 'he-bf', typeId: 65 },
                { source: 'he-bd', typeId: 69 }
            ]
        },
        {
            id: 'ancient',
            label: '古装仙侠',
            feeds: [
                { source: 'he-bf', typeId: 66 },
                { source: 'he-bd', typeId: 66 }
            ]
        },
        {
            id: 'timetravel',
            label: '穿越年代',
            feeds: [
                { source: 'he-bf', typeId: 60 },
                { source: 'he-bd', typeId: 67 }
            ]
        },
        {
            id: 'republic',
            label: '重生民国',
            feeds: [
                { source: 'he-bf', typeId: 59 },
                { source: 'he-bd', typeId: 67 }
            ]
        },
        {
            id: 'mystery',
            label: '脑洞悬疑',
            feeds: [
                { source: 'he-bd', typeId: 68 },
                { source: 'he-bf', typeId: 65 }
            ]
        },
        {
            id: 'ai',
            label: 'AI漫剧',
            feeds: [
                { source: 'he-md', typeId: 42 },
                { source: 'he-lz', typeId: 52 },
                { source: 'he-bf', typeId: 68 },
                { source: 'he-iq', typeId: 43 },
                { source: 'he-bd', typeId: 54 }
            ]
        }
    ];

    let currentCategory = 'hot';
    let currentPage = 1;
    let isLoading = false;

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderCategoryTags() {
        const container = document.getElementById('duanju-tags');
        if (!container) return;
        container.innerHTML = CATEGORIES.map(cat => {
            const active = cat.id === currentCategory;
            const cls = active
                ? 'bg-pink-600 text-white border-pink-500'
                : 'bg-[#1a1f2e] text-gray-300 border-[#2d3548] hover:border-pink-500/60 hover:text-white';
            return `<button type="button" data-duanju-cat="${cat.id}" class="px-3 py-1.5 text-xs sm:text-sm rounded-lg border transition-colors whitespace-nowrap ${cls}">${cat.label}</button>`;
        }).join('');

        container.querySelectorAll('[data-duanju-cat]').forEach(btn => {
            btn.addEventListener('click', function () {
                const next = this.dataset.duanjuCat;
                if (!next || next === currentCategory) return;
                currentCategory = next;
                currentPage = 1;
                renderCategoryTags();
                loadDuanjuFeed();
            });
        });
    }

    function renderSkeleton() {
        const grid = document.getElementById('duanju-results');
        if (!grid) return;
        let html = '';
        for (let i = 0; i < 12; i++) {
            html += `
                <div class="bg-[#111827] rounded-lg overflow-hidden border border-[#1f2937] animate-pulse">
                    <div class="aspect-[2/3] bg-[#1f2937]"></div>
                    <div class="p-2 space-y-2">
                        <div class="h-3.5 bg-[#1f2937] rounded w-4/5"></div>
                        <div class="h-3 bg-[#1f2937] rounded w-1/2"></div>
                    </div>
                </div>
            `;
        }
        grid.innerHTML = html;
    }

    async function fetchFeedFromSource(feed, page) {
        const site = window.API_SITES && window.API_SITES[feed.source];
        if (!site || !site.api) return null;
        const url = `${site.api}?ac=videolist&t=${feed.typeId}&pg=${page}`;
        const data = typeof fetchSearchJson === 'function' ? await fetchSearchJson(url, 8000) : null;
        if (!data || !Array.isArray(data.list) || data.list.length === 0) return null;
        return { source: feed.source, list: data.list.slice(0, 16) };
    }

    function buildCoverImg(picUrl, altText) {
        const safeAlt = escapeHtml(altText);
        if (!picUrl || !/^https?:\/\//i.test(picUrl)) {
            return `<img src="image/nomedia.png" alt="${safeAlt}" class="w-full h-full object-cover" loading="lazy">`;
        }
        const safePic = escapeHtml(picUrl);
        return `<img src="${safePic}" alt="${safeAlt}" referrerpolicy="no-referrer" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" onerror="window.handleDuanjuImgError(this)">`;
    }

    window.handleDuanjuImgError = async function (img) {
        if (!img || img.dataset.errDone) return;
        const orig = img.getAttribute('src') || '';
        if (!img.dataset.triedProxy && /^https?:\/\//i.test(orig) && typeof PROXY_URL !== 'undefined') {
            img.dataset.triedProxy = '1';
            try {
                let proxied = PROXY_URL + encodeURIComponent(orig);
                if (window.ProxyAuth && typeof window.ProxyAuth.addAuthToProxyUrl === 'function') {
                    proxied = await window.ProxyAuth.addAuthToProxyUrl(proxied);
                }
                img.src = proxied;
                return;
            } catch (e) {}
        }
        img.dataset.errDone = '1';
        img.src = 'image/nomedia.png';
    };

    function renderCards(items, sourceKey) {
        const grid = document.getElementById('duanju-results');
        if (!grid) return;
        const sourceLabel = typeof getSourceDisplayName === 'function' ? getSourceDisplayName(sourceKey) : sourceKey;
        grid.innerHTML = items.map(item => {
            const safeId = String(item.vod_id || '').replace(/[^\w-]/g, '');
            const safeName = escapeHtml(item.vod_name || '未知短剧');
            const safeRemarks = escapeHtml(item.vod_remarks || item.type_name || '短剧');
            return `
                <div class="group bg-[#111827] hover:bg-[#162033] rounded-lg overflow-hidden border border-[#1f2937] hover:border-sky-500/50 cursor-pointer transition-all shadow-sm"
                     data-details-id="${safeId}" data-details-name="${safeName}" data-details-source="${escapeHtml(sourceKey)}" role="button" tabindex="0">
                    <div class="relative aspect-[2/3] bg-[#0b101a] overflow-hidden">
                        ${buildCoverImg(item.vod_pic, item.vod_name)}
                        <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-2 py-1.5 flex items-center justify-between gap-1">
                            <span class="text-[11px] text-amber-300 truncate">${safeRemarks}</span>
                            <span class="text-[10px] px-1.5 py-0.5 rounded bg-black/60 text-gray-300 shrink-0">${escapeHtml(sourceLabel)}</span>
                        </div>
                    </div>
                    <div class="p-2">
                        <div class="text-xs sm:text-sm font-medium text-gray-100 truncate" title="${safeName}">${safeName}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    async function loadDuanjuFeed() {
        if (isLoading) return;
        const area = document.getElementById('doubanArea');
        const grid = document.getElementById('duanju-results');
        if (!area || !grid || area.classList.contains('hidden')) return;

        isLoading = true;
        renderSkeleton();

        const cat = CATEGORIES.find(c => c.id === currentCategory) || CATEGORIES[0];
        let payload = null;
        for (const feed of cat.feeds) {
            payload = await fetchFeedFromSource(feed, currentPage);
            if (payload && payload.list.length > 0) break;
        }

        isLoading = false;
        if (payload && payload.list.length > 0) {
            renderCards(payload.list, payload.source);
        } else {
            grid.innerHTML = `
                <div class="col-span-full text-center py-10 text-gray-400 text-sm">
                    <p>暂时未能加载热门短剧，请点击「换一批」重试或直接上方搜索。</p>
                </div>
            `;
        }
    }

    function updateDoubanVisibility() {
        const area = document.getElementById('doubanArea');
        const resultsArea = document.getElementById('resultsArea');
        if (!area) return;

        const enabled = localStorage.getItem('doubanEnabled') !== 'false';
        const hasSearchResults = resultsArea && !resultsArea.classList.contains('hidden');
        const needAuth = typeof window.isPasswordProtected === 'function' && window.isPasswordProtected() &&
            typeof window.isPasswordVerified === 'function' && !window.isPasswordVerified();

        if (enabled && !hasSearchResults && !needAuth) {
            area.classList.remove('hidden');
            const grid = document.getElementById('duanju-results');
            if (grid && grid.children.length === 0) {
                loadDuanjuFeed();
            }
        } else {
            area.classList.add('hidden');
        }
    }

    window.updateDoubanVisibility = updateDoubanVisibility;
    window.initDouban = updateDoubanVisibility;
    window.loadDuanjuFeed = loadDuanjuFeed;

    function initImageProxySettings() {
        const sel = document.getElementById('imageProxyMode');
        const inp = document.getElementById('customImageProxy');
        if (!sel) return;
        sel.value = window.IMAGE_PROXY_MODE || 'direct';
        if (inp) inp.value = window.CUSTOM_IMAGE_PROXY || '';
        const apply = () => {
            window.IMAGE_PROXY_MODE = sel.value;
            if (inp) window.CUSTOM_IMAGE_PROXY = inp.value.trim();
            try {
                localStorage.setItem('imageProxyMode', sel.value);
                if (inp) localStorage.setItem('customImageProxy', inp.value.trim());
            } catch (e) {}
            loadDuanjuFeed();
        };
        sel.addEventListener('change', apply);
        if (inp) {
            inp.addEventListener('input', () => {
                window.CUSTOM_IMAGE_PROXY = inp.value.trim();
                try { localStorage.setItem('customImageProxy', inp.value.trim()); } catch (e) {}
            });
            inp.addEventListener('change', apply);
        }
    }

    document.addEventListener('passwordVerified', function () {
        updateDoubanVisibility();
    });

    document.addEventListener('DOMContentLoaded', function () {
        renderCategoryTags();
        initImageProxySettings();

        const toggle = document.getElementById('doubanToggle');
        if (toggle) {
            toggle.checked = localStorage.getItem('doubanEnabled') !== 'false';
            toggle.addEventListener('change', function (e) {
                localStorage.setItem('doubanEnabled', e.target.checked ? 'true' : 'false');
                updateDoubanVisibility();
            });
        }

        const refreshBtn = document.getElementById('duanju-refresh');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', function () {
                currentPage = currentPage >= 10 ? 1 : currentPage + 1;
                loadDuanjuFeed();
            });
        }

        // 延迟一帧确保 __ENV__ 与密码校验初始化完毕
        setTimeout(updateDoubanVisibility, 120);
    });
})();
