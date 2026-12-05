import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';

import './globals.css';
import { IosBlock } from '@/components/shared/IosBlock';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { PinProvider } from '@/components/providers/PinProvider';
import { ToastProvider } from '@/components/ui/toast';
import { AppLock } from '@/components/shared/AppLock';
import NotificationGate from '@/components/providers/NotificationGate';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: { default: 'QuickPay BD', template: '%s · QuickPay BD' },
  description: 'Digital Wallet Management Dashboard',
  robots: 'noindex, nofollow',
  applicationName: 'QuickPay BD',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'QuickPay BD',
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-title': 'QuickPay  BD',
  },
};

export const viewport: Viewport = {
  themeColor: '#00695C',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <NotificationGate>
        <ThemeProvider>
          <ToastProvider>
            <PinProvider>
              <IosBlock>
                <AppLock>
                  {children}
                </AppLock>
              </IosBlock>
            </PinProvider>
          </ToastProvider>
        </ThemeProvider>
        </NotificationGate>
      </body>
    </html>
  );
}