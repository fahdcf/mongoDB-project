import '../globals.css';
import { Inter } from 'next/font/google';

export const metadata = {
  title: 'MongoDB Benchmarking Platform',
  description: 'Compare sharded vs non-sharded MongoDB performance with enterprise dashboards.'
};

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
  const dev = process.env.NODE_ENV === 'development';
  const bodyProps = dev ? { 'cz-shortcut-listen': '' } : {};

  return (
    <html lang="en">
      {/* Make body a flex container so sidebar and main sit side-by-side */}
      <body {...bodyProps} className={inter.className + ' bg-gray-50 text-gray-900 min-h-screen flex'}>
        {children}
      </body>
    </html>
  );
}
