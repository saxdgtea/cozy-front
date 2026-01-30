import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { UIProvider } from '@/contexts/UIContext';
import { ToastProvider } from '@/components/ui/toast';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CozyCommerce - Your One-Stop Online Shop',
  description: 'Shop quality products at affordable prices. Electronics, clothing, home & living, and more.',
  keywords: 'ecommerce, online shopping, Kenya, M-Pesa',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <UIProvider>
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <WishlistProvider>
                  <div className="flex min-h-screen flex-col bg-background-light dark:bg-background-dark">
                    <Header />
                    <main className="flex-1">{children}</main>
                    <Footer />
                  </div>
                </WishlistProvider>
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </UIProvider>
      </body>
    </html>
  );
}
