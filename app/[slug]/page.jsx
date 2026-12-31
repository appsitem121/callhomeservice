import Link from "next/link";
import { notFound } from "next/navigation";
import { services } from "../../lib/services";
import { contentFor } from "../../lib/content";
import ZipSearch from "../../components/ZipSearch";
import HeroCall from "../../components/HeroCall";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}
export function generateMetadata({ params }) {
  const s = services.find((x) => x.slug === params.slug);
  if (!s) return {};
  return { title: `${s.name} Near You — CallHomeService`, description: `${s.tagline}. Check your ZIP code and call ${s.phone}.` };
}

export default function ServicePage({ params }) {
  const s = services.find((x) => x.slug === params.slug);
  if (!s) notFound();
  const c = contentFor(s);
  const tel = `tel:+1${s.phone.replace(/\D/g, "")}`;
  return (
    <>
      <section className="cathero">
        <div className="catgrid">
          <div>
            <p className="crumb dark"><Link href="/">Home</Link> / Services / {s.name}</p>
            <p className="eyebrowpill">⌂ HOME SERVICE</p>
            <h1>{s.name}</h1>
            <p className="sub dark">{s.tagline}. Check your ZIP code, then call to speak with a local pro.</p>
            <HeroCall service={s} />
            <div className="trustrow dark"><span>✓ Free to call</span><span>✓ No obligation</span><span>✓ Most US areas</span></div>
          </div>
          <div className="catmedia">
            <img src={c.image} alt={`${s.name} professional at work`} />
            <a className="catbadge" href={tel} data-service={s.name}><span className="authpill">✓ AUTHORIZED LINE</span><b>{s.phone}</b></a>
          </div>
        </div>
      </section>

      <section className="catlayout">
        <article className="catmain">
          {c.intro.map((p, i) => <p key={i} className={i === 0 ? "articlelead" : ""}>{p}</p>)}

          <h2>Common {s.short.toLowerCase()} problems</h2>
          {c.problems.map((p) => (
            <div key={p.title} className="problem">
              <h3>{p.title}</h3><p>{p.text}</p>
            </div>
          ))}

          <h2>What it typically costs</h2>
          <table className="costtable">
            <tbody>{c.costs.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody>
          </table>
          <p className="costnote">{c.costNote}</p>

          <h2>How it works</h2>
          <div className="steps">
            <div className="step"><b>1</b><h3>Check your ZIP</h3><p>Confirm service is available in your neighborhood.</p></div>
            <div className="step"><b>2</b><h3>Call the line</h3><p>Explain the job and hear your options and pricing.</p></div>
            <div className="step"><b>3</b><h3>Book the visit</h3><p>Agree on a time that works for you. No obligation.</p></div>
          </div>

          <h2>Before you call — quick tips</h2>
          <ul className="whylist">{c.tips.map((t) => <li key={t}>{t}</li>)}</ul>

          <h2>{s.name} questions</h2>
          {c.faqs.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </article>

        <aside className="catside">
          <div className="sidecard callcard">
            <p className="modaleyebrow">CALL CONNECTION</p>
            <div className="connhead"><h3>{s.name}</h3><span className="authpill">✓ AUTHORIZED</span></div>
            <div className="connbox">
              <p className="connlabel">SERVICE LINE</p>
              <p className="connnum">{s.phone}</p>
              <a className="conncall" href={tel} data-service={s.name}>Call Now — {s.phone}</a>
            </div>
            <p className="connnote">Free to call · No obligation · Mon–Sun</p>
          </div>

          <div className="sidecard">
            <h3>Check your area</h3>
            <ZipSearch service={s} />
          </div>

          <div className="sidecard">
            <h3>Other services</h3>
            <nav className="sidelist">
              {services.filter((x) => x.slug !== s.slug).map((x) => (
                <Link key={x.slug} href={`/${x.slug}`}><span>{x.icon} {x.name}</span><span>→</span></Link>
              ))}
            </nav>
          </div>

          <div className="sidecard">
            <h3>Popular guides</h3>
            <nav className="sidelist">
              <a href="#"><span>How much does a plumber cost?</span><span>→</span></a>
              <a href="#"><span>AC not cooling? 7 checks first</span><span>→</span></a>
              <a href="#"><span>Repair or replace your roof?</span><span>→</span></a>
            </nav>
          </div>
        </aside>
      </section>
    </>
  );
}
