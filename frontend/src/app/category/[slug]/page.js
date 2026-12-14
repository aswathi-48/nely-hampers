'use client';
import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { requireCustomerLogin } from '@/utils/auth';
import styles from '../category.module.css';
import { API_URL, imageSrc } from '@/utils/api';

export default function CategoryProducts({ params }) {
  const resolvedParams = use(params);
  const slug = resolvedParams?.slug;
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const fetchProductsAndCategory = async () => {
      try {
        setLoading(true);
        setFailed(false);
        const catRes = await fetch(`${API_URL}/api/categories`);
        const categories = await catRes.json();
        if (!catRes.ok || !Array.isArray(categories)) throw new Error(categories?.message || 'Could not load categories');
        const category = categories.find(c => c.slug?.toLowerCase() === slug?.toLowerCase());

        if (!category) {
          setProducts([]);
          setCategoryName('Category');
          return;
        }

        setCategoryName(category.name);
        const prodRes = await fetch(`${API_URL}/api/products?category=${category._id}&productType=Ready-Made`);
        const prodData = await prodRes.json();
        if (!prodRes.ok || !Array.isArray(prodData)) throw new Error(prodData?.message || 'Could not load hampers');
        setProducts(prodData.filter(p => p.isAvailable));
      } catch (error) {
        console.warn('Hampers unavailable:', error.message);
        setFailed(true);
        setProducts([]);
        setCategoryName('Category');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchProductsAndCategory();
    } else {
      setLoading(false);
    }
  }, [slug]);

  return (
    <div>
      <header className="page-hero">
        <span className="eyebrow">Ready-made hampers</span>
        <h1>{categoryName || 'Category'} <em>hampers</em></h1>
        <p className="lead">Pick a hamper, choose a quantity at checkout and we&apos;ll take care of the rest.</p>
      </header>

      <div className={`container section ${styles.wrap}`}>
        <Link href="/category" className={styles.backLink}>← All categories</Link>

        {loading ? (
          <div className={styles.state}>Loading hampers…</div>
        ) : failed ? (
          <div className={styles.emptyCard}>
            <h3>We couldn&apos;t load this right now</h3>
            <p>Our server isn&apos;t responding properly. Please try again in a moment.</p>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button>
          </div>
        ) : products.length === 0 ? (
          <div className={styles.emptyCard}>
            <h3>Nothing here just yet</h3>
            <p>We&apos;re still curating hampers for this occasion. You can build a custom one in the meantime.</p>
            <Link href="/customize" className="btn btn-primary">Build a custom hamper</Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {products.map(product => (
              <div key={product._id} className={styles.card}>
                <div
                  className={styles.image}
                  style={{ backgroundImage: product.images?.[0] ? `url(${imageSrc(product.images[0])})` : 'none' }}
                >
                  <span className={styles.tag}>{categoryName}</span>
                </div>
                <div className={styles.body}>
                  <h3>{product.name}</h3>
                  <div className={styles.price}>₹{Number(product.price).toLocaleString('en-IN')}</div>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => requireCustomerLogin(router, `/order?productId=${product._id}`, {
                      message: 'Please log in to place an order.',
                      fallbackPath: '/category',
                    })}
                  >
                    Order now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
