import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const bricolage = Fraunces({ variable: "--font-bricolage", subsets: ["latin"], axes: ["SOFT", "opsz"] }); // display
const sourceSans = DM_Sans({ variable: "--font-source-sans", subsets: ["latin"] }); // body
const spaceMono = DM_Mono({ variable: "--font-space-mono", subsets: ["latin"], weight: "400" }); // refs

export const metadata: Metadata = {
  title: "Toa",
  description: "Pass on what you no longer need through trusted drop-off points in Nairobi.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4ecdf" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1612" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${sourceSans.variable} ${spaceMono.variable}`}>
      <head>
        {/* Applies a saved light/dark choice before first paint to avoid a flash. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('toa-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}" }} />
      </head>
      <body className="min-h-dvh antialiased">
        <div className="mx-auto min-h-dvh w-full max-w-[480px] px-4 pb-24 pt-4 sm:max-w-[720px] sm:px-6 lg:max-w-[1100px] lg:px-8">{children}</div>
      </body>
    </html>
  );
}
