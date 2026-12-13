'use client';
import { useEffect, useState } from 'react';
import styles from '../dashboard/dashboard.module.css';
import { API_URL } from '@/utils/api';

const API = `${API_URL}/api/enquiries`;
const STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];

const authHeaders = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo?.token}` };
};

// wa.me needs the country code; assume India (+91) for bare 10-digit numbers
const toWaNumber = (phone = '') => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch(API, { headers: authHeaders() });
      const data = await res.json();
      setEnquiries(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (id, status) => {
    const res = await fetch(`${API}/${id}/status`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status }) });
    if (res.ok) fetchData();
  };

  if (loading) return <div>Loading enquiries...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', color: 'var(--color-olive)' }}>Manage Enquiries</h1>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>Occasion</th>
              <th>Budget</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((enq) => (
              <tr key={enq._id}>
                <td>{enq.customerName}</td>
                <td>
                  {enq.phone}
                  {enq.email ? <><br /><span style={{ color: '#777', fontSize: '0.85rem' }}>{enq.email}</span></> : null}
                  <br />
                  <a href={`https://wa.me/${toWaNumber(enq.phone)}`} target="_blank" rel="noreferrer" style={{ color: 'var(--color-gold-dark)', fontSize: '0.85rem', fontWeight: 600 }}>WhatsApp</a>
                </td>
                <td>{enq.occasion || '—'}</td>
                <td>{enq.budget ? `₹${enq.budget}` : '—'}</td>
                <td style={{ whiteSpace: 'normal', minWidth: '220px' }}>{enq.message}</td>
                <td>{new Date(enq.createdAt).toLocaleDateString()}</td>
                <td>
                  <select
                    value={enq.status}
                    onChange={(e) => updateStatus(enq._id, e.target.value)}
                    style={{ padding: '0.25rem', borderRadius: '6px', border: '1px solid #ddd' }}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {enquiries.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center' }}>No enquiries found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
