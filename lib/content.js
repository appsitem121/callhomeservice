// Rich per-category content. Appliance is fully written; others use the
// structured template below until their own posts are written in admin.
export const applianceContent = {
  image: "/appliance.webp",
  intro: [
    "When a washer floods the laundry room or an oven stops heating, you don't have days to wait. CallHomeService connects you with independent appliance repair providers for major home appliances — washer, dryer, oven, stove, cooktop and freezer — in most US areas. One call, and you can explain the problem, hear the likely cost, and book a visit.",
    "Providers handle most major brands and both gas and electric models. Whether it's a same-day emergency or a repair you've been putting off, start by checking your ZIP code above, then call the appliance line.",
  ],
  problems: [
    { title: "Freezer not freezing", text: "Frost build-up, warm temperatures, or a compressor that never stops running. Common causes include dirty condenser coils, a failed evaporator fan, or a refrigerant issue that needs a technician." },
    { title: "Washer won't drain or spin", text: "Standing water after a cycle usually points to a clogged drain pump, a blocked hose, or a lid-switch fault. Unplug the machine and avoid forcing the door." },
    { title: "Dryer not heating", text: "Clothes coming out damp after a full cycle often mean a blown thermal fuse, a failed heating element, or a vent blocked with lint — the last one is also a fire risk." },
    { title: "Oven & stove problems", text: "Igniters that click without lighting, uneven baking temperatures, or burners that won't turn on. Gas smells should always be treated as urgent — leave and call your gas utility first." },
    { title: "Stove & cooktop problems", text: "Burners that won't ignite, uneven heating, or a cooktop that won't turn on. Igniters, heating elements and control boards are the usual suspects." },
  ],
  costs: [
    ["Service call / diagnostic visit", "$75 – $150 (often applied to the repair)"],
    ["Freezer repair", "$200 – $450 typical"],
    ["Washer / dryer repair", "$150 – $400 typical"],
    ["Oven / stove repair", "$150 – $350 typical"],
    ["Stove / cooktop repair", "$150 – $350 typical"],
  ],
  costNote: "Final pricing depends on the brand, part and labor involved. Ask for the total before work begins — a good provider will explain it clearly.",
  tips: [
    "Check the simple things first: power, breaker, water valves and door seals.",
    "Note the model number (usually inside the door) before you call — it speeds everything up.",
    "Ask whether the diagnostic fee is applied toward the repair.",
    "Get the warranty on parts and labor in writing.",
    "If the repair costs more than half the price of a new appliance, ask about replacement instead.",
  ],
  faqs: [
    { q: "How fast can an appliance technician come out?", a: "It depends on your area and the job. Many providers offer same-day or next-day appointments — ask when you call." },
    { q: "Which brands do providers service?", a: "Most major brands, including GE, Whirlpool, Samsung, LG, Frigidaire, Bosch and Maytag. Mention your brand and model when you call." },
    { q: "Is it worth repairing an old appliance?", a: "A common rule: if the repair is under half the cost of a new unit and the appliance is under 8–10 years old, repair usually makes sense. The technician can advise after diagnosis." },
    { q: "Do repairs come with a warranty?", a: "Warranty terms vary by provider. Ask about parts and labor coverage before authorizing the work." },
  ],
};

export function templateContent(s) {
  return {
    image: `/services/${s.slug}.webp`,
    intro: [
      `Looking for ${s.name.toLowerCase()} help near you? CallHomeService connects you with independent local providers in most US areas. Check your ZIP code above, then call the ${s.short.toLowerCase()} line to explain your job and book a visit.`,
      `${s.tagline}. One call is all it takes — no accounts, no waiting for callbacks, and no obligation to hire.`,
    ],
    problems: s.jobs.map((j) => ({ title: j, text: `A common reason homeowners call. A local provider can diagnose the issue, explain your options, and quote the work before anything begins.` })),
    costs: [["Service call / estimate", "Ask when you call — often free or applied to the job"], ["Typical job", "Depends on scope, materials and access"]],
    costNote: "Final pricing depends on the job. Ask for the total in writing before work begins.",
    tips: [
      "Describe the problem clearly when you call — photos help if asked.",
      "Ask about licensing and insurance for your state.",
      "Get the scope and total price in writing before authorizing work.",
      "Ask about warranty on parts and labor.",
    ],
    faqs: [
      { q: `How fast can a ${s.short.toLowerCase()} pro come out?`, a: "It depends on your area and the job. Many providers offer same-day or next-day appointments — ask when you call." },
      { q: "How much will it cost?", a: "Pricing depends on the job. The provider will explain costs before work begins, so you can decide with no obligation." },
      { q: "Who will I be talking to?", a: "An independent local service provider who handles this type of work in your area." },
    ],
  };
}

export function contentFor(s) {
  return s.slug === "appliance" ? applianceContent : templateContent(s);
}
