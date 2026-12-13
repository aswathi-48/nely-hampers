'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Footer.module.css';

const icon = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

export default function Footer() {
  const pathname = usePathname();
  if (pathname && pathname.startsWith('/admin')) return null; // hide on admin routes

  return (
    <footer className={styles.footer}>
      <div className={styles.cta}>
        <div>
          <h3>Ready to make someone&apos;s day?</h3>
          <p>Pick a ready-made hamper or build one around their taste and your budget.</p>
        </div>
        <Link href="/category" className="btn btn-gold">Explore hampers</Link>
      </div>

      <div className={styles.grid}>
        <div className={styles.about}>
          <div className={styles.brand}>Nely <em>Hampers</em></div>
          <p>Thoughtfully curated gift hampers for weddings, birthdays, anniversaries and every moment worth celebrating.</p>
          <div className={styles.socials}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg {...icon}><rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
            </a>
            <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <svg {...icon}><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z" /></svg>
            </a>
            <a href="tel:+919876543210" aria-label="Call us">
              <svg {...icon}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
            </a>
          </div>
        </div>

        <div>
          <h4>Shop</h4>
          <ul>
            <li><Link href="/category">All hampers</Link></li>
            <li><Link href="/category/wedding">Wedding</Link></li>
            <li><Link href="/category/birthday">Birthday</Link></li>
            <li><Link href="/customize">Build your own</Link></li>
          </ul>
        </div>

        <div>
          <h4>Company</h4>
          <ul>
            <li><Link href="/about">Our story</Link></li>
            <li><Link href="/contact">Contact us</Link></li>
            <li><Link href="/account">My account</Link></li>
          </ul>
        </div>

        <div>
          <h4>Visit &amp; talk</h4>
          <ul className={styles.contactList}>
            <li>123 Luxury Lane, Elite District<br />Mumbai, Maharashtra 400001</li>
            <li><a href="tel:+919876543210">+91 98765 43210</a></li>
            <li>Mon–Sat · 9:00 AM – 7:00 PM</li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <span>&copy; {new Date().getFullYear()} Nely Hampers. All rights reserved.</span>
        <span>Wrapped with care.</span>
      </div>
    </footer>
  );
}
