import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TubeRef — Video reference implementation",
    template: "%s | TubeRef",
  },
  description:
    "A YouTube-inspired video platform: channels, uploads, watch pages, playlists and creator studio.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0f0f0f] text-[#f1f1f1] antialiased">
        {children}
      </body>
    </html>
  );
}
