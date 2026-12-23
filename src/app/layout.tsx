import type { Metadata } from "next";
import { withBasePath } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { getThemeCssVariables, THEME } from "@/config/theme";
import "@/styles/globals.css";

const fontFaceCss = `@font-face {
  font-family: "Urbanist";
  src:
    url("${THEME.fontFiles.urbanist}") format("truetype-variations"),
    url("${THEME.fontFiles.urbanist}") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Urbanist";
  src:
    url("${THEME.fontFiles.urbanistItalic}") format("truetype-variations"),
    url("${THEME.fontFiles.urbanistItalic}") format("truetype");
  font-weight: 100 900;
  font-style: italic;
  font-display: swap;
}`;

export const metadata: Metadata = {
  title: CONTENT.meta.title,
  description: CONTENT.meta.description,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
  icons: {
    icon: [
      { url: withBasePath("/icon-light.png"), media: "(prefers-color-scheme: light)" },
      { url: withBasePath("/icon-dark.png"), media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeVars = getThemeCssVariables() as React.CSSProperties;

  return (
    <html lang="en" style={themeVars}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
