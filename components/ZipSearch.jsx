"use client";
import { useState } from "react";
import { isCovered } from "../lib/services";

export default function ZipSearch({ service, onResult }) {
  const [zip, setZip] = useState("");
  const [result, setResult] = useState(null);
  function check(e) {
    e.preventDefault();
    const covered = isCovered(zip.trim());
    let r;
    if (covered === null) r = { type: "error", msg: "Please enter a valid 5-digit ZIP code." };
    else if (covered) r = { type: "ok", msg: `Good news — service is available in ${zip.trim()}.` };
    else r = { type: "no", msg: `Sorry, service isn't available in ${zip.trim()} yet.` };
    setResult(r);
    if (onResult) onResult(r);
  }
  return (
    <div className="zipbox">
      <form onSubmit={check} className="zipform">
        <label htmlFor={service ? `zip-${service.slug}` : "zip-home"}>Check availability in your area</label>
        <div className="ziprrow">
          <input id={service ? `zip-${service.slug}` : "zip-home"} inputMode="numeric" maxLength={5}
            placeholder="Enter ZIP code" value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))} />
          <button type="submit">Check</button>
        </div>
      </form>
      {result && (
        <div className={`zipresult ${result.type}`} role="status">
          <p>{result.msg}</p>
          {result.type === "ok" && service && service.numberOn !== false && (
            <a className="callbtn" data-service={service.name} href={`tel:+1${service.phone.replace(/\D/g, "")}`}>Call {service.phone}</a>
          )}
          {result.type === "ok" && !service && <p className="hint">Pick a service below to call a local pro.</p>}
        </div>
      )}
    </div>
  );
}
