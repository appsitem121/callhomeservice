"use client";
import { useState } from "react";
import Link from "next/link";
import { useLiveServices } from "../lib/useLiveServices";

export default function ServiceDirectory() {
  const [q, setQ] = useState("");
  const services = useLiveServices().filter((s) => s.visible);
  const list = services.filter((s) =>
    (s.name + " " + s.tagline + " " + s.jobs.join(" ")).toLowerCase().includes(q.toLowerCase())
  );
  return (
    <>
      <div className="dirsearch">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search services, e.g. leak, roof, panel…" aria-label="Search services" />
        <p>{list.length} service{list.length !== 1 ? "s" : ""} available</p>
      </div>
      <div className="cards">
        {list.map((s) => (
          <Link key={s.slug} href={`/${s.slug}`} className="card">
            <span className="cardicon">{s.icon}</span>
            <h3>{s.name}</h3><p>{s.tagline}</p>
            <b className="cardphone">{s.phone}</b>
            <span className="cardlink">Check availability →</span>
          </Link>
        ))}
        {list.length === 0 && <p className="lead">No service matches “{q}”. Try another word, or call any line and ask.</p>}
      </div>
    </>
  );
}
