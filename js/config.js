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
    name: 'FreeTV',
    url: '',
    description: '在线视频搜索与观看平台',
    logo: 'image/logo.png',
    version: '1.1.0'
};

// API站点配置（已采用 he-缩写脱敏命名，防止原始站名泄漏）
const API_SITES = {
    'he-ty': {
        api: 'https://tyyszy.com/api.php/provide/vod',
        name: 'he-ty',
    },
    'he-wj': {
        api: 'https://api.wujinapi.me/api.php/provide/vod',
        name: 'he-wj',
    },
    'he-zd': {
        api: 'https://api.zuidapi.com/api.php/provide/vod',
        name: 'he-zd',
    },
    'he-bd': {
        api: 'https://api.apibdzy.com/api.php/provide/vod',
        name: 'he-bd',
    },
    'he-bf': {
        api: 'https://bfzyapi.com/api.php/provide/vod',
        name: 'he-bf',
    },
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
    'he-iq': {
        api: 'https://www.iqiyizyapi.com/api.php/provide/vod',
        name: 'he-iq',
    },
    'he-md': {
        api: 'https://www.mdzyapi.com/api.php/provide/vod',
        name: 'he-md',
    },
    'he-ik': {
        api: 'https://ikunzyapi.com/api.php/provide/vod',
        name: 'he-ik',
    },
    'he-lz': {
        api: 'https://cj.lziapi.com/api.php/provide/vod',
        name: 'he-lz',
    },
    'he-yh': {
        api: 'https://m3u8.apiyhzy.com/api.php/provide/vod',
        name: 'he-yh',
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
const IMAGE_PROXY_MODE = 'builtin'; // 本地调试用：默认走内置代理避免豆瓣直连418；部署前请改回 'direct'（保持用户在设置中可选）
// 自定义代理模板：直接拼接编码后的图片地址，或写 {url} 占位符由系统替换
const CUSTOM_IMAGE_PROXY = '';
window.IMAGE_PROXY_MODE = localStorage.getItem('imageProxyMode') || IMAGE_PROXY_MODE;
try { window.CUSTOM_IMAGE_PROXY = localStorage.getItem('customImageProxy') || CUSTOM_IMAGE_PROXY; } catch (e) {}


// 添加聚合搜索的配置选项
const AGGREGATED_SEARCH_CONFIG = {
    enabled: true,             // 是否启用聚合搜索
    timeout: 8000,            // 单个源超时时间（毫秒）
    maxResults: 10000,          // 最大结果数量
    parallelRequests: true,   // 是否并行请求所有源
    showSourceBadges: false   // 去敏模式：隐藏来源徽章
};

// 抽象API请求配置
const API_CONFIG = {
    search: {
        // 只拼接参数部分，不再包含 /api.php/provide/vod/
        path: '?ac=videolist&wd=',
        pagePath: '?ac=videolist&wd={query}&pg={page}',
        maxPages: 50, // 最大获取页数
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
    API_ERROR: '接口暂时繁忙，请稍后重试',
    PLAYER_ERROR: '播放器加载失败，请尝试切换其他线路',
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
