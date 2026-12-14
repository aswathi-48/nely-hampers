'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { requireCustomerLogin } from '../utils/auth';
import { API_URL, imageSrc } from '@/utils/api';

const API = `${API_URL}/api`;

// Shown until (or if) the categories load from the API.
const FALLBACK_OCCASIONS = [
  { _id: 'w', name: 'Wedding', slug: 'wedding', description: 'Elegant gifts for the special couple.' },
  { _id: 'b', name: 'Birthday', slug: 'birthday', description: 'Celebrate another wonderful year.' },
  { _id: 'a', name: 'Anniversary', slug: 'anniversary', description: 'Cherish the moments together.' },
];

const TINTS = ['#E9DDBF', '#DCE3D2', '#EFD9C4', '#E1E6DA', '#F1E4C9', '#D9DFCE'];

const STEPS = [
  { n: '01', title: 'Choose your path', text: 'Pick a ready-made hamper by occasion, or start a custom one with your budget and occasion.' },
  { n: '02', title: 'Make it personal', text: 'Add a gift message, choose the items that suit them, and tell us anything special in the notes.' },
  { n: '03', title: 'We wrap & deliver', text: 'We confirm on WhatsApp, pack it beautifully and deliver it on the day you choose.' },
];

const PERKS = [
  { title: 'Hand-picked', text: 'Every item chosen by us' },
  { title: 'Made your way', text: 'Custom hampers to any budget' },
  { title: 'Gift-ready', text: 'Wrapped with ribbon & card' },
  { title: 'On time', text: 'Delivered on your date' },
];

const Stars = ({ n }) => (
  <span className={styles.stars} aria-label={`${n} out of 5`}>
    {'★'.repeat(n)}<span>{'★'.repeat(5 - n)}</span>
  </span>
);

