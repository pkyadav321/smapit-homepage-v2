import type { Metadata } from "next";
import { withBasePath } from "@/config/assets";
import { CONTENT } from "@/config/content";
import { getThemeCssVariables, THEME } from "@/config/theme";
import "@/styles/globals.css";

const fontFaceCss = THEME.fontFiles
  .map(
    ([family, weight, file]) =>
      `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url("${withBasePath(`/assets/fonts/${file}`)}")}`
  )
  .join("");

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
