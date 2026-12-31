"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../lib/supabase";
import { services } from "../lib/services";

export default function CallConfirm() {
  const [call, setCall] = useState(null);
  useEffect(() => {
    function handler(e) {
      const a = e.target.closest('a[href^="tel:"]');
      if (!a || a.dataset.confirmed) return;
      e.preventDefault();
      const number = a.getAttribute("href").replace("tel:+1", "").replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3");
      setCall({ href: a.getAttribute("href"), number, service: a.dataset.service || "Home Service" });
    }
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);
  if (!call) return null;
  return createPortal(
    <div className="modalback" onClick={() => setCall(null)}>
      <div className="modal callmodal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modalx" onClick={() => setCall(null)} aria-label="Close">✕</button>
        <p className="modaleyebrow">CALL A SERVICE LINE</p>
        <h2>{call.service}</h2>
        <p className="modalsub">Tap the button to dial the number directly from your phone.</p>
        <div className="connhead">
          <div><p className="modaleyebrow">CALL CONNECTION</p><h3>{call.service}</h3></div>
          <span className="authpill">✓ AUTHORIZED LINE</span>
        </div>
        <div className="connbox">
          <p className="connlabel">SERVICE LINE</p>
          <p className="connnum">{call.number}</p>
          <a className="conncall" data-confirmed="1" href={call.href} onClick={() => {
            const slug = (services.find((x) => x.name === call.service) || {}).slug || null;
            supabase?.from("call_clicks").insert({ service_slug: slug, page: window.location.pathname }).then(() => {});
          }}>Call Now — {call.number}</a>
        </div>
        <p className="connnote">🛡️ This button dials its own number directly — your call is never auto-connected or forwarded to another line. Calls are answered by independent participating providers; CallHomeService connects you and does not perform the work.</p>
        <p className="connnote">ⓘ Ask the provider for their license number, insurance and a written scope before authorizing work.</p>
      </div>
    </div>, document.body);
}
