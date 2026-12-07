import type { Metadata, Viewport } from "next";
import { LanguageProvider } from "@/components/LanguageProvider";
import en from "@/locales/en.json";
import "./globals.css";

export const metadata: Metadata = {
  title: en.app.title,
  description: en.app.tagline,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8fafc",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-6">
            {children}
          </main>
        </LanguageProvider>
      </body>
    </html>
  );
}
