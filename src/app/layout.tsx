import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorkerRegister } from './ServiceWorkerRegister';
export const metadata: Metadata = {
    title: "BlueRoom · Salón ITIC",
    description: "Agenda, avisos, recursos y chat del salón 4° ITIC.",
    manifest: "/manifest.json",
    icons: {
        icon: [
            { url: "/icon.svg", type: "image/svg+xml" },
            { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        ],
        apple: "/icons/apple-touch-icon.png",
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: "black-translucent",
        title: "BlueRoom",
    },
};

export const viewport: Viewport = {
    themeColor: "#0b1832",
    width: "device-width",
    initialScale: 1,
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es">
        <body>{children}
        <ServiceWorkerRegister />
        </body>
        </html>
    );
}