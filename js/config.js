// 全局常量配置
const PROXY_URL = '/proxy/';    // 适用于 Cloudflare, Netlify (带重写), Vercel (带重写)
// const HOPLAYER_URL = 'https://hoplayer.com/index.html';
const SEARCH_HISTORY_KEY = 'videoSearchHistory';
const MAX_HISTORY_ITEMS = 5;

// 密码保护配置
// 注意：PASSWORD 环境变量是必需的，所有部署都必须设置密码以确保安全
const PASSWORD_CONFIG = {
    localStorageKey: 'passwordVerified',  // 存储验证状态的键名
    verificationTTL: 90 * 24 * 60 * 60 * 1000  // 验证有效期（90天，约3个月）
};

// 网站信息配置
const SITE_CONFIG = {
    name: 'He-Duanju',
    url: '',
    description: '精彩短剧在线搜索与观看平台',
    logo: 'image/logo.png',
    version: '1.2.0'
};

// 短剧识别与过滤配置
const DUANJU_CONFIG = {
    onlyStorage: 'duanjuOnlyEnabled',
    typePattern: /短剧|爽剧|爽文|微短剧|漫剧|反转|逆袭|脑洞|女频|古装仙侠|现代都市|闪婚|离婚|甜宠|战神|神豪|赘婿|萌宝|重生|民国|穿越|年代|言情|总裁|悬疑|擦边短剧/i,
    titlePattern: /短剧|漫剧/i
};

function isShortDramaItem(item) {
    if (!item) return false;
    const typeName = String(item.type_name || '');
    const title = String(item.vod_name || '');
    return DUANJU_CONFIG.typePattern.test(typeName) || DUANJU_CONFIG.titlePattern.test(title);
}

window.DUANJU_CONFIG = DUANJU_CONFIG;
window.isShortDramaItem = isShortDramaItem;

// API站点配置（8 个实测支持搜索且短剧精准的在线源，已剔除关闭搜索/全库乱返源，全部 he-缩写脱敏）
const API_SITES = {
    'he-dy': {
        api: 'http://caiji.dyttzyapi.com/api.php/provide/vod',
        name: 'he-dy',
        detail: 'http://caiji.dyttzyapi.com',
    },
    'he-ff': {
        api: 'http://ffzy5.tv/api.php/provide/vod',
        name: 'he-ff',
        detail: 'http://ffzy5.tv',
    },
    'he-md': {
        api: 'https://www.mdzyapi.com/api.php/provide/vod',
        name: 'he-md',
    },
    'he-lz': {
        api: 'https://cj.lziapi.com/api.php/provide/vod',
        name: 'he-lz',
    },
    'he-ik': {
        api: 'https://ikunzyapi.com/api.php/provide/vod',
        name: 'he-ik',
    },
    'he-iq': {
        api: 'https://www.iqiyizyapi.com/api.php/provide/vod',
        name: 'he-iq',
    },
    'he-bf': {
        api: 'https://bfzyapi.com/api.php/provide/vod',
        name: 'he-bf',
    },
    'he-bd': {
        api: 'https://api.apibdzy.com/api.php/provide/vod',
        name: 'he-bd',
    },
};

// 读取/保存内置源自定义重命名映射
function getApiSourceAliases() {
    try {
        return JSON.parse(localStorage.getItem('apiSourceAliases') || '{}') || {};
    } catch (e) {
        return {};
    }
}

function getSourceDisplayName(sourceKey) {
    if (!sourceKey) return '';
    const aliases = getApiSourceAliases();
    if (aliases[sourceKey] && aliases[sourceKey].trim()) {
        return aliases[sourceKey].trim();
    }
    return (API_SITES[sourceKey] && API_SITES[sourceKey].name) || sourceKey;
}

function setSourceDisplayName(sourceKey, newName) {
    const aliases = getApiSourceAliases();
    const cleaned = (newName || '').trim();
    if (cleaned) {
        aliases[sourceKey] = cleaned;
    } else {
        delete aliases[sourceKey];
    }
    try {
        localStorage.setItem('apiSourceAliases', JSON.stringify(aliases));
    } catch (e) {}
}

// 定义合并方法
function extendAPISites(newSites) {
    Object.assign(API_SITES, newSites);
}

// 暴露到全局
window.API_SITES = API_SITES;
window.extendAPISites = extendAPISites;
window.getApiSourceAliases = getApiSourceAliases;
window.getSourceDisplayName = getSourceDisplayName;
window.setSourceDisplayName = setSourceDisplayName;

// 公共 CORS 代理兜底：当内置 /proxy/ 不可用（如纯静态部署、未配置后端或代理鉴权失败）时回退
const FALLBACK_CORS_PROXY = 'https://ciao-cors.is-an.org/';
window.FALLBACK_CORS_PROXY = FALLBACK_CORS_PROXY;

// 豆瓣/视频海报图片加载方式（可选）：
//   'direct'  = 直连（默认，速度最快，但部分网络/代理下会被 418）
//   'builtin' = 内置 /proxy/（需后端已部署且已配置密码）
//   'cors'    = 公共 CORS 代理（ciao-cors，任何部署环境可用）
//   'custom'  = 用户自定义代理
const IMAGE_PROXY_MODE = 'direct'; // 短剧封面均为标准 HTTPS，默认直连最快，失败自动回退内置代理 /proxy/
// 自定义代理模板：直接拼接编码后的图片地址，或写 {url} 占位符由系统替换
const CUSTOM_IMAGE_PROXY = '';
window.IMAGE_PROXY_MODE = localStorage.getItem('imageProxyMode') || IMAGE_PROXY_MODE;
try { window.CUSTOM_IMAGE_PROXY = localStorage.getItem('customImageProxy') || CUSTOM_IMAGE_PROXY; } catch (e) {}

