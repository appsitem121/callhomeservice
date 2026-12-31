"use client";
import { useState } from "react";
import Link from "next/link";
import { services } from "../lib/services";

export default function PopularServices() {
  const [open, setOpen] = useState(false);
  const shown = open ? services : services.slice(0, 4);
  return (
    <div className="popularcard">
      <h3>POPULAR SERVICES</h3>
      {shown.map((s) => (
        <Link key={s.slug} href={`/${s.slug}`} className="popularitem">
          <span>{s.icon} {s.name}</span><span className="popularnum">{s.phone}</span>
        </Link>
      ))}
      <button type="button" className="seemorebtn" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? "See less ↑" : "See more services ↓"}
      </button>
    </div>
  );
}
