import type { Metadata, Viewport } from "next";
import { LanguageProvider } from "@/components/LanguageProvider";
import de from "@/locales/de.json";
import "./globals.css";

export const metadata: Metadata = {
  title: de.app.title,
  description: de.app.tagline,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8fafc",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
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
