'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './category.module.css';

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/categories');
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error(error);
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
        ) : categories.filter(c => c.isActive).length === 0 ? (
          <div className={styles.state}>No categories available yet.</div>
        ) : (
          <div className={styles.grid}>
            {categories.filter(c => c.isActive).map(category => (
              <Link key={category._id} href={`/category/${category.slug}`} className={styles.card}>
                <div
                  className={styles.image}
                  style={{ backgroundImage: category.image ? `url(${category.image})` : 'none' }}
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
