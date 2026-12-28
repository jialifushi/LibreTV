'use client';

import { Header } from '@/components/header';
import { SiteFooter } from '@/components/site-footer';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-10 space-y-8">
        <section className="text-center space-y-4">
          <div className="inline-flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon-192.png" alt="He TV Logo" className="w-16 h-16 rounded-2xl shadow-md" />
          </div>
          <h1 className="text-2xl font-bold brand-gradient">关于 He TV</h1>
          <p className="text-sm text-muted leading-relaxed">
            He TV 是一个免费的在线视频搜索与观看平台。输入片名即可在多个点播源中聚合搜索，
            无需注册、无内嵌广告、不存储任何视频文件。所有播放内容均来自第三方公开接口。
          </p>
          <div className="rounded-xl border border-line bg-surface-raised p-4 sm:p-5">
            <p className="text-sm text-muted mb-3">若当前线路访问受限，请前往备用入口：</p>
            <a
              href="https://video.hezhuang.dpdns.org"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium"
            >
              若访问失败，请访问 Hertz 备用链接
            </a>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface-raised p-5 space-y-3">
          <h2 className="text-base font-semibold text-content">🚨 使用须知（约法三章）</h2>
          <ul className="text-sm text-muted space-y-2 leading-relaxed">
            <li>
              <strong className="text-accent">内容失效了？</strong>
              {' '}别急，可能是信号未对齐。稍等片刻，别狂刷，服务器也需要喘口气。
            </li>
            <li>
              <strong className="text-accent">链接失效了？</strong>
              {' '}我们会不定期更新，勤来看看，别怪手速慢哦！
            </li>
            <li>
              <strong className="text-accent">拿到开发者“神秘邀请”？</strong>
              {' '}请保持优雅：不卖、不倒手、不沾铜臭，这是信任，不是交易。
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-content mb-2.5">快捷键</h2>
          <ul className="text-sm text-muted space-y-1.5 list-disc list-inside">
            <li><code className="text-accent">空格</code> 播放 / 暂停</li>
            <li><code className="text-accent">←</code> / <code className="text-accent">→</code> 快退 / 快进 5 秒</li>
            <li><code className="text-accent">↑</code> / <code className="text-accent">↓</code> 音量调节</li>
            <li><code className="text-accent">F</code> 切换全屏</li>
            <li><code className="text-accent">Alt + ←/→</code> 上一集 / 下一集</li>
            <li>移动端长按视频可 3 倍速播放</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-content mb-2.5">隐私与数据</h2>
          <p className="text-sm text-muted leading-relaxed">
            我们尊重并保护您的隐私。He TV 不收集任何个人数据，搜索历史、观看进度等数据仅保存在本设备浏览器中（IndexedDB），不会上传到服务器。
            聚合搜索请求由服务端代理转发，第三方数据源不会看到您的真实 IP 地址。
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-content">免责声明与联系</h2>
          <p className="text-sm text-faint leading-relaxed">
            He TV 仅提供视频搜索与播放聚合服务，不直接提供、存储或上传任何视频内容。所有搜索结果均来自第三方公开接口，
            视频中可能出现的广告与本站无关，请勿相信或点击。用户须遵守相关法律法规，不得利用搜索结果从事侵权行为。
          </p>
          <p className="text-sm text-muted">
            投诉与联系邮箱：
            <a href="mailto:ai@hertz.com" className="text-accent hover:underline ml-1">
              ai@hertz.com
            </a>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
