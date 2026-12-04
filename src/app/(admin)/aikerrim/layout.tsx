import type { Metadata } from "next";
import "../../globals.css";

export const metadata: Metadata = {
  title: { default: "Админка", template: "%s | Qorpe админка" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/aikerrim">) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="theme-admin min-h-full">{children}</body>
    </html>
  );
}
