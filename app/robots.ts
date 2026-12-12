import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: 'https://bspatro.bparash.com.np/sitemap.xml',
    host: 'https://bspatro.bparash.com.np',
  };
}
