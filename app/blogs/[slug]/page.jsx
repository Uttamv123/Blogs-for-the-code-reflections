import { notFound } from 'next/navigation';
import { getAllSlugs, getBlogPost } from '@/lib/getBlogPost';

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return {};
  const { frontmatter } = post;
  return {
    title: frontmatter.title,
    description: frontmatter.description,
    openGraph: {
      title: frontmatter.title,
      description: frontmatter.description,
      images: frontmatter.image ? [frontmatter.image] : [],
    },
  };
}

/* ── Curated Unsplash photo IDs for AI/tech/business ── */
const PHOTOS = {
  hero:   '1677442135703-1787eea5ce01',
  inline: [
    '1531746790731-6c087fecd65a', // AI robot / tech
    '1620712943543-bcc4688e7485', // neural network
    '1504868584819-f8e8b4b6d7e3', // business meeting
    '1451187580459-43490279c0fa', // data / code
    '1518770660439-4636190af475', // circuit board
  ],
};

function unsplashUrl(id, w = 1200, h = 700) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=82`;
}

function injectInlineImages(html) {
  const makeImg = (id, alt, caption) => `
<figure style="margin:3.5rem 0;">
  <img src="${unsplashUrl(id)}" alt="${alt}"
    style="width:100%;border-radius:20px;box-shadow:0 12px 48px rgba(0,0,0,0.13);display:block;" loading="lazy"/>
  <figcaption style="text-align:center;font-size:13px;color:#9ca3af;margin-top:10px;font-style:italic;">${caption}</figcaption>
