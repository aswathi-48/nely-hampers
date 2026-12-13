'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../auth.module.css';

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
    fetch('http://localhost:5000/api/auth/me', {
      headers: { Authorization: `Bearer ${stored.token}` },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Could not load your account');
        setProfile(data);
      })
      .catch((err) => setError(err.message));
    fetch('http://localhost:5000/api/orders/my', {
      headers: { Authorization: `Bearer ${stored.token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [router]);

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <h1 className={styles.title}>My Account</h1>
        {error && <div className={styles.errorMsg}>{error}</div>}
        {!profile && !error && <p>Loading…</p>}
        {profile && (
          <>
            <p><strong>Name:</strong> {profile.name}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Phone:</strong> {profile.phone || '—'}</p>
          </>
        )}
        {profile && (
          <>
            <h3 style={{ marginTop: '2rem' }}>My Orders</h3>
            {orders.length === 0 && <p>You haven&apos;t placed any orders yet.</p>}
            {orders.map((o) => (
              <div key={o._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid #eee', fontSize: '0.95rem' }}>
                <strong>{o.orderNumber}</strong> · {o.orderType} · ₹{o.totalAmount}<br />
                <span style={{ color: '#777' }}>{new Date(o.createdAt).toLocaleDateString()} · {o.status}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
