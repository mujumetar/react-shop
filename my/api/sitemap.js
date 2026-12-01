// Live sitemap: static pages + every product, speciality and blog post from the API.
const SITE = 'https://www.dilkhushshop.in';
const API = (process.env.SEO_API_URL || 'https://dilkhush-api.vercel.app').replace(/\/$/, '');

const STATIC = [
  ['/', 'daily', '1.0'],
  ['/products', 'daily', '0.9'],
  ['/businesses', 'weekly', '0.8'],
  ['/blogs', 'weekly', '0.7'],
  ['/about', 'monthly', '0.6'],
  ['/contact', 'monthly', '0.6'],
  ['/custom', 'monthly', '0.5'],
  ['/track-order', 'monthly', '0.4'],
  ['/privacy-policy', 'yearly', '0.2'],
  ['/terms-conditions', 'yearly', '0.2'],
  ['/refund-policy', 'yearly', '0.2'],
];
const BUSINESSES = ['kachariyu', 'mari-masala', 'groundnut-oil', 'cattle-feed'];

const xmlEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const day = d => { try { return new Date(d).toISOString().slice(0, 10); } catch { return null; } };

async function getList(path) {
  try {
    const r = await fetch(`${API}${path}`);
    const d = r.ok ? await r.json() : [];
    return Array.isArray(d) ? d : [];
  } catch { return []; }
}

export default async function handler(req, res) {
  const [products, blogs] = await Promise.all([getList('/products'), getList('/blogs')]);
  const today = day(Date.now());
  const urls = [
    ...STATIC.map(([path, freq, pri]) => ({ loc: SITE + path, lastmod: today, freq, pri })),
    ...BUSINESSES.map(slug => ({ loc: `${SITE}/business/${slug}`, lastmod: today, freq: 'weekly', pri: '0.8' })),
    ...products.map(p => ({
      loc: `${SITE}/product/${encodeURIComponent(p.slug || p._id)}`,
      lastmod: day(p.updatedAt || p.createdAt) || today, freq: 'weekly', pri: '0.9',
      image: p.img_url, title: p.name,
    })),
    ...blogs.map(b => ({
      loc: `${SITE}/blogs/${b._id}`, lastmod: day(b.updatedAt || b.createdAt) || today, freq: 'monthly', pri: '0.6',
      image: b.image, title: b.title,
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url>
    <loc>${xmlEsc(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>${u.image ? `
    <image:image><image:loc>${xmlEsc(u.image)}</image:loc>${u.title ? `<image:title>${xmlEsc(u.title)}</image:title>` : ''}</image:image>` : ''}
  </url>`).join('\n')}
</urlset>
`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(body);
}
