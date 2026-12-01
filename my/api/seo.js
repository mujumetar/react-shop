// Server-side SEO for shareable pages (WhatsApp / Facebook / Google previews).
// /product/:id, /business/:slug and /blogs/:id are rewritten here (see vercel.json).
// We take the built index.html and swap in that page's title, description, image,
// canonical URL and JSON-LD — the React app then loads normally for visitors.

const SITE = 'https://www.dilkhushshop.in';
const API = (process.env.SEO_API_URL || 'https://dilkhush-api.vercel.app').replace(/\/$/, '');
const BRAND = 'Dilkhush';
const DEFAULT_IMAGE = `${SITE}/og-image.png`;

// Keep in sync with src/components/Businesses.jsx (names/taglines only)
const BUSINESSES = {
  kachariyu: { name: 'Kachariyu', gu: 'કચરિયું', image: `${SITE}/black.jpeg`,
    text: 'Homemade black & white sesame kachariyu from Dhasa, Gujarat — the traditional Kathiyawadi winter delicacy, made by hand by Dilkhush since 1999.' },
  'mari-masala': { name: 'Mari Masala — Chilli, Haldi & Dhana Powder', gu: 'મરી મસાલા',
    text: 'Pure, freshly ground red chilli powder, turmeric (haldi), coriander (dhana) and dhana-jeeru from Dilkhush, Dhasa — no added colour or fillers.' },
  'groundnut-oil': { name: 'Pure Groundnut Oil', gu: 'સીંગતેલ',
    text: 'Pure groundnut oil pressed from Saurashtra peanuts by Dilkhush, Dhasa — for homes, restaurants and retailers. Enquire on WhatsApp.' },
  'cattle-feed': { name: 'Cattle Feed Manufacturing', gu: 'પશુ આહાર',
    text: 'Balanced cattle feed, oil cakes and calf feed manufactured by Dilkhush, Dhasa — bulk supply for dairies, gaushalas and dealers.' },
};

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n = 160) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
const json = o => JSON.stringify(o).replace(/</g, '\\u003c'); // safe inside <script>

let templateCache = null;
async function getTemplate(host) {
  if (templateCache) return templateCache;
  const r = await fetch(`https://${host}/index.html`, { headers: { 'x-seo-template': '1' } });
  if (!r.ok) throw new Error(`template ${r.status}`);
  templateCache = await r.text();
  return templateCache;
}

async function getJSON(path) {
  const r = await fetch(`${API}${path}`); // server-to-server: no Origin header, so CORS never applies
  if (!r.ok) return null;
  return r.json();
}

async function loadProduct(idOrSlug) {
  if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) return getJSON(`/products/${idOrSlug}`);
  const all = await getJSON('/products');
  return Array.isArray(all) ? all.find(p => p.slug === idOrSlug) || null : null;
}

