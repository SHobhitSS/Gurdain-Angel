import './globals.css';

export const metadata = {
  title: 'Child Safety Platform',
  description: 'A comprehensive platform for child safety and reunification',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

