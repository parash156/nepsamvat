import type { Metadata } from 'next';
import Link from 'next/link';

const years = [2082, 2083, 2084];
const sources: Record<number, { title: string; description: string; url?: string; secondary?: string }> = {
  2082: {
    title: 'Nepal Government and Public Holidays 2082 BS',
    description: 'Historical reference for Nepal Government and Public Holidays in Bikram Sambat 2082. Check the original Ministry of Home Affairs notice for the authoritative holiday dates and scope.',
    url: 'https://www.moha.gov.np/en/post/government-and-public-holidays-in-2082-2',
  },
  2083: {
    title: 'Nepal Government and Public Holidays 2083 BS',
    description: 'Browse the 2083 Bikram Sambat holiday year. Compare the Ministry of Home Affairs government holiday notice with the separate Nepal Rastra Bank banking holiday list.',
    url: 'https://moha.gov.np/en/page/government-and-public-holidays-in-2083',
    secondary: 'https://www.nrb.org.np/contents/uploads/2026/03/Holiday-List-2083-English.pdf',
  },
  2084: {
    title: 'Nepal Government and Public Holidays 2084 BS – Notice Pending',
    description: 'SAMVAT holiday archive for Bikram Sambat 2084. Official government holiday dates will be added after the Ministry of Home Affairs publishes the annual notice.',
  },
};

export function generateStaticParams() {
  return years.map((year) => ({ year: String(year) }));
}

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }): Promise<Metadata> {
  const { year } = await params;
  const data = sources[Number(year)];
  if (!data) return { title: 'Holiday year not found', robots: { index: false, follow: true } };
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: `/holidays/${year}/` },
    openGraph: { title: data.title, description: data.description, type: 'article' },
  };
}

export default async function HolidayYearPage({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const numericYear = Number(year);
  const data = sources[numericYear];
  if (!data) return <main><h1>Holiday year not found</h1><Link href="/">Return to SAMVAT</Link></main>;

  return (
    <main style={{ maxWidth: 850, margin: '0 auto', padding: '48px 22px', fontFamily: 'Arial, sans-serif', lineHeight: 1.7 }}>
      <a href="/" style={{ color: 'inherit' }}>← SAMVAT · Nepali Calendar</a>
      <p style={{ marginTop: 36, letterSpacing: '.12em', fontSize: 12, fontWeight: 700 }}>NEPAL · BIKRAM SAMBAT {numericYear}</p>
      <h1 style={{ fontSize: 'clamp(30px, 6vw, 48px)', lineHeight: 1.15 }}>Government Holidays & Festivals {numericYear} BS</h1>
      <p>{data.description}</p>
      {numericYear === 2084 ? (
        <section style={{ marginTop: 28, padding: 20, border: '1px solid #ddd', borderRadius: 14 }}>
          <h2>Official notice not published yet</h2>
          <p>The 2084 holiday list is not available in the official Ministry of Home Affairs archive checked for this release. This page will be updated when the notice is published. No dates are predicted or copied from another year.</p>
          <a href="https://moha.gov.np/en/page/holidays" target="_blank" rel="noreferrer">Check the Ministry of Home Affairs holiday archive ↗</a>
        </section>
      ) : (
        <section style={{ marginTop: 28, padding: 20, border: '1px solid #ddd', borderRadius: 14 }}>
          <h2>Official source notice</h2>
          <p>For the complete date list, regional conditions and applicable holiday categories, consult the original government notice. SAMVAT does not invent or infer dates.</p>
          <p><a href={data.url} target="_blank" rel="noreferrer">Open Ministry of Home Affairs {numericYear} notice ↗</a></p>
          {data.secondary && <p><a href={data.secondary} target="_blank" rel="noreferrer">Open Nepal Rastra Bank 2083 banking holiday list ↗</a></p>}
        </section>
      )}
      <h2 style={{ marginTop: 34 }}>Explore other years</h2>
      <ul>{years.filter((y) => y !== numericYear).map((y) => <li key={y}><Link href={`/holidays/${y}/`}>{y} BS holidays and festivals</Link></li>)}</ul>
      <p style={{ marginTop: 36, fontSize: 13, color: '#666' }}>SAMVAT · Rooted in Time. Inspired by Tradition.</p>
    </main>
  );
}
