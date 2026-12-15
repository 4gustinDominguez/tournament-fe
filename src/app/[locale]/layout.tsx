import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Archivo } from 'next/font/google';
import { AuthProvider } from '@/sections/tournaments/auth-context';
import { TournamentProvider } from '@/sections/tournaments/tournament-provider';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { Toaster } from '@/components/ui/toaster';
import PwaOfflineBanner from '@/components/PwaOfflineBanner';
import PwaRegister from '@/components/PwaRegister';

import '@/styles/globals.css';

export const metadata: Metadata = {
  applicationName: 'GTM Árbitros',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'GTM Árbitros',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#11603A',
};

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-archivo',
  display: 'swap',
});

export default async function RootLayout(
  props: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;

  const {
    locale
  } = params;

  const {
    children
  } = props;

  const messages = await getMessages();

  return (
    <html lang={locale} className={`${barlowCondensed.variable} ${archivo.variable}`}>
      <body className="antialiased font-sans">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AuthProvider>
            <TournamentProvider>
              {children}
            </TournamentProvider>
          </AuthProvider>
          <Toaster />
          <PwaRegister />
          <PwaOfflineBanner />
        </NextIntlClientProvider>
      </body>
    </html>
  );
};
