import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Questrial } from "next/font/google";
import { Providers } from "@/components/providers/providers";
import { ScriptBarra } from "@/components/shell/script-barra";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
// Títulos: geométrica como el logo (la M baja a media altura, C y O redondas)
const questrial = Questrial({
  variable: "--font-questrial",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: { default: "Il Mercato", template: "%s · Il Mercato" },
  description:
    "Demo de la plataforma unificada de Il Mercato, con datos ficticios.",
  robots: { index: false, follow: false },
  applicationName: "Il Mercato",
  // En el iPhone, instalada desde Safari, abre sin barra del navegador.
  appleWebApp: {
    capable: true,
    title: "Il Mercato",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // Llega hasta los bordes del celular; la barra de pestañas respeta el área segura.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f3f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0e11" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-MX"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${questrial.variable} h-full antialiased`}
    >
      <head>
        <ScriptBarra />
      </head>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
