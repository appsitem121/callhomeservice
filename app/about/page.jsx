import Link from "next/link";
import { services } from "../../lib/services";

export const metadata = { title: "About Us | CallHomeService",
  description: "CallHomeService connects US homeowners with independent local service providers — check your ZIP code and call a pro directly." };

export default function About() {
  return (
    <section className="section guidepage">
      <p className="crumb"><Link href="/">Home</Link> / About Us</p>
      <span className="guidetag">About CallHomeService</span>
      <h1>The right pro for your home, one call away.</h1>
      <p className="guidelead">CallHomeService is a home services connection platform for homeowners across the United States. We help you reach independent local service providers — quickly, clearly, and without endless searching.</p>
      <div className="aboutstats">
        <div><b>10</b><span>home service categories</span></div>
        <div><b>Most</b><span>US areas covered</span></div>
        <div><b>7 days</b><span>a week, Mon–Sun</span></div>
        <div><b>Free</b><span>to call, no obligation</span></div>
      </div>
      <h2>Who we are</h2>
      <p>When something breaks at home — a washer that will not drain, an AC that stops cooling, a roof that starts leaking — most homeowners do not know which company to trust or even where to start. Directories list hundreds of names, and messages often go unanswered. CallHomeService was built to remove that friction: one clear place, organized by service, where you can check whether help is available in your area and speak to a provider directly.</p>
      <h2>What we do</h2>
      <p>For each of our ten categories — from appliance repair and plumbing to roofing and tree service — we maintain a dedicated service line and a page that explains the jobs covered, typical cost ranges, and practical tips before you call. Enter your ZIP code and we tell you instantly whether service is available near you. If it is, one tap connects you by phone with an independent local provider who handles that type of work.</p>
      <h2>How we work with providers</h2>
      <p>The professionals you speak with are independent service providers, not our employees. They set their own pricing and schedules, and any agreement for work is between you and the provider. That is why we always recommend asking about licensing, insurance, and getting the scope and price in writing before a job begins. CallHomeService may receive compensation for calls made through the site, which keeps the service free for homeowners.</p>
      <h2>How it works</h2>
      <div className="grid guides">
        <article className="card"><span className="cardicon">1</span><h3>Choose your service</h3><p>From appliance repair to roofing, each service has its own page with the jobs covered, typical costs, and helpful guides.</p></article>
        <article className="card"><span className="cardicon">2</span><h3>Check your ZIP code</h3><p>Enter your ZIP code and we will tell you right away whether service is available in your area — no guessing.</p></article>
        <article className="card"><span className="cardicon">3</span><h3>Call and talk directly</h3><p>Call the authorized line for your service and speak with an independent local provider about your job and pricing.</p></article>
      </div>
      <h2>What we cover</h2>
      <p>We connect homeowners across most of the United States with independent providers in ten home service categories:</p>
      <div className="aboutservices">
        {services.map((s) => <Link key={s.slug} href={`/${s.slug}`}>{s.icon} {s.name}</Link>)}
      </div>
      <h2>Our promise</h2>
      <p><b>Clear coverage.</b> If we do not serve your ZIP code, we say so immediately. <b>Real people.</b> You talk directly with the provider who may do the work. <b>No obligation.</b> Calling is free — you decide after you hear the price. We always recommend asking your provider about licensing, insurance, and a written scope of work before any job begins.</p>
      <p>CallHomeService connects homeowners with independent service providers and may receive compensation for calls. Service availability varies by area.</p>
      <div className="guidecta"><h3>Ready to get started?</h3>
        <p>Browse our services or check availability in your area.</p>
        <Link className="btn amber" href="/services">Browse services</Link>{" "}
        <Link className="btn" href="/contact">Contact us</Link></div>
    </section>
  );
}
