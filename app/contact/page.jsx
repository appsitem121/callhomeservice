import Link from "next/link";
import { services } from "../../lib/services";
import ContactForm from "../../components/ContactForm";

export const metadata = { title: "Contact Us | CallHomeService",
  description: "Contact CallHomeService by email, or call a service line directly for help with your home." };

export default function Contact() {
  return (
    <section className="section guidepage">
      <p className="crumb"><Link href="/">Home</Link> / Contact</p>
      <span className="guidetag">Contact</span>
      <h1>Talk to our team</h1>
      <p className="guidelead">Questions about a service, your area, or this website? Send us a message — or, for help with a job at home, call a service line below and talk to a local pro directly.</p>
      <div className="guidegrid">
        <div>
          <ContactForm />
          <p>Email us anytime at <a href="mailto:support@callhomeservice.com">support@callhomeservice.com</a>. We are available Mon–Sun.</p>
        </div>
        <aside className="catside">
          <div className="sidecard">
            <h3>Service lines</h3>
            <nav className="sidelist">
              {services.map((s) => (
                <a key={s.slug} href={`tel:+1${s.phone.replace(/\D/g, "")}`} data-service={s.name}>
                  <span>{s.icon} {s.name}</span><b>{s.phone}</b>
                </a>
              ))}
            </nav>
            <p>Not sure if we cover your area? <Link href="/services">Check your ZIP code first →</Link></p>
          </div>
        </aside>
      </div>
    </section>
  );
}
