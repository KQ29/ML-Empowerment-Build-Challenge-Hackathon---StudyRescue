import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyRescue AI",
  description: "Turn exam panic into a personalised recovery plan."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="border-t bg-white/80 px-4 py-5 text-center text-sm text-slate-500 sm:px-6 lg:px-8">
          © 2026 StudyRescue AI. Built as a hackathon MVP.
        </footer>
      </body>
    </html>
  );
}
