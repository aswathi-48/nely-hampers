'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../auth.module.css';

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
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
      </div>
    </div>
  );
}
