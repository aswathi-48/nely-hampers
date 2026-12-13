'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './account.module.css';
import { API_URL } from '@/utils/api';

const pillClass = (status) => {
  const key = String(status || '').replace(/\s/g, '');
  return `${styles.pill} ${styles['pill' + key] || ''}`;
};

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('userInfo') || 'null');
    if (!stored) {
      router.replace('/login?redirect=/account');
      return;
    }
    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${stored.token}` },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Could not load your account');
        setProfile(data);
      })
      .catch((err) => setError(err.message));
    fetch(`${API_URL}/api/orders/my`, {
      headers: { Authorization: `Bearer ${stored.token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [router]);

  return (
    <div>
      <header className="page-hero">
        <span className="eyebrow">Your space</span>
        <h1>My <em>account</em></h1>
      </header>

      <div className={`container section ${styles.wrap}`}>
        {error && <div className={styles.error}>{error}</div>}
        {!profile && !error && <div className={styles.state}>Loading…</div>}

        {profile && (
          <>
            <div className={styles.profile}>
              <div className={styles.avatar}>{(profile.name || '?').charAt(0).toUpperCase()}</div>
              <div>
                <h1>{profile.name}</h1>
                <div className={styles.details}>
                  <span>{profile.email}</span>
                  <span>{profile.phone || 'No phone added'}</span>
                </div>
              </div>
            </div>

            <div className={styles.head}>
              <h2>My orders</h2>
              <span className={styles.count}>{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
            </div>

            {orders.length === 0 ? (
              <div className={styles.empty}>
                <p>You haven&apos;t placed any orders yet.</p>
                <Link href="/category" className="btn btn-primary">Explore hampers</Link>
              </div>
            ) : (
              <div className={styles.orders}>
                {orders.map((o) => (
                  <div key={o._id} className={styles.order}>
                    <div className={styles.orderNo}>{o.orderNumber}</div>
                    <div className={styles.meta}>
                      {o.orderType} · {new Date(o.createdAt).toLocaleDateString()}
                    </div>
                    <div className={styles.right}>
                      <span className={styles.amount}>₹{Number(o.totalAmount).toLocaleString('en-IN')}</span>
                      <span className={pillClass(o.status)}>{o.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
