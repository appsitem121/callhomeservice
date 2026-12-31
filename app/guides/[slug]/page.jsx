import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "../../../lib/guides";
import { services } from "../../../lib/services";

export function generateStaticParams() { return guides.map((g) => ({ slug: g.slug })); }
export function generateMetadata({ params }) {
  const g = guides.find((x) => x.slug === params.slug);
  return g ? { title: `${g.title} | CallHomeService`, description: g.text,
    openGraph: { title: g.title, description: g.text, images: [g.image] } } : {};
}
export default function GuidePage({ params }) {
  const g = guides.find((x) => x.slug === params.slug);
  if (!g) notFound();
  const s = services.find((x) => x.slug === g.service);
  const tel = s ? `tel:+1${s.phone.replace(/\D/g, "")}` : "#";
  const related = guides.filter((x) => x.slug !== g.slug);
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: g.title, description: g.text, image: g.image,
      author: { "@type": "Organization", name: "CallHomeService" } },
    { "@type": "FAQPage", mainEntity: g.faqs.map(([q, a]) => ({ "@type": "Question", name: q,
      acceptedAnswer: { "@type": "Answer", text: a } })) },
  ]};
  return (
    <section className="section guidepage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <p className="crumb"><Link href="/">Home</Link> / Guides / {g.tag}</p>
      <div className="guidegrid">
        <article className="guidearticle">
          <span className="guidetag">{g.tag} Guide</span>
          <h1>{g.title}</h1>
          <p className="guidemeta">CallHomeService Guides · {g.readTime} · Updated 2026</p>
          <img className="guidehero" src={g.image} alt={`${g.tag} professional at work`} />
          <p className="guidelead">{g.intro}</p>
          <nav className="guidetoc"><h3>In this guide</h3>
            <ol>{g.sections.map(([h], i) => <li key={h}><a href={`#s${i}`}>{h}</a></li>)}</ol></nav>
          {g.sections.map(([h, p], i) => (
            <div key={h} id={`s${i}`} className="guidesection"><h2>{h}</h2><p>{p}</p></div>
          ))}
          <h2>Frequently asked questions</h2>
          {g.faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          <h2>More homeowner guides</h2>
          <div className="grid guides">
            {related.map((r) => (
              <Link key={r.slug} href={`/guides/${r.slug}`} className="card guide">
                <img className="guidecardimg" src={r.image} alt={`${r.tag} guide`} />
                <span className="guidetag">{r.tag}</span><h3>{r.title}</h3><p>{r.text}</p>
                <span className="cardlink">Read guide →</span>
              </Link>
            ))}
          </div>
        </article>
        <aside className="catside">
          {s && <div className="sidecard guidecall">
            <span className="authbadge">✓ AUTHORIZED LINE</span>
            <h3>Need a {s.name} pro?</h3>
            <p>{s.tagline}. Check your ZIP code, then call and talk to a local provider directly.</p>
            <a className="btn amber guidecallbtn" href={tel} data-service={s.name}>Call {s.phone}</a>
            <Link className="cardlink" href={`/${s.slug}`}>Check availability in your area →</Link>
          </div>}
        </aside>
      </div>
    </section>
  );
}
