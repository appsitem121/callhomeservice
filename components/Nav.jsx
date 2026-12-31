"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLiveServices } from "../lib/useLiveServices";
import CallNow from "./CallNow";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const services = useLiveServices().filter((s) => s.visible);
  const [svcOpen, setSvcOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  function toggleDark() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("chs-theme", next);
    setDark(!dark);
  }
  const close = () => setOpen(false);
  return (
    <>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/services">Services</Link>
        <Link href="/#how">How It Works</Link>
        <Link href="/#faq">FAQ</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <button className="hamburger" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
      {typeof document !== "undefined" && createPortal(<>
      {open && <div className="drawerback" onClick={close} />}
      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open}>
        <div className="drawerhead">
          <div className="brand"><img src="/icon-512.png" alt="" /><span className="brandtext">Call<b>Home</b>Service</span></div>
          <button className="drawerx" onClick={close} aria-label="Close menu">✕</button>
        </div>
        <nav className="drawernav">
          <Link href="/" onClick={close}>Home</Link>
          <button className="drawersvc" onClick={() => setSvcOpen(!svcOpen)}>
            Services <span>{svcOpen ? "▴" : "▾"}</span>
          </button>
          {svcOpen && (
            <div className="drawersvclist">
              <Link href="/services" onClick={close}>All services</Link>
              {services.map((s) => (
                <Link key={s.slug} href={`/${s.slug}`} onClick={close}>{s.icon} {s.name}</Link>
              ))}
            </div>
          )}
          <Link href="/#how" onClick={close}>How It Works</Link>
          <Link href="/#faq" onClick={close}>FAQ</Link>
          <Link href="/about" onClick={close}>About Us</Link>
          <Link href="/contact" onClick={close}>Contact</Link>
        </nav>
        <button className="darkrow" onClick={toggleDark}>
          <span>🌙 Dark mode</span>
          <span className={`switch ${dark ? "on" : ""}`}><i /></span>
        </button>
        <div className="drawercall" onClick={close}><CallNow /></div>
        <div className="drawercontact">
          <p>TALK TO OUR TEAM</p>
          <a href="mailto:support@callhomeservice.com">✉️ support@callhomeservice.com</a>
          <span>Mon–Sun · Talk to a local pro today</span>
        </div>
      </aside>
      </>, document.body)}
    </>
  );
}
