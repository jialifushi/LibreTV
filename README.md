# He TV

<div align="center">
  <img src="public/icons/icon-192.png" alt="He TV Logo" width="110">
  <p><strong>自由观影，畅享精彩</strong></p>
</div>

He TV 是基于 Next.js 15（App Router）+ TypeScript + Tailwind CSS 的聚合视频搜索与观看平台，内置 ArtPlayer + hls.js 播放内核，支持亮暗双主题、HLS 广告切片过滤、跨源聚合、直播/IPTV、换源测速与数据源订阅。

## 核心特性

- **聚合搜索与跨源合并**：多采集站服务端并行搜索，同名影片自动合并，一键切换线路与测速
- **HLS 播放与去广告**：内置广告分片过滤（URL 特征 + 片头插入 + 超短中插识别，不破坏 DISCONTINUITY 时间轴）、跳过片头/片尾、自动连播、倍速与快捷键
- **直播 / IPTV**：支持 M3U 订阅、XMLTV 节目单（EPG）、频道收藏与专用长连接代理
- **进度与历史**：本机 IndexedDB 精确续播，不向服务器上传个人观看记录
- **多推荐源**：支持豆瓣、Bangumi 新番放送、影视热榜切换
- **PWA 支持**：可安装至桌面与移动端主屏幕

## Docker 本地构建部署（推荐）

### 1. 准备环境变量

```bash
cp .env.example .env
```

编辑 `.env`，至少修改 `PASSWORD`（访问神秘邀请码）；如需开箱即用预置采集站，取消 `.env` 中 `DEFAULT_SOURCES` 行的注释即可。

### 2. 本地构建并启动

```bash
docker compose up -d --build
```

启动后访问 `http://你的服务器IP:8080`（可通过 `.env` 中的 `PORT` 调整宿主机端口）。

### 3. 单独使用 `docker build` / `docker run`

```bash
# 构建镜像
docker build -t he-tv:local .

# 运行容器
docker run -d \
  --name he-tv \
  --restart unless-stopped \
  -p 8080:8080 \
  -e PASSWORD="your-secret-password" \
  he-tv:local
```

> 建议在公网环境通过 Nginx / Caddy / Traefik 或 Cloudflare 反向代理开启 HTTPS。

## 本地 Node.js 开发 / 构建

需要 Node.js 18+：

```bash
npm ci
PASSWORD=your-password npm run dev      # 开发模式（监听 8080）
PASSWORD=your-password npm run build    # 生产构建
PASSWORD=your-password npm start        # 生产运行（监听 8080）
```

## 常用环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `PASSWORD` | 是 | 访问验证密码（神秘邀请码） |
| `PORT` | 否 | `docker-compose.yml` 宿主机映射端口（默认 `8080`） |
| `DEFAULT_SOURCES` | 否 | 预置点播采集站 JSON 数组（示例见 `.env.example`） |
| `DEFAULT_LIVE_SOURCES` | 否 | 预置直播 M3U 订阅 JSON 数组 |
| `DEFAULT_SUBSCRIPTIONS` | 否 | 预置远程数据源订阅 JSON 数组 |
| `PROXY_SECRET` | 否 | 会话与代理签名密钥（多实例部署建议设置） |
| `COOKIE_SECURE` | 否 | 覆盖会话 Cookie 的 `Secure` 标记（默认按请求协议自动推导） |
| `REQUEST_TIMEOUT` | 否 | 代理上游请求超时（毫秒，默认 `8000`） |
| `SEARCH_MAX_PAGES` | 否 | 单源最大抓取页数（默认 `5`） |
| `SEARCH_SOURCE_TIMEOUT_MS` | 否 | 单源总搜索超时（毫秒，默认 `10000`） |

## 归档说明

- 旧版 v1.x（纯静态 HTML/JS，支持 Cloudflare Pages / Vercel）已合并上游重构前最后 9 个修复并归档在分支 `backup-v1-freetv` 与 Tag `v1-freetv-final`。
