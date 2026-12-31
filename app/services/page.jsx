import ServiceDirectory from "../../components/ServiceDirectory";
export const metadata = { title: "All Home Services — CallHomeService", description: "Every CallHomeService line in one place. Search, check your ZIP code, and call a local pro." };
export default function ServicesPage() {
  return (
    <>
      <section className="cathero">
        <div style={{ maxWidth: "var(--container)", margin: "0 auto" }}>
          <p className="crumb dark"><a href="/">Home</a> / Services</p>
          <p className="eyebrowpill">⌂ SERVICE DIRECTORY</p>
          <h1>Every home service, in one organized place</h1>
          <p className="sub dark" style={{ maxWidth: 640 }}>Search for what you need. Each service page explains what the work involves, what it typically costs, and shows the call line for that service.</p>
        </div>
      </section>
      <section className="section"><ServiceDirectory /></section>
    </>
  );
}
