import type { Metadata, Viewport } from 'next';
import './globals.css';

const siteUrl = 'https://bspatro.bparash.com.np';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'SAMVAT – Nepali Calendar, Bikram Sambat Date Converter & Festivals',
    template: '%s | SAMVAT Nepali Calendar',
  },
  description:
    'SAMVAT is a free Nepali calendar with today’s Bikram Sambat date, Nepal time, BS to AD and AD to BS conversion, festivals, public holiday references and useful date tools.',
  applicationName: 'SAMVAT',
  keywords: [
    'Nepali calendar', 'Bikram Sambat calendar', 'BS to AD converter',
    'AD to BS converter', 'Nepali date today', 'Nepal time',
    'Nepali festivals', 'Nepal public holidays', 'Nepali patro',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'SAMVAT',
    title: 'SAMVAT – Nepali Calendar & Bikram Sambat Date Converter',
    description:
      'Explore the Nepali calendar, convert Bikram Sambat and Gregorian dates, check Nepal time and browse holiday references.',
    locale: 'en_US',
    images: [{ url: '/icons/icon-512.png', width: 512, height: 512, alt: 'SAMVAT Nepali Calendar' }],
  },
  twitter: {
    card: 'summary',
    title: 'SAMVAT – Nepali Calendar',
    description: 'Bikram Sambat calendar, date converter, Nepal time and festival references.',
    images: ['/icons/icon-512.png'],
  },
  icons: {
    icon: [{ url: '/icons/icon.svg', type: 'image/svg+xml' }, { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'SAMVAT' },
  category: 'reference',
};

export const viewport: Viewport = {
  themeColor: '#f7f8fa',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'SAMVAT – Nepali Calendar',
    url: siteUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: ['en', 'ne'],
    description: 'A Nepali Bikram Sambat calendar, date converter, Nepal clock and festival reference.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Person', name: 'Parash Bhattarai', url: 'https://bparash.com.np' },
  };

  return (
    <html lang="en">
      <head>
        <meta name="color-scheme" content="light dark" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
