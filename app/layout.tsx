import type { Metadata, Viewport } from 'next'
import { DM_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import MarketNavigation from '@/components/MarketNavigation'
import { ThemeProvider } from '@/components/ThemeProvider'
import ServiceWorkerRegistrar from '@/components/ServiceWorkerRegistrar'

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'MarketVault — Lista de la Compra',
  description: 'Lista de la compra inteligente, rápida y local-first para el supermercado.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'MarketVault',
  },
  other: {
    google: 'notranslate',
  },
}

export const viewport: Viewport = {
  themeColor: '#161513',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  userScalable: true,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      translate="no"
      className={`${dmSans.variable} ${jetbrainsMono.variable} notranslate`}
    >
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="notranslate">
        <ThemeProvider defaultTheme="dark">
          <ServiceWorkerRegistrar />
          <div
            style={{
              minHeight: '100dvh',
              background: 'var(--bg-base, #161513)',
              color: 'var(--text-primary, #efe9de)',
              paddingBottom: '5rem',
            }}
          >
            <main id="market-main-content">{children}</main>
            <MarketNavigation />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
