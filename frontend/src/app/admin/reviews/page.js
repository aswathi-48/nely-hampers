'use client';
import { useEffect, useState } from 'react';
import styles from '../dashboard/dashboard.module.css';
import { API_URL } from '@/utils/api';

const API = `${API_URL}/api/reviews`;

const authHeaders = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo?.token}` };
};

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`${API}/admin`, { headers: authHeaders() });
      const data = await res.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const toggleApproval = async (r) => {
    await fetch(`${API}/${r._id}/${r.isApproved ? 'hide' : 'approve'}`, { method: 'PUT', headers: authHeaders() });
    fetchReviews();
  };

  const remove = async (r) => {
    if (!window.confirm(`Delete the review by ${r.customerName}? This cannot be undone.`)) return;
    await fetch(`${API}/${r._id}`, { method: 'DELETE', headers: authHeaders() });
    fetchReviews();
  };

  if (loading) return <div>Loading reviews...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', color: 'var(--color-olive)' }}>Manage Reviews</h1>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Rating</th>
              <th>Review</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r._id}>
                <td>{r.customerName}</td>
                <td>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</td>
                <td style={{ whiteSpace: 'normal', minWidth: '260px' }}>{r.review}</td>
                <td>
                  <span className={`${styles.badge} ${r.isApproved ? styles.statusConfirmed : styles.statusContacted}`}>
                    {r.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </td>
                <td><div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-outline" style={{ padding: '0.25rem 0.8rem', fontSize: '0.85rem' }} onClick={() => toggleApproval(r)}>
                    {r.isApproved ? 'Hide' : 'Approve'}
                  </button>
                  <button className="btn btn-outline" style={{ padding: '0.25rem 0.8rem', fontSize: '0.85rem', color: '#c62828', borderColor: '#c62828' }} onClick={() => remove(r)}>
                    Delete
                  </button>
                </div></td>
              </tr>
            ))}
            {reviews.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center' }}>No reviews found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
