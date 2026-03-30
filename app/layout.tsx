import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { SideNav } from '@/components/navigation/SideNav';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AscendOS',
  description: 'Your personal performance and sales tracking system',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0a0a0a',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#0a0a0a] text-white antialiased`}>
        {/* Max width container keeps it phone-width on desktop too */}
        <div className="mx-auto min-h-screen max-w-[430px] relative">
          <SideNav />
          {children}
        </div>
      </body>
    </html>
  );
}
