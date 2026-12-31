import "./globals.css";
import Link from "next/link";
import { services } from "../lib/services";
import ThemeToggle from "../components/ThemeToggle";
import CallNow from "../components/CallNow";
import CallConfirm from "../components/CallConfirm";
import Nav from "../components/Nav";
import Chrome from "../components/Chrome";

export const metadata = {
  title: "CallHomeService — Home Services Across the United States",
  description: "Find trusted local pros for plumbing, electrical, HVAC, roofing and more. Check your ZIP code and call directly.",
  icons: { icon: "/favicon.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Chrome
          header={<>
        <div className="topbar"><span>Home services across the <b>United States</b></span><span>Mon–Sun · Talk to a local pro today</span></div>
        <header className="header">
          <Link href="/" className="brand"><img src="/icon-512.png" alt="" /><span className="brandtext">Call<b>Home</b>Service</span></Link>
          <Nav />
          <div className="headerright"><CallNow /><ThemeToggle /></div>
        </header>
          </>}
          footer={<>
        <CallConfirm />
        <footer className="footer">
          <div className="footgrid">
            <div>
              <Link href="/" className="brand footbrand" aria-label="CallHomeService home"><img src="/icon-512.png" alt="" /><span className="brandtext">Call<b>Home</b>Service</span></Link>
              <p>Home services across the United States. Check your ZIP code, pick a service, and call a local pro directly.</p>
            </div>
            <div>
              <h4>Services</h4>
              {services.slice(0, 5).map((s) => <Link key={s.slug} href={`/${s.slug}`}>{s.name}</Link>)}
            </div>
            <div>
              <h4>More Services</h4>
              {services.slice(5).map((s) => <Link key={s.slug} href={`/${s.slug}`}>{s.name}</Link>)}
            </div>
            <div>
              <h4>Company</h4>
              <Link href="/#how">How It Works</Link>
              <Link href="/#faq">FAQ</Link>
              <Link href="/about">About Us</Link>
              <Link href="/contact">Contact</Link>
              <a href="mailto:support@callhomeservice.com">support@callhomeservice.com</a>
            </div>
          </div>
          <p className="disclosure">CallHomeService connects homeowners with independent service providers and may receive compensation for calls. Service availability varies by area.</p>
          <p className="copy">© {new Date().getFullYear()} CallHomeService.com</p>
        </footer>
          </>}
        >{children}</Chrome>
      </body>
    </html>
  );
}
