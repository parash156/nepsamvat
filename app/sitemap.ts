import type { MetadataRoute } from 'next';

const base = 'https://bspatro.bparash.com.np';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/holidays/2082/`, lastModified: now, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${base}/holidays/2083/`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/holidays/2084/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
  ];
}
