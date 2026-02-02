import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Congreso BMA 2026 | La App Oficial',
  description: 'Conecta, aprende y potencia tu red profesional en el XX Congreso Nacional de Abogados BMA 2026',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'BMA 2026',
  },
  openGraph: {
    title: 'XX Congreso Nacional de Abogados BMA 2026',
    description: 'El epicentro del liderazgo jurídico en México - 19 al 21 de Febrero, Monterrey',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#1e3a5f',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        {/* Preconnect para Google Fonts (carga en cliente) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png" />
      </head>
      <body className="font-sans bg-bma-light text-gray-900 antialiased">
        {/* Indicador de modo offline */}
        <div id="offline-indicator" className="offline-indicator">
          📴 Estás sin conexión - Los datos guardados siguen disponibles
        </div>

        {/* Contenido principal */}
        <main className="min-h-screen">
          {children}
        </main>

        {/* Script para detectar offline/online */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('online', () => {
                document.getElementById('offline-indicator').classList.remove('visible');
              });
              window.addEventListener('offline', () => {
                document.getElementById('offline-indicator').classList.add('visible');
              });
            `,
          }}
        />
      </body>
    </html>
  );
}
