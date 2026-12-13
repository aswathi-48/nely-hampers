import styles from '../app/auth.module.css';

// Decorative olive panel shown beside the login / register forms on larger screens.
export default function AuthAside({ eyebrow, title, points }) {
  return (
    <aside className={styles.authAside}>
      <div className={styles.asideLogo}>
        <span>N</span> Nely <em>Hampers</em>
      </div>
      <div>
        <span className="eyebrow" style={{ color: 'var(--color-gold)' }}>{eyebrow}</span>
        <h2>{title}</h2>
        <ul>
          {points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
      <p className={styles.asideQuote}>&ldquo;Every gift carries a feeling.&rdquo;</p>
    </aside>
  );
}
