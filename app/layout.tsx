import type { Metadata } from 'next'
//import Script from "next/script";
import ClientClarity from './ClientClarity'
import ConsentBanner from '../components/ConsentBanner'
import PortfolioChat from '../components/chat/PortfolioChat'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from './provider'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Yan Berdin - Développeur fullstack Next.js / TypeScript',
  description:
    "Développeur fullstack. J'ai conçu et mis en production Rouge Cardinal, une application Next.js / TypeScript / Supabase : RLS PostgreSQL, CI/CD, tests end-to-end.",
  metadataBase: new URL('https://www.yanberdin.com'),
  alternates: {
    canonical: 'https://www.yanberdin.com/',
  },
  referrer: 'origin-when-cross-origin',
  robots: 'index, follow',
  keywords: [
    'Next.js',
    'React',
    'JavaScript',
    'TypeScript',
    'Tailwind CSS',
    'Yan Berdin',
    'Portfolio',
  ],
  authors: [{ name: 'Yan Berdin', url: 'https://www.yanberdin.com' }],
  creator: 'Yan Berdin',
  publisher: 'Yan Berdin',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://www.yanberdin.com/',
    siteName: 'Yan Berdin',
    title: 'Yan Berdin - Développeur fullstack Next.js / TypeScript',
    description:
      "Développeur fullstack. J'ai conçu et mis en production Rouge Cardinal, une application Next.js / TypeScript / Supabase : RLS PostgreSQL, CI/CD, tests end-to-end.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Suppression de l'appel direct à useClarity (hook client)
  return (
    <html lang="fr" suppressHydrationWarning data-scroll-behavior="smooth">
      {/* Pour conserver votre statut de propriétaire confirmé, ne supprimez pas la balise Meta, même une fois la validation effectuée. */}
      <head>
        <meta
          name="google-site-verification"
          content="qElH7ZIqIo2a83PF-VyjSq-F_8M13Q6QaTbyu7bvgnU"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
      </head>

      <body className={inter.className}>
        {/* Clarity tracking côté client (auto-consent enabled) */}
        <ClientClarity />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          // themes={['dark, light, system']}
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <ConsentBanner />
          <PortfolioChat />
        </ThemeProvider>
      </body>
    </html>
  )
}
