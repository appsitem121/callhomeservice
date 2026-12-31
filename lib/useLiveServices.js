"use client";
import { useEffect, useState } from "react";
import { services as seed } from "./services";
import { supabase } from "./supabase";

// Public site reads the admin-controlled fields (phone, visible, number on/off)
// from Supabase, falling back to the built-in list so the design never breaks.
export function useLiveServices() {
  const [services, setServices] = useState(
    seed.map((s) => ({ ...s, visible: true, numberOn: true }))
  );
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("services")
      .select("slug,name,phone,visible,number_on,sort_order")
      .order("sort_order")
      .then(({ data }) => {
        if (!data?.length) return;
        setServices(
          seed.map((s) => {
            const live = data.find((d) => d.slug === s.slug);
            return live
              ? { ...s, name: live.name || s.name, phone: live.phone || s.phone, visible: live.visible !== false, numberOn: live.number_on !== false }
              : { ...s, visible: false, numberOn: false };
          })
        );
      });
  }, []);
  return services;
}
