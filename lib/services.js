export const services = [
  { slug: "appliance", name: "Appliance Repair", short: "Appliance", phone: "888-560-3029", icon: "🧺", tagline: "Washer, dryer, oven, stove, cooktop and freezer repair", jobs: ["Washer repair", "Dryer repair", "Washer / dryer repair", "Oven repair", "Stove & cooktop repair", "Freezer repair"] },
  { slug: "electrical", name: "Electrical", short: "Electrical", phone: "888-925-0361", icon: "⚡", tagline: "Electricians for repairs, panels and lighting", jobs: ["Power outages & breakers", "Panel upgrades", "Lighting & ceiling fans", "Outlets & switches", "Wiring & safety checks"] },
  { slug: "hvac", name: "HVAC", short: "HVAC", phone: "888-391-0143", icon: "❄️", tagline: "Heating and air conditioning repair & installation", jobs: ["AC not cooling", "Furnace repair", "Heat pump service", "Thermostat issues", "Seasonal tune-ups"] },
  { slug: "plumbing", name: "Plumbing", short: "Plumbing", phone: "888-861-2884", icon: "🔧", tagline: "Plumbers for leaks, drains, water heaters and more", jobs: ["Leak detection & repair", "Drain cleaning", "Water heater repair", "Toilet & faucet repair", "Sewer line issues"] },
  { slug: "garage-door", name: "Garage Door", short: "Garage Door", phone: "888-714-0941", icon: "🚪", tagline: "Garage door and opener repair, installation and maintenance", jobs: ["Garage door repair", "Garage door installation", "Opener repair", "Opener installation", "Garage door maintenance"] },
  { slug: "gutters", name: "Gutters", short: "Gutters", phone: "888-729-0842", icon: "🏠", tagline: "Gutter installation, repair, cleaning and downspouts — all types", jobs: ["Gutter installation", "Gutter repair", "Gutter cleaning", "Downspout installation", "Seamless metal gutters", "PVC, copper & aluminum gutters"] },
  { slug: "remodeling", name: "Bathroom & Kitchen Remodeling", short: "Remodeling", phone: "888-884-4234", icon: "🛁", tagline: "Bathroom and kitchen remodeling pros", jobs: ["Bathroom remodels", "Kitchen remodels", "Shower & tub updates", "Cabinets & counters", "Flooring & tile"] },
  { slug: "roofing", name: "Roofing", short: "Roofing", phone: "888-863-0629", icon: "🏡", tagline: "Roofing contractors for repair, replacement and installation", jobs: ["Roof repair", "Roof replacement", "Roof installation", "Roofing contractors"] },
  { slug: "tree-service", name: "Tree Service", short: "Tree Service", phone: "888-835-0252", icon: "🌳", tagline: "Tree removal, trimming, stump grinding and emergency service", jobs: ["Tree removal", "Emergency tree removal", "Tree & bush trimming", "Stump removal & grinding", "Tree planting", "Tree cabling"] },
  { slug: "windows", name: "Windows", short: "Windows", phone: "888-353-0358", icon: "🪟", tagline: "Window replacement and installation services", jobs: ["Window replacement", "Window installation", "Energy-efficient windows", "Bay & picture windows"] },
];

// Placeholder coverage until Lokman provides the real ZIP list.
// TODO: replace with Supabase ZIP coverage lookup.
const EXCLUDED_PREFIXES = ["006", "007", "008", "009", "969", "967", "995", "996", "997", "998", "999"];
export function isCovered(zip) {
  if (!/^\d{5}$/.test(zip)) return null;
  return !EXCLUDED_PREFIXES.some((p) => zip.startsWith(p));
}
