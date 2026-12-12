import type { Metadata } from "next";
import "@fontsource-variable/nunito";
import "@fontsource-variable/nunito-sans";
import "../../design-system/accamate/tokens.css";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AudioProvider } from "@/components/providers/AudioProvider";

export const metadata: Metadata = {
  title: "AccaMate - ACCA Study Hub",
  icons: { icon: '/mark.svg' },
  description: "Personalized ACCA Study Hub",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a href="#main" className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-[200%] focus:translate-y-0">
          Skip to content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AudioProvider>
            {children}
          </AudioProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
