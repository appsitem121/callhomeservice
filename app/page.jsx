import Link from "next/link";
import { services } from "../lib/services";
import ZipSearch from "../components/ZipSearch";
import PopularServices from "../components/PopularServices";

import { guides } from "../lib/guides";

export default function Home() {
  return (
    <>
      <section className="hero2">
        <div className="hero2grid">
          <div className="hero2copy">
            <p className="eyebrow dark">HOME SERVICES ACROSS THE UNITED STATES</p>
            <h1>The right pro for your home, <span>one call away.</span></h1>
            <p className="sub dark">From a leaking pipe to a full roof replacement, CallHomeService connects you with independent local providers in most US areas. Check your ZIP code and talk to a pro today.</p>
            <ZipSearch />
            <div className="herostats">
              <div><b>10</b><span>home services</span></div>
              <div><b>Most</b><span>US areas covered</span></div>
              <div><b>7 days</b><span>a week support</span></div>
            </div>
          </div>
          <div className="hero2media">
            <img src="/hero.webp" alt="Professional home service technician at a customer's front door" />
            <PopularServices />
          </div>
        </div>
      </section>

      <section className="benefitbar">
        <div><b>✓ No obligation</b><span>Free to call, decide after you hear the price</span></div>
        <div><b>✓ Real people</b><span>Talk directly with a local provider</span></div>
        <div><b>✓ Clear coverage</b><span>ZIP check tells you instantly if we serve you</span></div>
        <div><b>✓ One number per trade</b><span>No directories, no endless searching</span></div>
      </section>

      <section id="services" className="section">
        <p className="eyebrow dark">OUR SERVICES</p>
        <h2>What do you need help with?</h2>
        <p className="lead">Choose a service to see common jobs, check your area, and call directly.</p>
        <div className="grid">
          {services.map((s) => (
            <Link key={s.slug} href={`/${s.slug}`} className="card">
              <span className="cardicon">{s.icon}</span>
              <h3>{s.name}</h3>
              <p>{s.tagline}</p>
              <span className="cardphone">{s.phone}</span>
              <span className="cardlink">Check availability →</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="how" className="section alt">
        <p className="eyebrow dark">HOW IT WORKS</p>
        <h2>Help in three simple steps</h2>
        <div className="steps">
          <div className="step"><b>1</b><h3>Check your ZIP</h3><p>Enter your ZIP code to confirm service is available in your neighborhood.</p></div>
          <div className="step"><b>2</b><h3>Choose your service</h3><p>Pick from 10 home services — plumbing, electrical, HVAC, roofing and more.</p></div>
          <div className="step"><b>3</b><h3>Call & book</h3><p>Speak with a local provider, explain the job, and agree on a time and price.</p></div>
        </div>
      </section>

      <section className="section why">
        <div>
          <p className="eyebrow dark">WHY CALLHOMESERVICE</p>
          <h2>Built for homeowners, not directories</h2>
          <p className="lead">No accounts, no quote forms that go nowhere, no waiting days for callbacks. One clear path from problem to pro.</p>
          <ul className="whylist">
            <li><b>Direct numbers</b> — every service has its own line, answered by providers for that trade.</li>
            <li><b>Honest coverage</b> — if we don't serve your ZIP yet, we say so immediately.</li>
            <li><b>Local first</b> — you're connected with providers who work in your area.</li>
            <li><b>Free to use</b> — calling costs nothing and commits you to nothing.</li>
          </ul>
        </div>
        <div className="whycard">
          <h3>Not sure who to call?</h3>
          <p>Start with your ZIP code. We'll show which services are available where you live, then you pick the one that fits your job.</p>
          <ZipSearch />
        </div>
      </section>

      <section className="section alt">
        <p className="eyebrow dark">HOMEOWNER GUIDES</p>
        <h2>Popular guides & tips</h2>
        <div className="grid guides">
          {guides.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="card guide">
              <img className="guidecardimg" src={g.image} alt={`${g.tag} guide`} />
              <span className="guidetag">{g.tag}</span>
              <h3>{g.title}</h3><p>{g.text}</p>
              <span className="cardlink">Read guide →</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="faq" className="section">
        <p className="eyebrow dark">FAQ</p>
        <h2>Common questions</h2>
        <details><summary>Is CallHomeService available in my area?</summary><p>We cover most of the United States. Enter your ZIP code to check your area instantly.</p></details>
        <details><summary>Does it cost anything to call?</summary><p>Calling is free and there's no obligation. You'll discuss the job and pricing directly with the service provider.</p></details>
        <details><summary>Who will I be talking to?</summary><p>You'll be connected with an independent local service provider who handles your type of job in your area.</p></details>
        <details><summary>What if service isn't available in my ZIP?</summary><p>We'll tell you clearly right away. Coverage keeps growing, so check back soon.</p></details>
      </section>

      <section className="ctabanner">
        <h2>Ready to get it fixed?</h2>
        <p>Check your ZIP code and call a local pro today.</p>
        <a className="callbtn big" href="#services">Choose Your Service</a>
      </section>
    </>
  );
}
