import type { Metadata, Viewport } from 'next';
import '@fontsource/exo-2/latin-300.css';
import '@fontsource/exo-2/latin-400.css';
import '@fontsource/exo-2/latin-500.css';
import '@fontsource/exo-2/latin-600.css';
import '@fontsource/exo-2/latin-700.css';
import '@fontsource/vazirmatn/arabic-300.css';
import '@fontsource/vazirmatn/arabic-400.css';
import '@fontsource/vazirmatn/arabic-500.css';
import '@fontsource/vazirmatn/arabic-600.css';
import '@fontsource/vazirmatn/arabic-700.css';
import '@fontsource/vazirmatn/latin-300.css';
import '@fontsource/vazirmatn/latin-400.css';
import '@fontsource/vazirmatn/latin-500.css';
import '@fontsource/vazirmatn/latin-600.css';
import '@fontsource/vazirmatn/latin-700.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { SITE_CONFIG } from '@/lib/config/site';
import { getCustomPersianFontCss } from '@/lib/fonts/persian-fonts';
import { AppProvider } from '@/components/providers/app-provider';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: SITE_CONFIG.metadata.title,
  description: SITE_CONFIG.metadata.description,
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: SITE_CONFIG.metadata.title,
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'color-scheme': 'only light',
    'supported-color-schemes': 'only light',
    'darkreader-lock': 'true',
  },
  openGraph: {
    title: SITE_CONFIG.metadata.title,
    description: SITE_CONFIG.metadata.description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_CONFIG.metadata.title,
    description: SITE_CONFIG.metadata.description,
  },
};

export default function RootLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const customPersianFontCss = getCustomPersianFontCss();
  const themeInitScript = `(function(){try{var t=window.localStorage.getItem(${JSON.stringify(SITE_CONFIG.storageKeys.theme)});var m=t==='dark'||t==='light'?t:${JSON.stringify(SITE_CONFIG.defaultTheme)};var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(m);}catch(e){}})();`;

  return (
    <html
      lang={SITE_CONFIG.defaultLocale}
      dir="ltr"
      suppressHydrationWarning
    >
      <head suppressHydrationWarning>
        <script
          id="rasman-theme-init"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
        {customPersianFontCss ? (
          <style id="rasman-custom-persian-font">{customPersianFontCss}</style>
        ) : null}
      </head>
      <body suppressHydrationWarning>
        <AppProvider>{children}</AppProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
