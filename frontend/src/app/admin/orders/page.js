'use client';
import { useEffect, useState } from 'react';
import styles from '../dashboard/dashboard.module.css';
import { API_URL } from '@/utils/api';

const API = `${API_URL}/api`;
const STATUSES = ['New', 'Contacted', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];

// wa.me needs the country code; assume India (+91) for bare 10-digit numbers
const toWaNumber = (phone = '') => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

const authHeaders = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo?.token}` };
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API}/orders`, { headers: authHeaders() });
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    const res = await fetch(`${API}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      setSelected((s) => (s && s._id === orderId ? { ...s, status: newStatus } : s));
      fetchOrders();
    }
  };

  if (loading) return <div>Loading orders...</div>;

  const visible = orders.filter((o) => filter === 'All' || o.orderType === filter);
  const count = (t) => orders.filter((o) => t === 'All' || o.orderType === t).length;
  const items = (o) => (o.orderType === 'Custom' ? o.customItems : o.products) || [];

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', color: 'var(--color-olive)' }}>Manage Orders</h1>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {['All', 'Ready-Made', 'Custom'].map((t) => (
          <button
            key={t}
            type="button"
            className={`btn ${filter === t ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '0.4rem 1.1rem' }}
            onClick={() => setFilter(t)}
          >
            {t === 'Custom' ? 'Custom Hampers' : t} ({count(t)})
          </button>
        ))}
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Type</th>
              <th>Customer</th>
              <th>Recipient</th>
              <th>Phone</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((order) => (
              <tr key={order._id}>
                <td>{order.orderNumber}</td>
                <td>{order.orderType}{order.orderType === 'Custom' && order.occasion ? ` · ${order.occasion}` : ''}</td>
                <td>{order.customer?.name || 'N/A'}</td>
                <td>{order.recipientName}</td>
                <td>{order.customerPhone || 'N/A'}</td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>₹{order.totalAmount}</td>
                <td>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    style={{ padding: '0.25rem', borderRadius: '6px', border: '1px solid #ddd' }}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td>
                  <button className="btn btn-outline" style={{ padding: '0.25rem 0.9rem', fontSize: '0.85rem' }} onClick={() => setSelected(order)}>View</button>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan="9" style={{ textAlign: 'center' }}>No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100, padding: '1rem' }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '0.25rem' }}>{selected.orderNumber}</h2>
            <p style={{ color: '#777', marginBottom: '1.25rem' }}>{selected.orderType} hamper · placed {new Date(selected.createdAt).toLocaleString()}</p>

            <h4>Customer</h4>
            <p>{selected.customer?.name || 'N/A'}{selected.customer?.email ? ` · ${selected.customer.email}` : ''}<br />
              Phone: {selected.customerPhone} · Prefers: {selected.contactPreference || 'WhatsApp'}</p>

            <h4 style={{ marginTop: '1rem' }}>Delivery</h4>
            <p>{selected.recipientName}<br />{selected.deliveryAddress}<br />On {new Date(selected.deliveryDate).toLocaleDateString()}</p>

            {selected.orderType === 'Custom' && (
              <>
                <h4 style={{ marginTop: '1rem' }}>Custom brief</h4>
                <p>Occasion: {selected.occasion || '—'} · Budget: {selected.budget ? `₹${selected.budget}` : '—'}</p>
              </>
            )}

            <h4 style={{ marginTop: '1rem' }}>Items</h4>
            <ul style={{ listStyle: 'none' }}>
              {items(selected).map((i, idx) => (
                <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', borderBottom: '1px dashed #eee' }}>
                  <span>{i.itemType ? `${i.itemType}: ` : ''}{i.name} × {i.quantity}</span>
                  <span>₹{i.price * i.quantity}</span>
                </li>
              ))}
              {items(selected).length === 0 && <li>No catalogue items selected.</li>}
            </ul>
            {selected.otherItemsNote && <p style={{ marginTop: '0.5rem' }}><strong>Other items requested:</strong> {selected.otherItemsNote}</p>}
            <p style={{ marginTop: '0.75rem', fontWeight: 700 }}>Total: ₹{selected.totalAmount}</p>

            {selected.giftMessage && <p style={{ marginTop: '0.75rem' }}><strong>Gift message:</strong> {selected.giftMessage}</p>}
            {selected.specialInstructions && <p style={{ marginTop: '0.5rem' }}><strong>Notes:</strong> {selected.specialInstructions}</p>}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
              <select value={selected.status} onChange={(e) => handleStatusChange(selected._id, e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #ddd' }}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <a
                className="btn btn-outline"
                target="_blank"
                rel="noreferrer"
                href={`https://wa.me/${toWaNumber(selected.customerPhone)}?text=${encodeURIComponent(`Hi, regarding your Nely Hampers order ${selected.orderNumber}`)}`}
              >
                WhatsApp Customer
              </a>
              <button className="btn btn-primary" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