export default function Home() {
  const router = useRouter();
  const [occasions, setOccasions] = useState(FALLBACK_OCCASIONS);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const active = Array.isArray(data) ? data.filter((c) => c.isActive !== false) : [];
        if (active.length) setOccasions(active.slice(0, 6));
      })
      .catch(() => {});
    fetch(`${API}/reviews`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setReviews(data.slice(0, 3)))
      .catch(() => {});
  }, []);

  const startCustom = () =>
    requireCustomerLogin(router, '/customize', {
      message: 'Please log in to continue with a custom hamper order.',
      fallbackPath: '/',
    });

  return (
    <div>
      {/* ───────── Hero ───────── */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <span className="eyebrow">Luxury gifting, made personal</span>
            <h1>Thoughtfully curated. <em>Beautifully</em> gifted.</h1>
            <p className="lead">
              Hampers that make every celebration a little more special — choose one of ours, or build your own around their taste and your budget.
            </p>
            <div className={styles.heroButtons}>
              <Link href="/category" className="btn btn-primary">Explore hampers</Link>
              <button type="button" className="btn btn-outline" onClick={startCustom}>Create your hamper</button>
            </div>
            <ul className={styles.heroStats}>
              <li><strong>Custom</strong><span>or ready-made</span></li>
              <li><strong>WhatsApp</strong><span>order updates</span></li>
              <li><strong>Gift-wrapped</strong><span>every time</span></li>
            </ul>
          </div>

          <div className={styles.heroArt}>
            <div className={styles.archFrame}>
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop"
                alt="A ribboned gift hamper"
              />
            </div>
            <div className={styles.floatCard}>
              <span className={styles.floatDot} />
              <div>
                <strong>Made for every occasion</strong>
                <span>Weddings · Birthdays · Festive</span>
              </div>
            </div>
            <div className={styles.blob} aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ───────── Perks strip ───────── */}
      <section className={styles.perks}>
        <ul className={`container ${styles.perkList}`}>
          {PERKS.map((p) => (
            <li key={p.title}>
              <strong>{p.title}</strong>
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────── Occasions ───────── */}
      <section className="section container">
        <div className={styles.sectionHead}>
          <div>
            <span className="eyebrow">Shop by occasion</span>
            <h2>Find the <em>perfect</em> hamper</h2>
          </div>
          <Link href="/category" className={styles.textLink}>View all categories →</Link>
        </div>

        <div className={styles.occasionGrid}>
          {occasions.map((c, i) => (
            <Link key={c._id} href={`/category/${c.slug}`} className={styles.occasionCard}>
              <div
                className={styles.occasionArt}
                style={{
                  backgroundColor: TINTS[i % TINTS.length],
                  backgroundImage: c.image ? `url(${imageSrc(c.image)})` : 'none',
                }}
              >
                <span className={styles.occasionNum}>{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className={styles.occasionBody}>
                <h3>{c.name}</h3>
                <p>{c.description}</p>
                <span className={styles.arrow}>Browse hampers →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section className={styles.steps}>
        <div className="container">
          <div className={styles.centerHead}>
            <span className="eyebrow">How it works</span>
            <h2>Three simple steps to a <em>lovely</em> gift</h2>
          </div>
          <ol className={styles.stepList}>
            {STEPS.map((s) => (
              <li key={s.n} className={styles.step}>
                <span className={styles.stepNum}>{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Two paths ───────── */}
      <section className="section container">
        <div className={styles.centerHead}>
          <span className="eyebrow">Our hampers</span>
          <h2>Ready when you are, or <em>made</em> for you</h2>
          <p className="lead" style={{ margin: '0 auto' }}>
            Choose from our curated collection, or tell us the occasion and budget and pick every item yourself.
          </p>
        </div>

        <div className={styles.pathGrid}>
          <article className={`${styles.pathCard} ${styles.pathLight}`}>
            <span className={styles.pathTag}>Ready-made</span>
            <h3>Curated by us</h3>
            <p>Beautifully pre-composed hampers for every occasion — pick one, set a quantity and it&apos;s on its way.</p>
            <ul>
              <li>Organised by occasion</li>
              <li>Clear, fixed prices</li>
              <li>Order in under a minute</li>
            </ul>
            <Link href="/category" className="btn btn-primary">Browse &amp; order</Link>
          </article>

          <article className={`${styles.pathCard} ${styles.pathDark}`}>
            <span className={styles.pathTag}>Custom</span>
            <h3>Built by you</h3>
            <p>Set your budget and occasion, then choose the box, chocolates, flowers, perfume and more.</p>
            <ul>
              <li>Live budget tracker</li>
              <li>Mix any item types</li>
              <li>Add notes for anything extra</li>
            </ul>
            <button type="button" className="btn btn-gold" onClick={startCustom}>Start building</button>
          </article>
        </div>
      </section>

      {/* ───────── Story ───────── */}
      <section className={styles.story}>
        <div className={`container ${styles.storyGrid}`}>
          <div className={styles.storyArt}>
            <img
              src="https://images.unsplash.com/photo-1513885535751-8b9238bd345a?q=80&w=1200&auto=format&fit=crop"
              alt="Gifts being wrapped"
            />
            <div className={styles.storyBadge}><strong>Wrapped</strong><span>with care</span></div>
          </div>
          <div className={styles.storyCopy}>
            <span className="eyebrow" style={{ color: 'var(--color-gold)' }}>Our story</span>
            <h2>Every gift carries a <em>feeling.</em></h2>
            <blockquote>We simply help you present it beautifully.</blockquote>
            <p>
              At Nely Hampers, we believe giving should be as joyful as receiving. We carefully curate the finest products and package them elegantly, so the unboxing is part of the gift.
            </p>
            <Link href="/about" className="btn btn-gold">Read our story</Link>
          </div>
        </div>
      </section>

      {/* ───────── Reviews (only when approved reviews exist) ───────── */}
      {reviews.length > 0 && (
        <section className="section container">
          <div className={styles.centerHead}>
            <span className="eyebrow">Kind words</span>
            <h2>Loved by the people we <em>gift for</em></h2>
          </div>
          <div className={styles.reviewGrid}>
            {reviews.map((r) => (
              <figure key={r._id} className={styles.review}>
                <Stars n={Math.round(r.rating) || 5} />
                <blockquote>{r.review}</blockquote>
                <figcaption>
                  <span className={styles.avatar}>{(r.customerName || '?').charAt(0).toUpperCase()}</span>
                  {r.customerName}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* breathing room above the footer's overlapping call-to-action */}
      <div className={styles.footerGap} />
    </div>
  );
}
