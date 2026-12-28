'use client';

import { useAuth } from '@/components/auth';

/** 全站统一页脚：He TV 专属品牌与本地版本号（无任何第三方或 GitHub 外链） */
export function SiteFooter() {
  const { version } = useAuth();
  return (
    <footer className="border-t border-line py-4">
      <p className="text-center text-xs text-faint">
        © {new Date().getFullYear()} He TV{version ? ` v${version}` : ''} · 自由观影，畅享精彩
      </p>
    </footer>
  );
}
