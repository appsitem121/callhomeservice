"use client";
import { useState } from "react";
import ZipSearch from "./ZipSearch";

export default function HeroCall({ service }) {
  const [checked, setChecked] = useState(false);
  const tel = `tel:+1${service.phone.replace(/\D/g, "")}`;
  return (
    <>
      <ZipSearch service={service} onResult={(r) => setChecked(r.type === "ok")} />
      {!checked && (
        <a className="callbtn big" href={tel} data-service={service.name}>Call {service.phone}</a>
      )}
    </>
  );
}