// 全局图片代理与兜底工具（所有页面共享，确保首页推荐、搜索卡片与播放换源封面均可稳定加载）
const IMAGE_PROXY_BUILDERS = {
    direct: u => u,
    builtin: u => (window.ProxyAuth && window.ProxyAuth.addAuthToProxyUrl)
        ? window.ProxyAuth.addAuthToProxyUrl(PROXY_URL + encodeURIComponent(u))
        : PROXY_URL + encodeURIComponent(u),
    cors: u => (window.FALLBACK_CORS_PROXY || '') + encodeURIComponent(u),
    custom: u => {
        const tpl = (window.CUSTOM_IMAGE_PROXY || '').trim();
        if (!tpl) return null;
        return tpl.indexOf('{url}') !== -1 ? tpl.replace('{url}', encodeURIComponent(u)) : tpl + encodeURIComponent(u);
    }
};
const IMAGE_PROXY_ORDER = ['direct', 'builtin', 'cors', 'custom'];

function buildImageProxyConfig(u) {
    const mode = window.IMAGE_PROXY_MODE || 'direct';
    let primary = IMAGE_PROXY_BUILDERS[mode] ? IMAGE_PROXY_BUILDERS[mode](u) : null;
    if (!primary) primary = u;
    const candidates = IMAGE_PROXY_ORDER
        .filter(m => m !== mode)
        .map(m => IMAGE_PROXY_BUILDERS[m](u))
        .filter(Boolean);
    return { primary, fallback: encodeURIComponent(JSON.stringify(candidates)) };
}

function escapeHtmlAttr(s) {
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

window.buildImageProxyConfig = buildImageProxyConfig;
window.escapeHtmlAttr = escapeHtmlAttr;
window.handleImageError = function (img) {
    try {
        const arr = JSON.parse(decodeURIComponent(img.getAttribute('data-fallback') || ''));
        if (Array.isArray(arr) && arr.length) {
            img.src = arr.shift();
            img.setAttribute('data-fallback', encodeURIComponent(JSON.stringify(arr)));
            return;
        }
    } catch (e) {}
    img.src = img.getAttribute('data-placeholder') || 'image/nomedia.png';
    img.onerror = null;
};


// 添加聚合搜索的配置选项
const AGGREGATED_SEARCH_CONFIG = {
    enabled: true,             // 是否启用聚合搜索
    timeout: 8000,            // 单个源超时时间（毫秒）
    maxResults: 10000,          // 最大结果数量
    parallelRequests: true,   // 是否并行请求所有源
    showSourceBadges: true    // 是否显示来源徽章
};

// 抽象API请求配置
const API_CONFIG = {
    search: {
        // 只拼接参数部分，不再包含 /api.php/provide/vod/
        path: '?ac=videolist&wd=',
        pagePath: '?ac=videolist&wd={query}&pg={page}',
        maxPages: 3, // 单源最多抓取 3 页，防止并发风暴触发 CF/浏览器限流
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json'
        }
    },
    detail: {
        // 只拼接参数部分
        path: '?ac=videolist&ids=',
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json'
        }
    }
};

// 优化后的正则表达式模式
const M3U8_PATTERN = /\$https?:\/\/[^"'\s]+?\.m3u8/g;

// 添加自定义播放器URL
const CUSTOM_PLAYER_URL = 'player.html'; // 使用相对路径引用本地player.html

// 增加视频播放相关配置
const PLAYER_CONFIG = {
    autoplay: true,
    allowFullscreen: true,
    width: '100%',
    height: '600',
    timeout: 15000,  // 播放器加载超时时间
    filterAds: true,  // 是否启用广告过滤
    autoPlayNext: true,  // 默认启用自动连播功能
    adFilteringEnabled: true, // 默认开启分片广告过滤
    adFilteringStorage: 'adFilteringEnabled' // 存储广告过滤设置的键名
};

// 增加错误信息本地化
const ERROR_MESSAGES = {
    NETWORK_ERROR: '网络连接错误，请检查网络设置',
    TIMEOUT_ERROR: '请求超时，服务器响应时间过长',
    API_ERROR: 'API接口返回错误，请尝试更换数据源',
    PLAYER_ERROR: '播放器加载失败，请尝试其他视频源',
    UNKNOWN_ERROR: '发生未知错误，请刷新页面重试'
};

// 添加进一步安全设置
const SECURITY_CONFIG = {
    enableXSSProtection: true,  // 是否启用XSS保护
    sanitizeUrls: true,         // 是否清理URL
    maxQueryLength: 100,        // 最大搜索长度
    // allowedApiDomains 不再需要，因为所有请求都通过内部代理
};

// 添加多个自定义API源的配置
const CUSTOM_API_CONFIG = {
    separator: ',',           // 分隔符
    maxSources: 5,            // 最大允许的自定义源数量
    testTimeout: 5000,        // 测试超时时间(毫秒)
    namePrefix: 'Custom-',    // 自定义源名称前缀
    validateUrl: true,        // 验证URL格式
    cacheResults: true,       // 缓存测试结果
    cacheExpiry: 5184000000,  // 缓存过期时间(2个月)
    adultPropName: 'isAdult' // 用于标记成人内容的属性名
};

// 隐藏内置黄色采集站API的变量
const HIDE_BUILTIN_ADULT_APIS = false;
