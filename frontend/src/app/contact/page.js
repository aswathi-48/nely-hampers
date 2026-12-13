'use client';
import { useState } from 'react';
import styles from './contact.module.css';
import { API_URL } from '@/utils/api';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          occasion: 'General Contact'
        })
      });
      if (res.ok) {
        setSuccess(true);
        setFormData({ customerName: '', email: '', phone: '', message: '' });
      } else {
        alert('Failed to send message. Please try again later.');
      }
    } catch (error) {
      console.error(error);
      alert('Error sending message');
    } finally {
      setLoading(false);
    }
  };

  const field = (key) => ({
    id: `contact-${key}`,
    value: formData[key],
    onChange: (e) => setFormData({ ...formData, [key]: e.target.value }),
  });

  const svg = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

  return (
    <div>
      <header className="page-hero">
        <span className="eyebrow">Contact us</span>
        <h1>Get in <em>touch</em></h1>
        <p className="lead">Questions about our bespoke hampers, pricing, or need help choosing the perfect gift? We&apos;d love to hear from you.</p>
      </header>

      <section className="section container">
        <div className={styles.layout}>
          <div className={styles.info}>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}><svg {...svg}><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg></div>
              <div><h3>Location</h3><p>123 Luxury Lane, Elite District<br />Mumbai, Maharashtra 400001</p></div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}><svg {...svg}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg></div>
              <div><h3>Contact info</h3><p>+91 98765 43210<br />hello@thehamper.com</p></div>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}><svg {...svg}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg></div>
              <div><h3>Working hours</h3><p>Monday – Saturday: 9:00 AM – 7:00 PM<br />Sunday: Closed</p></div>
            </div>
          </div>

          <div className={styles.formCard}>
            {success ? (
              <div className={styles.success}>
                <div className={styles.tick}>✓</div>
                <h3>Thank you!</h3>
                <p>Your message has been sent. We&apos;ll get back to you shortly.</p>
                <button type="button" className="btn btn-outline" onClick={() => setSuccess(false)}>Send another message</button>
              </div>
            ) : (
              <>
                <h2>Send a <em>message</em></h2>
                <p>Fill in the form and our curation team will reply as soon as possible.</p>
                <form onSubmit={handleSubmit} className={styles.form}>
                  <div className={styles.field}>
                    <label htmlFor="contact-customerName">Your name *</label>
                    <input type="text" required {...field('customerName')} />
                  </div>
                  <div className={styles.row}>
                    <div className={styles.field}>
                      <label htmlFor="contact-email">Email</label>
                      <input type="email" {...field('email')} />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="contact-phone">Phone *</label>
                      <input type="text" required {...field('phone')} />
                    </div>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="contact-message">Message</label>
                    <textarea rows="4" required {...field('message')} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                    {loading ? 'Sending…' : 'Send message'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
