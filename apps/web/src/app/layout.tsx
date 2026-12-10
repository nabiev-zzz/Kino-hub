import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://kinohub-web-preview.onrender.com"),
  title: { default: "KinoHub — O‘zbekcha onlayn kino olami", template: "%s | KinoHub" },
  description: "KinoHub — filmlar va seriallar olami. Sevimli hikoyalaringizni kashf eting.",
  applicationName: "KinoHub",
  openGraph: { title: "KinoHub — O‘zbekcha onlayn kino olami", description: "Filmlar va seriallar olami.", siteName: "KinoHub", locale: "uz_UZ", type: "website" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uz"><body>{children}</body></html>;
}
