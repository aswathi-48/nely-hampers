'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './category.module.css';
import { API_URL, imageSrc } from '@/utils/api';

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/categories`);
        const data = await res.json();
        // An API/database failure returns an error object, not a list
        if (!res.ok || !Array.isArray(data)) throw new Error(data?.message || 'Could not load categories');
        setCategories(data);
      } catch (error) {
        console.warn('Categories unavailable:', error.message);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div>
      <header className="page-hero">
        <span className="eyebrow">Our collection</span>
        <h1>Shop by <em>category</em></h1>
        <p className="lead">Choose an occasion and browse hampers made for it.</p>
      </header>

      <div className={`container section ${styles.wrap}`}>
        {loading ? (
          <div className={styles.state}>Loading categories…</div>
        ) : failed ? (
          <div className={styles.emptyCard}>
            <h3>We couldn&apos;t load this right now</h3>
            <p>Our server isn&apos;t responding properly. Please try again in a moment.</p>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button>
          </div>
        ) : categories.filter(c => c.isActive).length === 0 ? (
          <div className={styles.state}>No categories available yet.</div>
        ) : (
          <div className={styles.grid}>
            {categories.filter(c => c.isActive).map(category => (
              <Link key={category._id} href={`/category/${category.slug}`} className={styles.card}>
                <div
                  className={styles.image}
                  style={{ backgroundImage: category.image ? `url(${imageSrc(category.image)})` : 'none' }}
                />
                <div className={styles.body}>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <span className="btn btn-outline btn-block">View hampers</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
