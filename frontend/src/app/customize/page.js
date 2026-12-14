'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './customize.module.css';
import { API_URL, imageSrc } from '@/utils/api';

const API = `${API_URL}/api`;
const TABS = ['Box', 'Chocolate', 'Dress', 'Flower', 'Perfume', 'Teddy', 'Skincare', 'Accessories', 'Other'];

export default function CustomizeHamper() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('Box');
  const [selectedItems, setSelectedItems] = useState({}); // { productType: product }
  const [occasion, setOccasion] = useState('');
  const [budget, setBudget] = useState('');
  const [otherItemsNote, setOtherItemsNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
    if (!userInfo || userInfo.role !== 'customer') {
      const shouldLogin = window.confirm('Please log in as a customer to customize a hamper. Would you like to log in now?');
      router.push(shouldLogin ? '/login?redirect=/customize' : '/');
      return;
    }

    // "Edit hamper" from checkout: restore the previous selections and return to step 2
    if (new URLSearchParams(window.location.search).get('edit') === '1') {
      try {
        const saved = JSON.parse(localStorage.getItem('customOrder') || 'null');
        if (saved) {
          setOccasion(saved.occasion || '');
          setBudget(saved.budget ? String(saved.budget) : '');
          setSelectedItems(saved.items || {});
          setOtherItemsNote(saved.otherItemsNote || '');
          setStep(2);
        }
      } catch {}
    }

    const load = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch(`${API}/categories`),
          fetch(`${API}/products?isCustomizable=true`),
        ]);
        const cats = await catRes.json();
        const prods = await prodRes.json();
        setCategories(Array.isArray(cats) ? cats.filter((c) => c.isActive) : []);
        setProducts(Array.isArray(prods) ? prods.filter((p) => p.isAvailable) : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [router]);

  const total = Object.values(selectedItems).reduce((sum, p) => sum + p.price, 0);
  const budgetNum = Number(budget) || 0;
  const overBudget = budgetNum > 0 && total > budgetNum;

  const goToItems = () => {
    if (!occasion) return setError('Please choose an occasion or category.');
    if (!budgetNum || budgetNum <= 0) return setError('Please enter your budget.');
    setError('');
    setStep(2);
  };

  const handleSelect = (product) =>
    setSelectedItems((prev) => ({ ...prev, [product.productType]: product }));

  const handleRemove = (type) =>
    setSelectedItems((prev) => {
      const next = { ...prev };
      delete next[type];
      return next;
    });

  const handleProceed = () => {
    if (Object.keys(selectedItems).length === 0 && !otherItemsNote.trim()) {
      return setError('Select at least one item, or describe what you would like in the notes.');
    }
    localStorage.setItem('customOrder', JSON.stringify({ occasion, budget: budgetNum, items: selectedItems, otherItemsNote }));
    router.push('/order?type=custom');
  };

  if (loading) return <div className="container section text-center">Loading builder...</div>;

  const currentProducts = products.filter((p) => p.productType === activeTab);
  const stepLabels = ['Occasion & Budget', 'Choose Items', 'Review & Order'];

  return (
    <div>
      <header className="page-hero">
        <span className="eyebrow">Made by you</span>
        <h1>Create your custom <em>hamper</em></h1>
        <p className="lead">Set an occasion and budget, then choose every item yourself.</p>
      </header>
      <div className="container section" style={{ paddingTop: '2.5rem' }}>

      <div className={styles.stepper}>
        {stepLabels.map((label, i) => (
          <div key={label} className={`${styles.stepItem} ${step === i + 1 ? styles.stepActive : ''} ${step > i + 1 ? styles.stepDone : ''}`}>
            <span className={styles.stepNum}>{i + 1}</span> {label}
          </div>
        ))}
      </div>

      {error && <div className={styles.errorBox}>{error}</div>}

      {step === 1 && (
        <div className={styles.briefCard}>
          <h3>Tell us about your hamper</h3>
          <label className={styles.fieldLabel}>Occasion / Category</label>
          <div className={styles.chips}>
            {[...categories.map((c) => c.name), 'Other'].map((name) => (
              <button
                key={name}
                type="button"
                className={`${styles.tabBtn} ${occasion === name ? styles.activeTab : ''}`}
                onClick={() => setOccasion(name)}
              >
                {name}
              </button>
            ))}
          </div>

          <label className={styles.fieldLabel}>Your Budget (₹)</label>
          <input
            type="number"
            min="1"
            placeholder="e.g. 2000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={styles.budgetInput}
          />
          <button type="button" onClick={goToItems} className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }}>
            Continue to Items
          </button>
        </div>
      )}

      {step === 2 && (
        <div className={styles.builderLayout}>
          <div className={styles.selectionArea}>
            <div className={styles.tabs}>
              {TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`${styles.tabBtn} ${activeTab === tab ? styles.activeTab : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}{selectedItems[tab] ? ' ✓' : ''}
                </button>
              ))}
            </div>

            <div className={styles.productGrid}>
              <div className={styles.productCard} onClick={() => handleRemove(activeTab)}>
                <div className={styles.nonePlaceholder}>Don&apos;t want this item</div>
              </div>

              {currentProducts.map((product) => {
                const selected = selectedItems[activeTab]?._id === product._id;
                return (
                  <div
                    key={product._id}
                    className={`${styles.productCard} ${selected ? styles.selectedCard : ''}`}
                    onClick={() => handleSelect(product)}
                  >
                    <div
                      style={{
                        height: '150px',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundColor: '#eee',
                        backgroundImage: product.images?.[0] ? `url(${imageSrc(product.images[0])})` : 'none',
                        borderRadius: '10px',
                      }}
                    ></div>
                    <h4>{product.name}</h4>
                    <p className={styles.price}>₹{product.price}</p>
                    <button type="button" className={`btn ${selected ? 'btn-primary' : 'btn-outline'}`} style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem' }}>
                      {selected ? 'Selected' : 'Add'}
                    </button>
                  </div>
                );
              })}
            </div>
            {currentProducts.length === 0 && <p style={{ marginTop: '1rem', color: '#777' }}>No {activeTab.toLowerCase()} items available right now. You can mention what you want in the notes.</p>}

            <div className={styles.notesBox}>
              <label className={styles.fieldLabel}>Can&apos;t find something? Tell us what else you&apos;d like</label>
              <textarea
                rows="3"
                value={otherItemsNote}
                onChange={(e) => setOtherItemsNote(e.target.value)}
                placeholder="e.g. add a handwritten card, a specific brand of chocolate, a scented candle..."
                className={styles.notesInput}
              />
            </div>
          </div>

          <div className={styles.summaryArea}>
            <h3>Your Hamper Summary</h3>
            <p className={styles.meta}><strong>Occasion:</strong> {occasion}</p>
            <div className={styles.summaryList}>
              {Object.keys(selectedItems).length === 0 && <p>No items selected yet.</p>}
              {Object.entries(selectedItems).map(([type, item]) => (
                <div key={type} className={styles.summaryItem}>
                  <span><strong>{type}:</strong> {item.name}</span>
                  <span>₹{item.price}</span>
                </div>
              ))}
            </div>
            <hr style={{ margin: '1rem 0' }} />
            <div className={styles.summaryItem}><span>Budget</span><span>₹{budgetNum}</span></div>
            <div className={styles.totalRow}><span>Items total</span><span>₹{total}</span></div>
            {overBudget && <p className={styles.overBudget}>This is ₹{total - budgetNum} over your budget.</p>}
            {!overBudget && budgetNum > 0 && <p className={styles.meta}>₹{budgetNum - total} left in your budget.</p>}

            <button type="button" onClick={handleProceed} className="btn btn-primary" style={{ width: '100%', marginTop: '1.25rem' }}>
              Proceed to Checkout
            </button>
            <button type="button" onClick={() => setStep(1)} className="btn btn-outline" style={{ width: '100%', marginTop: '0.75rem' }}>
              Back
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
