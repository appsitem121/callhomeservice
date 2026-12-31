"use client";
import { useState } from "react";
import ZipSearch from "./ZipSearch";
import { useLiveServices } from "../lib/useLiveServices";

export default function HeroCall({ service: seedService }) {
  const live = useLiveServices().find((s) => s.slug === seedService.slug);
  const service = live ? { ...seedService, phone: live.phone, numberOn: live.numberOn } : seedService;
  const [checked, setChecked] = useState(false);
  const tel = `tel:+1${service.phone.replace(/\D/g, "")}`;
  return (
    <>
      <ZipSearch service={service} onResult={(r) => setChecked(r.type === "ok")} />
      {!checked && service.numberOn !== false && (
        <a className="callbtn big" href={tel} data-service={service.name}>Call {service.phone}</a>
      )}
    </>
  );
}
