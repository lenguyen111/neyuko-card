import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { config } from '../lib/config';
import '../public/assets/icons.css';
import './layout4.css';
import './desktop.css';
import './globals.css';
export const metadata: Metadata = { title: `@ ${config.NAME_OVERRIDE}`, description: 'Personal Profile Card', icons: '/assets/icon.svg?v=n1', openGraph: { title: `@ ${config.NAME_OVERRIDE}`, description: 'Personal Profile Card', type: 'website' } };
export const viewport: Viewport = { themeColor: '#080a09' };
export default function RootLayout({ children }: {
    children: ReactNode;
}) { return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=Nunito+Sans:wght@400;500&display=swap" rel="stylesheet"/></head><body className="desktop-page">{children}</body></html>; }