async function buildMeta(type, id) {
  if (type === 'product') {
    const p = await loadProduct(id);
    if (!p || !p.name) return null;
    p.name = String(p.name).replace(/\s+/g, ' ').trim();
    const url = `${SITE}/product/${encodeURIComponent(p.slug || p._id)}`;
    const desc = clip(p.description
      ? `${p.description} — ₹${p.price}/kg from ${BRAND}, Dhasa. Free delivery across Gujarat.`
      : `Buy ${p.name} online from ${BRAND}, Dhasa, Gujarat — ₹${p.price}/kg. Homemade, pure, free delivery across Gujarat.`);
    return {
      title: `${p.name} — ₹${p.price}/kg | Buy Online | ${BRAND} Dhasa`,
      desc, url, type: 'product', image: p.img_url || DEFAULT_IMAGE,
      extra: `
  <meta property="product:price:amount" content="${esc(p.price)}" />
  <meta property="product:price:currency" content="INR" />
  <meta property="product:availability" content="${p.stock > 0 ? 'in stock' : 'out of stock'}" />
  <meta property="product:brand" content="${BRAND}" />`,
      jsonLd: [
        {
          '@context': 'https://schema.org', '@type': 'Product',
          name: p.name, image: [p.img_url || DEFAULT_IMAGE], description: clip(p.description || desc, 500),
          sku: p.slug || String(p._id), category: p.category || undefined,
          brand: { '@type': 'Brand', name: BRAND },
          offers: {
            '@type': 'Offer', url, priceCurrency: 'INR', price: String(p.price),
            availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: 'Dilkhush Kirana Store' },
          },
        },
        breadcrumb([['Home', SITE + '/'], ['Products', SITE + '/products'], [p.name, url]]),
      ],
    };
  }

  if (type === 'business') {
    const b = BUSINESSES[id];
    if (!b) return null;
    const url = `${SITE}/business/${id}`;
    return {
      title: `${b.name} (${b.gu}) | ${BRAND} Dhasa, Gujarat`,
      desc: clip(b.text), url, type: 'website', image: b.image || DEFAULT_IMAGE,
      jsonLd: [breadcrumb([['Home', SITE + '/'], ['Specialities', SITE + '/businesses'], [b.name, url]])],
    };
  }

  if (type === 'blog') {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) return null;
    const b = await getJSON(`/blogs/${id}`);
    if (!b || !b.title) return null;
    const url = `${SITE}/blogs/${id}`;
    return {
      title: `${b.title} | ${BRAND} Blog`,
      desc: clip(b.content), url, type: 'article', image: b.image || DEFAULT_IMAGE,
      extra: `
  <meta property="article:published_time" content="${esc(new Date(b.createdAt).toISOString())}" />
  <meta property="article:author" content="${esc(b.author || BRAND)}" />`,
      jsonLd: [
        {
          '@context': 'https://schema.org', '@type': 'BlogPosting',
          headline: clip(b.title, 110), description: clip(b.content), image: [b.image || DEFAULT_IMAGE],
          datePublished: b.createdAt, dateModified: b.updatedAt || b.createdAt,
          author: { '@type': 'Person', name: b.author || BRAND },
          publisher: { '@type': 'Organization', name: 'Dilkhush Kirana Store', logo: { '@type': 'ImageObject', url: `${SITE}/logo.png` } },
          mainEntityOfPage: url,
        },
        breadcrumb([['Home', SITE + '/'], ['Blogs', SITE + '/blogs'], [b.title, url]]),
      ],
    };
  }
  return null;
}

function breadcrumb(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
}

function inject(html, m) {
  // Drop the homepage's page-specific tags; keep site-wide ones (favicon, fonts, LocalBusiness JSON-LD…)
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="(title|description|keywords)"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>\s*/gi, '');
  const tags = `
  <title>${esc(m.title)}</title>
  <meta name="description" content="${esc(m.desc)}" />
  <link rel="canonical" href="${esc(m.url)}" />
  <meta property="og:site_name" content="Dilkhush Kirana Store" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:type" content="${esc(m.type)}" />
  <meta property="og:url" content="${esc(m.url)}" />
  <meta property="og:title" content="${esc(m.title)}" />
  <meta property="og:description" content="${esc(m.desc)}" />
  <meta property="og:image" content="${esc(m.image)}" />
  <meta property="og:image:secure_url" content="${esc(m.image)}" />
  <meta property="og:image:alt" content="${esc(m.title)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(m.title)}" />
  <meta name="twitter:description" content="${esc(m.desc)}" />
  <meta name="twitter:image" content="${esc(m.image)}" />${m.extra || ''}
  ${(m.jsonLd || []).map(j => `<script type="application/ld+json" data-page-seo>${json(j)}</script>`).join('\n  ')}
`;
  return out.replace(/<head>/i, `<head>${tags}`);
}

export default async function handler(req, res) {
  const { type = '', id = '' } = req.query || {};
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  let html;
  try {
    html = await getTemplate(host);
  } catch (e) {
    res.statusCode = 302;
    res.setHeader('Location', '/');
    return res.end();
  }
  let page = html;
  try {
    const meta = await buildMeta(String(type), String(id));
    if (meta) page = inject(html, meta);
  } catch (e) {
    console.error('seo meta error:', e.message); // fall back to the plain page
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(page);
}
