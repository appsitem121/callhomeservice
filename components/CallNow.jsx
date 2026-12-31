"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLiveServices } from "../lib/useLiveServices";

export default function CallNow() {
  const [open, setOpen] = useState(false);
  const services = useLiveServices().filter((s) => s.visible && s.numberOn);
  const [selected, setSelected] = useState(null);
  function close() { setOpen(false); setSelected(null); }
  return (
    <>
      <button className="headercall" onClick={() => setOpen(true)}>Call Now</button>
      {open && createPortal(
        <div className="modalback" onClick={close}>
          <div className="modal callmodal listmodal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Choose your service">
            <button className="modalx" onClick={close} aria-label="Close">✕</button>
            {!selected ? (
              <>
                <p className="modaleyebrow">CALL A SERVICE LINE</p>
                <h2>Choose the service you need</h2>
                <p className="modalsub">Select a service to reveal its call connection.</p>
                <div className="servicelist">
                  {services.map((s) => (
                    <button key={s.slug} className="serviceitem" onClick={() => setSelected(s)}>
                      <span className="serviceicon">{s.icon}</span>
                      <span className="servicetext"><b>{s.name}</b><small>{s.tagline}</small></span>
                      <span className="chev">→</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="modaleyebrow">CALL A SERVICE LINE</p>
                <h2>{selected.name}</h2>
                <p className="modalsub">Tap the button to dial the number directly from your phone.</p>
                <div className="connhead">
                  <div><p className="modaleyebrow">CALL CONNECTION</p><h3>{selected.name}</h3></div>
                  <span className="authpill">✓ AUTHORIZED LINE</span>
                </div>
                <div className="connbox">
                  <p className="connlabel">SERVICE LINE</p>
                  <p className="connnum">{selected.phone}</p>
                  <a className="conncall" data-confirmed="1" href={`tel:+1${selected.phone.replace(/\D/g, "")}`}>Call Now — {selected.phone}</a>
                </div>
                <p className="connnote">🛡️ This button dials its own number directly — your call is never auto-connected or forwarded to another line. Calls are answered by independent participating providers; CallHomeService connects you and does not perform the work.</p>
                <p className="connnote">ⓘ Ask the provider for their license number, insurance and a written scope before authorizing work.</p>
                <div className="connfoot">
                  <button className="choosebtn" onClick={() => setSelected(null)}>← Choose another service</button>
                  <Link href={`/${selected.slug}`} onClick={close}>Read about {selected.short.toLowerCase()} →</Link>
                </div>
              </>
            )}
          </div>
        </div>, document.body)}
    </>
  );
}
