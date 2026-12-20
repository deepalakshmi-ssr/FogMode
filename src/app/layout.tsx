import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fog Mode — Journey Protection",
  description: "Know when a connection is at risk. Make your next move with confidence."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
