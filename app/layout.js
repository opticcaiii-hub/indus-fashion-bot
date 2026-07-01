import "./globals.css";

export const metadata = {
  title: "Indus Fashion — WhatsApp Assistant Demo",
  description: "24/7 WhatsApp AI assistant demo for Indus Fashion",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
