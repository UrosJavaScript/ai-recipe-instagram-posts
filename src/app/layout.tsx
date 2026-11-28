import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-fraunces',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'Dida Boža — AI Content Studio',
  description:
    'Dida Boža — AI Content Studio: ponovljivi 5-fazni sustav za analizu brenda, planiranje sadržaja i izradu tri gotove Instagram objave.',
  openGraph: {
    title: 'Dida Boža — AI Content Studio',
    description:
      'Ponovljivi 5-fazni sustav za analizu Instagram brenda, planiranje sadržaja i izradu tri gotove objave.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hr"
      className={`${fraunces.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="bg-[#FAF8F4] text-stone-900 antialiased selection:bg-amber-100 selection:text-stone-950">
        {children}
      </body>
    </html>
  );
}
