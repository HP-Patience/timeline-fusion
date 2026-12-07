import type { Metadata } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const display = Bodoni_Moda({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "时间折页 | Timeline Fusion",
  description:
    "Lifeline 与 React Vertical Timeline 的融合示例：同一组里程碑，横向长卷与竖向章节两种阅读方式。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${display.variable} ${body.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
