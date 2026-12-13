import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "家計管理",
  description: "自分専用の家計管理アプリ",
  appleWebApp: { title: "家計管理", capable: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-neutral-200 bg-white">
          <nav className="mx-auto flex max-w-3xl items-center gap-5 px-4 py-3 text-sm">
            <Link href="/" className="font-bold">
              家計管理
            </Link>
            <Link href="/budget" className="text-neutral-600 hover:text-black">
              予算
            </Link>
            <Link href="/import" className="text-neutral-600 hover:text-black">
              CSV取り込み
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
