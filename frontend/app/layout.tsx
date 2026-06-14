import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { QueryProvider } from "@/lib/query-provider";

export const metadata: Metadata = {
  title: "FactoryGuard — SCADA Anomaly Detection",
  description: "Industrial machine anomaly detection dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=1440" />
      </head>
      <body>
        <QueryProvider><ThemeProvider>{children}</ThemeProvider></QueryProvider>
      </body>
    </html>
  );
}
