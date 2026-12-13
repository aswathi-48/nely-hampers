'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './Navbar.module.css';
import { requireCustomerLogin } from '../utils/auth';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    // Re-read the session on every route change so the navbar updates right after login/logout
    const storedUser = localStorage.getItem('userInfo');
    setUser(storedUser ? JSON.parse(storedUser) : null);
  }, [pathname]);

  const handleProtectedAction = (path) => {
    const isAllowed = requireCustomerLogin(router, path, {
      message: 'Please log in to continue with your order.',
      fallbackPath: '/',
    });

    return isAllowed;
  };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
    setMenuOpen(false);
    router.push('/login');
  };

  if (pathname && pathname.startsWith('/admin')) {
    return null; // Hide on admin routes
  }

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <Link href="/">
          <span className={styles.logoMark} aria-hidden="true">N</span>
          <span>Nely <em>Hampers</em></span>
        </Link>
      </div>
      <button
        type="button"
        className={`${styles.menuToggle} ${menuOpen ? styles.menuToggleOpen : ''}`}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="primary-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className={styles.bar} />
        <span className={styles.bar} />
        <span className={styles.bar} />
      </button>
      <div id="primary-menu" className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}>
      <div className={styles.navLinks}>
        {[
          ['/', 'Home'],
          ['/about', 'About Us'],
          ['/category', 'Hampers'],
          ['/contact', 'Contact Us'],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className={(href === '/' ? pathname === '/' : pathname?.startsWith(href)) ? styles.active : ''}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className={styles.authLinks}>
        {user ? (
          <>
            <span className={styles.userName}>Hello, {user.name}</span>
            <Link href="/account">My Account</Link>
            <button onClick={handleLogout} className={styles.logoutBtn}>Logout</button>
          </>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        )}
        <button
          type="button"
          className="btn btn-gold"
          onClick={() => handleProtectedAction('/category')}
        >
          Order Now
        </button>
      </div>
      </div>
    </nav>
  );
}
