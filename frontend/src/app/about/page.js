import styles from './about.module.css';

export const metadata = { title: 'Our Story · Nely Hampers' };

const VALUES = [
  { mark: 'i', title: 'Hand-picked', text: 'Every product in our hampers is chosen from premium artisans and trusted brands — the finest chocolates, perfumes, flowers and keepsakes.' },
  { mark: 'ii', title: 'Made personal', text: 'Ready-made or built from scratch, each hamper reflects the person receiving it, with your message and your notes taken to heart.' },
  { mark: 'iii', title: 'Beautifully wrapped', text: 'Elegant, sustainable packaging with ribbon and a handwritten feel, so the unboxing is part of the gift.' },
];

export default function AboutUs() {
  return (
    <div>
      <header className="page-hero">
        <span className="eyebrow">About us</span>
        <h1>Our <em>story</em></h1>
        <p className="lead">Giving a gift is more than an exchange of items — it&apos;s a language of love, celebration and connection.</p>
      </header>

      <section className="section container">
        <div className={styles.intro}>
          <div className={styles.introArt}>
            <img
              src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop"
              alt="A ribboned luxury hamper"
            />
          </div>
          <div className={styles.introCopy}>
            <span className="eyebrow">Crafted with love</span>
            <h2>Turning ordinary moments into <em>memories</em></h2>
            <p>
              Born from a passion for elegant, bespoke curation, Nely Hampers set out to transform everyday occasions into something unforgettable.
            </p>
            <p>
              Our mission is to design thoughtful, fully personalised hampers that reflect the sentiments of the people who send them — a romantic gesture, a wedding celebration or a corporate milestone — bringing warmth and elegance to every recipient.
            </p>
            <p className={styles.quote}>Every gift carries a feeling. We simply help you present it beautifully.</p>
          </div>
        </div>
      </section>

      <section className={styles.values}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: '3rem' }}>
            <span className="eyebrow">The art of curation</span>
            <h2>What we <em>care</em> about</h2>
          </div>
          <div className={styles.valueGrid}>
            {VALUES.map((v) => (
              <div key={v.title} className={styles.value}>
                <div className={styles.valueIcon}>{v.mark}</div>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
