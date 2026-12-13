import { Inter, Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const inter = Inter({ subsets: ["latin"], variable: '--font-primary' });
const playfair = Playfair_Display({ subsets: ["latin"], variable: '--font-display', display: 'swap' });
const outfit = Outfit({ subsets: ["latin"], variable: '--font-secondary' });

export const metadata = {
  title: "Nely Hampers",
  description: "Thoughtfully curated luxury gift hampers and bespoke custom hampers",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${outfit.variable} ${playfair.variable}`}>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