</figure>`;

  const img1 = makeImg(PHOTOS.inline[0], 'AI agent technology', 'AI agents are redefining how modern businesses operate');
  const img2 = makeImg(PHOTOS.inline[2], 'Business automation', 'Indian businesses are seeing real ROI from AI automation');
  const img3 = makeImg(PHOTOS.inline[1], 'Neural network visualization', 'The intelligence behind AI agents — learning from every interaction');

  let result = html;

  // After first </p>
  const p1 = result.indexOf('</p>');
  if (p1 !== -1) result = result.slice(0, p1 + 4) + img1 + result.slice(p1 + 4);

  // After third </p>
  let count = 0, idx = 0;
  while (count < 3) {
    const next = result.indexOf('</p>', idx);
    if (next === -1) break;
    idx = next + 4;
    count++;
  }
  if (idx > 0) result = result.slice(0, idx) + img2 + result.slice(idx);

  // Before last <h2
  const lastH2 = result.lastIndexOf('<h2');
  if (lastH2 !== -1) result = result.slice(0, lastH2) + img3 + result.slice(lastH2);

  return result;
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  const { frontmatter, contentHtml } = post;
  const enrichedHtml = injectInlineImages(contentHtml);

  const heroSrc = (frontmatter.image && !frontmatter.image.startsWith('/images/'))
    ? frontmatter.image
    : unsplashUrl(PHOTOS.hero, 1800, 900);

  const formattedDate = frontmatter.date
    ? new Date(frontmatter.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;

  /* Related sidebar images */
  const sideImgs = [PHOTOS.inline[3], PHOTOS.inline[4], PHOTOS.inline[1]];

  return (
    <>
      <style>{css}</style>

      {/* ── Google Fonts ── */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,700;0,9..144,900;1,9..144,700&family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet" />

      {/* ══ HERO ══ */}
      <div className="hero-wrap">
        <img src={heroSrc} alt={frontmatter.title} className="hero-img" />
        <div className="hero-overlay" />
        <div className="hero-inner">
          {frontmatter.category && <span className="hero-badge">{frontmatter.category}</span>}
          <h1 className="hero-title">{frontmatter.title}</h1>
          <div className="hero-meta">
            {frontmatter.author && (
              <span>By{' '}
                {frontmatter.authorLink
                  ? <a href={frontmatter.authorLink} target="_blank" rel="noopener noreferrer" className="hero-author">{frontmatter.author}</a>
                  : frontmatter.author}
              </span>
            )}
            {formattedDate && <><span className="dot">·</span><time>{formattedDate}</time></>}
          </div>
        </div>
      </div>

      {/* ══ PAGE BODY ══ */}
      <div className="page-body">

        {/* ── Main content ── */}
        <main className="content-col">
          {frontmatter.description && <p className="lead">{frontmatter.description}</p>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: enrichedHtml }} />

          {/* ── CTA ── */}
          <section className="cta">
            <div className="cta-glow" />
            <p className="cta-eyebrow">✦ Want to go further?</p>
            <h2 className="cta-heading">Practical AI guides built for Indian businesses.</h2>
            <p className="cta-body">
              The Code Reflections breaks down AI tools, automation workflows, and
              real-world implementations — no tech overwhelm, just results.
            </p>
            <a href="https://thecodereflections.com" target="_blank" rel="noopener noreferrer" className="cta-btn">
              Visit The Code Reflections →
            </a>
          </section>
        </main>

        {/* ── Sidebar ── */}
        <aside className="sidebar">

          {/* About card */}
          <div className="sidebar-card about-card">
            <div className="about-avatar">TCR</div>
            <h3 className="about-name">The Code Reflections</h3>
            <p className="about-bio">Practical AI &amp; automation guides for Indian businesses. No fluff, just results.</p>
            <a href="https://thecodereflections.com" target="_blank" rel="noopener noreferrer" className="about-btn">
              Visit Site →
            </a>
          </div>

          {/* Topic images */}
          <div className="sidebar-card">
            <h4 className="sidebar-heading">Related Visuals</h4>
            <div className="sidebar-imgs">
              {sideImgs.map((id, i) => (
                <img
                  key={i}
                  src={unsplashUrl(id, 600, 360)}
                  alt={`AI technology visual ${i + 1}`}
                  className="sidebar-img"
                  loading="lazy"
                />
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="sidebar-card">
            <h4 className="sidebar-heading">Topics</h4>
            <div className="tags">
              {['AI Agents', 'Automation', 'Indian Business', 'WhatsApp AI', 'Lead Generation', 'AI Tools 2026'].map(t => (
                <span key={t} className="tag">{t}</span>
              ))}
            </div>
          </div>

          {/* Reading time */}
          <div className="sidebar-card stat-card">
            <div className="stat"><span className="stat-num">8</span><span className="stat-label">min read</span></div>
            <div className="stat"><span className="stat-num">2026</span><span className="stat-label">published</span></div>
          </div>

        </aside>
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════════════════════════════════ */
const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }

  body {
    background: #f8f6f2;
    color: #1c1c2e;
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  /* ══ HERO ══════════════════════════════════════════════════════════════ */
  .hero-wrap {
    position: relative;
    width: 100%;
    height: 90vh;
    min-height: 540px;
    max-height: 820px;
    overflow: hidden;
  }
  .hero-img {
    width: 100%; height: 100%;
    object-fit: cover; object-position: center;
    display: block;
  }
  .hero-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(
      160deg,
      rgba(15,10,40,0.15) 0%,
      rgba(15,10,40,0.4) 45%,
      rgba(15,10,40,0.88) 80%,
      rgba(15,10,40,0.97) 100%
    );
  }
  .hero-inner {
    position: absolute; bottom: 0; left: 0; right: 0;
    max-width: 1200px; margin: 0 auto;
    padding: 0 48px 64px;
  }
  .hero-badge {
    display: inline-block;
    font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #fbbf24;
    background: rgba(251,191,36,0.15);
    border: 1px solid rgba(251,191,36,0.4);
    padding: 5px 16px; border-radius: 999px;
    margin-bottom: 20px; backdrop-filter: blur(6px);
  }
  .hero-title {
    font-family: 'Fraunces', Georgia, serif;
    font-size: clamp(2.4rem, 5.5vw, 4.2rem);
    font-weight: 900; line-height: 1.08;
    letter-spacing: -0.025em; color: #fff;
    margin-bottom: 24px;
    text-shadow: 0 2px 32px rgba(0,0,0,0.35);
    max-width: 820px;
  }
  .hero-meta {
    display: flex; align-items: center; gap: 10px;
    font-size: 14px; color: rgba(255,255,255,0.55); font-weight: 500;
  }
  .hero-author {
    color: #fbbf24; text-decoration: none; font-weight: 600;
    transition: color 0.2s;
  }
  .hero-author:hover { color: #fde68a; }
  .dot { color: rgba(255,255,255,0.2); }

  /* ══ PAGE BODY ═════════════════════════════════════════════════════════ */
  .page-body {
    max-width: 1200px;
    margin: 0 auto;
    padding: 56px 32px 100px;
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 56px;
    align-items: start;
  }

  /* ══ CONTENT COL ═══════════════════════════════════════════════════════ */
  .content-col { min-width: 0; }

  .lead {
    font-size: 1.2rem; line-height: 1.8;
    color: #6b21a8;
    border-left: 4px solid #7c3aed;
    padding: 6px 0 6px 22px;
    margin-bottom: 52px;
    font-style: italic; font-weight: 500;
    background: linear-gradient(90deg, rgba(124,58,237,0.05) 0%, transparent 100%);
    border-radius: 0 8px 8px 0;
  }

  /* ══ PROSE ═════════════════════════════════════════════════════════════ */
  .prose {
    font-size: 17.5px;
    line-height: 1.9;
    color: #374151;
  }
  .prose > * + * { margin-top: 1.4em; }

  /* H1 inside content — deep teal, bold and grounded */
  .prose h1 {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 2.4rem; font-weight: 900;
    background: linear-gradient(90deg, #0f766e, #0891b2);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    letter-spacing: -0.025em;
    line-height: 1.15;
    margin-top: 2.5em; margin-bottom: 0.5em;
    padding-bottom: 12px;
    border-bottom: 3px solid #0d9488;
    display: inline-block;
  }

  /* H2 — warm coral-to-amber gradient, eye-catching but soft */
  .prose h2 {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 1.85rem; font-weight: 900;
    background: linear-gradient(90deg, #e11d48, #f97316);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    letter-spacing: -0.02em;
    line-height: 1.2;
    margin-top: 3em; margin-bottom: 0.6em;
    position: relative;
    padding-left: 18px;
  }
  .prose h2::before {
    content: '';
    position: absolute; left: 0; top: 6px; bottom: 6px;
    width: 4px;
    background: linear-gradient(180deg, #e11d48, #f97316);
    border-radius: 4px;
  }

  /* H3 — muted indigo, readable and modern */
  .prose h3 {
    font-family: 'DM Sans', sans-serif;
    font-weight: 700;
    color: #4f46e5;
    text-transform: uppercase;
    font-size: 0.95rem;
    letter-spacing: 0.08em;
    margin-top: 2.2em; margin-bottom: 0.5em;
  }

  .prose p { margin-bottom: 1.5em; }

  .prose a {
    color: #7c3aed; font-weight: 500;
    text-decoration: underline; text-underline-offset: 3px;
    transition: color 0.2s;
  }
  .prose a:hover { color: #5b21b6; }

  .prose strong { color: #111827; font-weight: 700; }
  .prose em { color: #6b7280; }

  .prose ul, .prose ol {
    padding-left: 1.6em; margin-bottom: 1.5em;
  }
  .prose li { margin-bottom: 0.55em; color: #374151; }
  .prose li::marker { color: #7c3aed; font-weight: 700; }

  .prose blockquote {
    border-left: 4px solid #f59e0b;
    padding: 14px 0 14px 24px;
    color: #6b7280; font-style: italic; font-size: 1.05em;
    background: linear-gradient(90deg, #fffbeb 0%, transparent 100%);
    border-radius: 0 12px 12px 0;
    margin: 2em 0;
  }

  .prose hr {
    border: none; border-top: 2px dashed #e5e7eb;
    margin: 3em 0;
  }

  .prose code {
    font-family: 'Fira Code', monospace; font-size: 0.875em;
    background: #f3f4f6; border: 1px solid #e5e7eb;
    padding: 2px 8px; border-radius: 5px; color: #7c3aed;
  }
  .prose pre {
    background: #1e1e2e; border-radius: 14px;
    padding: 24px; overflow-x: auto; margin: 2em 0;
    box-shadow: 0 4px 24px rgba(0,0,0,0.12);
  }
  .prose pre code {
    background: none; border: none; padding: 0;
    font-size: 14px; color: #e2e8f0;
  }
  .prose img {
    width: 100%; border-radius: 20px;
    box-shadow: 0 8px 40px rgba(0,0,0,0.1);
    margin: 2.5em 0; display: block;
  }

  /* ══ CTA ════════════════════════════════════════════════════════════════ */
  .cta {
    position: relative; margin-top: 80px;
    padding: 64px 52px;
    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #1e1b4b 100%);
    border-radius: 28px; text-align: center; overflow: hidden;
    box-shadow: 0 24px 80px rgba(49,46,129,0.28);
  }
  .cta-glow {
    position: absolute; top: -100px; left: 50%;
    transform: translateX(-50%);
    width: 500px; height: 250px;
    background: radial-gradient(ellipse, rgba(167,139,250,0.28) 0%, transparent 70%);
    pointer-events: none;
  }
  .cta-eyebrow {
    font-size: 12px; font-weight: 700; letter-spacing: 0.16em;
    text-transform: uppercase; color: #fbbf24; margin-bottom: 16px;
  }
  .cta-heading {
    font-family: 'Fraunces', Georgia, serif;
    font-size: clamp(1.5rem, 3vw, 2.1rem); font-weight: 900;
    color: #fff; line-height: 1.2; letter-spacing: -0.02em;
    margin-bottom: 16px;
  }
  .cta-body {
    font-size: 15px; color: rgba(255,255,255,0.5);
    line-height: 1.8; max-width: 420px; margin: 0 auto 36px;
  }
  .cta-btn {
    display: inline-block;
    background: #fbbf24; color: #1e1b4b;
    font-size: 15px; font-weight: 800;
    padding: 15px 36px; border-radius: 12px;
    text-decoration: none; transition: all 0.2s;
    box-shadow: 0 4px 20px rgba(251,191,36,0.35);
  }
  .cta-btn:hover {
    background: #fde68a; transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(251,191,36,0.45);
  }

  /* ══ SIDEBAR ════════════════════════════════════════════════════════════ */
  .sidebar {
    position: sticky; top: 32px;
    display: flex; flex-direction: column; gap: 24px;
  }

  .sidebar-card {
    background: #fff;
    border-radius: 20px;
    padding: 24px;
    box-shadow: 0 2px 20px rgba(0,0,0,0.06);
    border: 1px solid rgba(0,0,0,0.05);
  }

  /* About card */
  .about-card { text-align: center; }
  .about-avatar {
    width: 56px; height: 56px; border-radius: 50%;
    background: linear-gradient(135deg, #7c3aed, #f59e0b);
    color: #fff; font-weight: 800; font-size: 14px;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 14px; letter-spacing: 0.05em;
  }
  .about-name {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 1rem; font-weight: 700; color: #1e1b4b;
    margin-bottom: 8px;
  }
  .about-bio {
    font-size: 13px; color: #6b7280; line-height: 1.6;
    margin-bottom: 16px;
  }
  .about-btn {
    display: inline-block;
    background: linear-gradient(135deg, #7c3aed, #6d28d9);
    color: #fff; font-size: 13px; font-weight: 700;
    padding: 9px 20px; border-radius: 8px;
    text-decoration: none; transition: all 0.2s;
  }
  .about-btn:hover { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }

  /* Sidebar heading */
  .sidebar-heading {
    font-size: 11px; font-weight: 700; letter-spacing: 0.12em;
    text-transform: uppercase; color: #9ca3af;
    margin-bottom: 14px;
  }

  /* Sidebar images */
  .sidebar-imgs { display: flex; flex-direction: column; gap: 10px; }
  .sidebar-img {
    width: 100%; border-radius: 12px;
    object-fit: cover; height: 130px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.08);
    transition: transform 0.2s;
  }
  .sidebar-img:hover { transform: scale(1.02); }

  /* Tags */
  .tags { display: flex; flex-wrap: wrap; gap: 8px; }
  .tag {
    font-size: 12px; font-weight: 600;
    padding: 5px 12px; border-radius: 999px;
    background: #f3f0ff; color: #7c3aed;
    border: 1px solid rgba(124,58,237,0.15);
    cursor: default;
  }

  /* Stats */
  .stat-card {
    display: flex; justify-content: space-around;
    padding: 20px 16px;
  }
  .stat { text-align: center; }
  .stat-num {
    display: block;
    font-family: 'Fraunces', Georgia, serif;
    font-size: 2rem; font-weight: 900;
    color: #7c3aed; line-height: 1;
    margin-bottom: 4px;
  }
  .stat-label {
    font-size: 11px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.1em;
    color: #9ca3af;
  }

  /* ══ RESPONSIVE ═════════════════════════════════════════════════════════ */
  @media (max-width: 900px) {
    .page-body {
      grid-template-columns: 1fr;
      padding: 40px 20px 80px;
      gap: 40px;
    }
    .sidebar { position: static; }
    .sidebar-imgs { flex-direction: row; }
    .sidebar-img { height: 100px; }
  }
  @media (max-width: 640px) {
    .hero-wrap { height: 72vh; min-height: 420px; }
    .hero-title { font-size: 2rem; }
    .hero-inner { padding: 0 20px 40px; }
    .cta { padding: 40px 24px; }
    .prose { font-size: 16px; }
    .sidebar-imgs { flex-direction: column; }
  }
`;
