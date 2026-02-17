import './global.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Todo App',
  description: 'Manage your tasks efficiently',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}