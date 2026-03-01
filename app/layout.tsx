import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Viveza Pricing Intelligence',
  description: 'Plataforma de inteligência de preço para materiais de construção'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
