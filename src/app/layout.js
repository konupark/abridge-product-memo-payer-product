import './globals.css';

export const metadata = {
  title: 'Abridge Claims Denial — Demo',
  description: 'Abridge AI-powered claims denial workflow demo for providers, coding/CDI teams, and payers.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100">
        {children}
      </body>
    </html>
  );
}
