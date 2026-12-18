import type { Metadata, Viewport } from 'next';
import { Poiret_One, Great_Vibes, Cormorant_Garamond, Montserrat } from 'next/font/google';
import './globals.css';

const deco = Poiret_One({ weight: '400', subsets: ['latin', 'cyrillic'], variable: '--font-deco', display: 'swap' });
const script = Great_Vibes({ weight: '400', subsets: ['latin', 'cyrillic'], variable: '--font-script', display: 'swap' });
const serif = Cormorant_Garamond({
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  subsets: ['latin', 'cyrillic'],
  variable: '--font-serif',
  display: 'swap',
});
const sans = Montserrat({ weight: ['400', '500', '600'], subsets: ['latin', 'cyrillic'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'BODI Night 2027 · Урилга',
  description: 'Bodi Group-ийн шинэ жилийн үдэшлэгийн хаалттай урилга',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'BODI Night 2027 · Танд урилга ирлээ',
    description: 'Имэйлээрээ нэвтэрч урилгаа нээгээрэй.',
    images: ['/poster.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#04102E',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`${deco.variable} ${script.variable} ${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
