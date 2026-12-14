'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './order.module.css';
import { API_URL, imageSrc } from '@/utils/api';

const API = `${API_URL}/api`;

function OrderForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get('productId');
  const type = searchParams.get('type'); // 'custom' or null
  const isCustom = type === 'custom';
  const orderType = isCustom ? 'Custom' : 'Ready-Made';

  const [user, setUser] = useState(null);
  const [product, setProduct] = useState(null); // ready-made
  const [quantity, setQuantity] = useState(1);
  const [custom, setCustom] = useState(null); // { occasion, budget, items, otherItemsNote }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(null);

  const [deliveryDate, setDeliveryDate] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [contactPreference, setContactPreference] = useState('WhatsApp');

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
    if (!userInfo || userInfo.role !== 'customer') {
      const redirectTarget = isCustom ? '/customize' : '/category';
      const shouldLogin = window.confirm('Please log in to place your order. Would you like to log in now?');
      router.push(shouldLogin ? `/login?redirect=${encodeURIComponent(redirectTarget)}` : '/');
      return;
    }
    setUser(userInfo);
    if (userInfo.phone) setCustomerPhone(userInfo.phone);

    const load = async () => {
      try {
        if (isCustom) {
          const saved = localStorage.getItem('customOrder');
          if (!saved) return router.push('/customize');
          setCustom(JSON.parse(saved));
        } else if (productId) {
          const res = await fetch(`${API}/products/${productId}`);
          if (!res.ok) return router.push('/category');
          setProduct(await res.json());
        } else {
          return router.push('/category');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [productId, isCustom, router]);

  const customItems = custom ? Object.values(custom.items || {}) : [];
  const total = isCustom
    ? customItems.reduce((s, p) => s + p.price, 0)
    : (product?.price || 0) * quantity;

  const submitOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const body = {
      orderType,
      deliveryDate,
      recipientName,
      customerPhone,
      deliveryAddress,
      giftMessage,
      specialInstructions,
      contactPreference,
      items: isCustom
        ? customItems.map((p) => ({ product: p._id, quantity: 1 }))
        : [{ product: product._id, quantity }],
    };
    if (isCustom) {
      body.occasion = custom.occasion;
      body.budget = custom.budget;
      body.otherItemsNote = custom.otherItemsNote;
    }

    // Open the WhatsApp tab during the click itself; browsers may block it after the request
    const chatTab = window.open('', '_blank');

    try {
      const res = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to place order');

      if (isCustom) localStorage.removeItem('customOrder');
      setPlaced(data);
      if (chatTab && data.whatsappUrl && !data.whatsappSent) {
        chatTab.opener = null;
        chatTab.location.href = data.whatsappUrl;
      } else {
        chatTab?.close();
      }
    } catch (err) {
      chatTab?.close();
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container section text-center">Loading checkout...</div>;

  if (placed) {
    return (
      <div className="container section text-center">
        <div className={styles.successCard}>
          <div className={styles.tick}>✓</div>
          <h1>Order Placed!</h1>
          <p>Your order number is <strong>{placed.orderNumber}</strong>. We&apos;ll confirm it with you shortly.</p>
          {placed.whatsappSent ? (
            <p className={styles.hint}>Your order details have reached us on WhatsApp. You don&apos;t need to send anything.</p>
          ) : (
            <>
              <p className={styles.hint}>A WhatsApp message with your order details has been prepared. If it didn&apos;t open, tap the button below and press send so we receive it instantly.</p>
              <a href={placed.whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ margin: '1rem 0.5rem 0' }}>Send Order on WhatsApp</a>
            </>
          )}
          <Link href="/account" className="btn btn-outline" style={{ margin: '1rem 0.5rem 0' }}>View My Orders</Link>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <header className="page-hero">
        <span className="eyebrow">Checkout</span>
        <h1>Complete your <em>order</em></h1>
        <p className="lead">Tell us where and when to deliver, and we&apos;ll confirm on WhatsApp.</p>
      </header>
      <div className="container section" style={{ paddingTop: '2.5rem' }}>
      <div className={styles.orderLayout}>
        <div className={styles.summarySection}>
          <h3>Order Summary</h3>
          {isCustom && custom ? (
            <div>
              <p><strong>Type:</strong> Custom Hamper</p>
              <p><strong>Occasion:</strong> {custom.occasion}</p>
              <p><strong>Budget:</strong> ₹{custom.budget}</p>
              <ul className={styles.itemList}>
                {Object.entries(custom.items || {}).map(([t, item]) => (
                  <li key={t}><span>{t}: {item.name}</span><span>₹{item.price}</span></li>
                ))}
              </ul>
              {custom.otherItemsNote && <p><strong>Other items requested:</strong> {custom.otherItemsNote}</p>}
              <hr style={{ margin: '1rem 0' }} />
              <p><strong>Items total:</strong> ₹{total}</p>
              {total > custom.budget && <p style={{ color: '#d32f2f', fontSize: '0.9rem' }}>Above your ₹{custom.budget} budget — we&apos;ll confirm with you.</p>}
              <Link href="/customize?edit=1" className={styles.editLink}>Edit hamper</Link>
            </div>
          ) : (
            product && (
              <div>
                <p><strong>Type:</strong> Ready-Made Hamper</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  {product.images?.[0] && <img src={imageSrc(product.images[0])} alt={product.name} width="100" style={{ borderRadius: '10px' }} />}
                  <div>
                    <h4>{product.name}</h4>
                    <p>₹{product.price}</p>
                  </div>
                </div>
                <div className={styles.qtyRow}>
                  <span>Quantity</span>
                  <div className={styles.qty}>
                    <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
                    <span>{quantity}</span>
                    <button type="button" onClick={() => setQuantity((q) => Math.min(50, q + 1))}>+</button>
                  </div>
                </div>
                <hr style={{ margin: '1rem 0' }} />
                <p><strong>Total:</strong> ₹{total}</p>
              </div>
            )
          )}
        </div>

        <div className={styles.formSection}>
          <form onSubmit={submitOrder} className={styles.orderForm}>
            {user && <p className={styles.hint}>Ordering as <strong>{user.name}</strong></p>}
            {error && <div className={styles.errorMsg}>{error}</div>}

            <div className={styles.formGroup}>
              <label>Recipient Name</label>
              <input type="text" required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
            </div>
            <div className={styles.formGroup}>
              <label>Delivery Address</label>
              <textarea required value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)}></textarea>
            </div>
            <div className={styles.formGroup}>
              <label>Your Phone Number</label>
              <input type="tel" required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Enter your contact number" />
            </div>
            <div className={styles.formGroup}>
              <label>Preferred Delivery Date</label>
              <input type="date" required min={today} value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
            </div>
            <div className={styles.formGroup}>
              <label>Gift Message (Optional)</label>
              <textarea value={giftMessage} onChange={(e) => setGiftMessage(e.target.value)} placeholder="Write a special message..."></textarea>
            </div>
            <div className={styles.formGroup}>
              <label>Preferred Contact Method</label>
              <select value={contactPreference} onChange={(e) => setContactPreference(e.target.value)} className={styles.select}>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Phone Call">Phone Call</option>
                <option value="Email">Email</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>{isCustom ? 'Customization Details' : 'Special Instructions (Optional)'}</label>
              <textarea
                rows="3"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder={isCustom ? 'Colours, ribbons, packaging, or any other product you want included...' : ''}
              ></textarea>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
              {submitting ? 'Placing order...' : 'Place Order'}
            </button>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="container section text-center">Loading checkout...</div>}>
      <OrderForm />
    </Suspense>
  );
}
