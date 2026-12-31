"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { services as seed } from "../../lib/services";
import { guides } from "../../lib/guides";

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [authError, setAuthError] = useState("");
  useEffect(() => { supabase?.auth.getSession().then(({ data }) => setLoggedIn(!!data.session)); }, []);
  useEffect(() => {
    if (!loggedIn || !supabase) return;
    supabase.from("services").select("*").order("sort_order").then(({ data }) => {
      if (data?.length) setServices(data.map((s) => ({ slug: s.slug, name: s.name, phone: s.phone, icon: s.icon || "⌂", visible: s.visible, numberOn: s.number_on })));
    });
  }, [loggedIn]);
  const signIn = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (!supabase) { setLoggedIn(true); return; }
    const { error } = await supabase.auth.signInWithPassword({ email: fd.get("email"), password: fd.get("password") });
    if (error) setAuthError(error.message); else setLoggedIn(true);
  };
  const [tab, setTab] = useState("dash");
  const [range, setRange] = useState(7);
  const [clicks, setClicks] = useState([]);
  useEffect(() => {
    if (!loggedIn || !supabase) return;
    supabase.from("call_clicks").select("service_slug,created_at").order("created_at", { ascending: false }).limit(1000)
      .then(({ data }) => { if (data) setClicks(data); });
  }, [loggedIn]);
  const [services, setServices] = useState(seed.map((s) => ({ ...s, visible: true, numberOn: true })));
  const toggle = async (slug, key) => {
    const cur = services.find((s) => s.slug === slug);
    setServices((xs) => xs.map((s) => s.slug === slug ? { ...s, [key]: !s[key] } : s));
    if (supabase && cur) await supabase.from("services").update({ [key === "visible" ? "visible" : "number_on"]: !cur[key] }).eq("slug", slug);
  };

  if (!loggedIn) return (
    <section className="adminlogin">
      <form className="adminlogincard" onSubmit={signIn}>
        <img src="/icon-512.png" alt="" />
        <h1>Call<b>Home</b>Service Admin</h1>
        <p>Sign in to manage your website.</p>
        <label>Email<input name="email" type="email" required placeholder="you@example.com" /></label>
        <label>Password<input name="password" type="password" required placeholder="••••••••" /></label>
        <button className="btn amber" type="submit">Sign in</button>
        {authError && <small style={{color:"#b3261e"}}>{authError}</small>}
      </form>
    </section>
  );

  const groups = [
    ["Overview", [["dash", "▦ Dashboard"]]],
    ["Directory", [["cats", "☰ Services & Numbers"], ["zips", "◎ ZIP Coverage"]]],
    ["Content", [["blog", "✎ Blog / Guides"], ["pages", "▤ Pages & SEO"]]],
    ["Configuration", [["settings", "⚙ Website Settings"]]],
  ];
  const titles = { dash: "Dashboard", cats: "Services & Numbers", zips: "ZIP Coverage", blog: "Blog / Guides", pages: "Pages & SEO", settings: "Website Settings" };
  const since = Date.now() - range * 864e5;
  const rangeClicks = clicks.filter((c) => new Date(c.created_at).getTime() >= since);
  const clicksFor = (slug) => rangeClicks.filter((c) => c.service_slug === slug).length;
  const maxClicks = Math.max(1, ...services.map((x) => clicksFor(x.slug)));
  const liveServices = services.filter((x) => x.visible).length;
  const liveNumbers = services.filter((x) => x.visible && x.numberOn).length;
  const days = Array.from({ length: Math.min(range, 30) }, (_, i) => {
    const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - (Math.min(range,30)-1-i));
    return { label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
             n: clicks.filter((c) => new Date(c.created_at).toDateString() === d.toDateString()).length };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.n));
  const points = days.map((d, i) => (i/(Math.max(1,days.length-1))*620+10) + "," + (160 - d.n/maxDay*130)).join(" ");
  const clicksSince = (d) => clicks.filter((c) => Date.now() - new Date(c.created_at).getTime() < d*864e5).length;
  return (
    <div className="adminlayout">
      <aside className="adminside">
        <div className="adminbrand"><img src="/icon-512.png" alt="" /><span>Call<b>Home</b>Service<small>ADMIN CONSOLE</small></span></div>
        <nav>{groups.map(([g, items]) => (
          <div key={g}><p className="admingroup">{g}</p>
            {items.map(([id, label]) => (
              <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>
        ))}</nav>
        <a className="adminview" href="/" target="_blank" rel="noreferrer">↗ View public site</a>
        <button className="adminlogout" onClick={async () => { await supabase?.auth.signOut(); setLoggedIn(false); }}>Sign out</button>
      </aside>
      <main className="adminmain">
        <div className="admintop">
          <div><small>ADMIN</small><b>{titles[tab]}</b></div>
          <div className="admintopright"><span className="adminlive">● LIVE DATA</span><span className="adminowner"><img src="/icon-512.png" alt="" />CallHomeService<small>Owner</small></span></div>
        </div>
        {tab === "dash" && <>
          <div className="adminhead"><div><h1>Dashboard</h1><p className="adminsub">Directory health, call performance and traffic at a glance.</p></div>
            <div className="adminrange">{[7,14,30,90].map((d) => <button key={d} className={range===d?"on":""} onClick={() => setRange(d)}>{d} days</button>)}</div></div>
          <div className="admincards">
            <div className="admincard"><small>VISITORS · {range}D</small><b>—</b><span>Connect analytics to see live visitors</span></div>
            <div className="admincard"><small>CALL CLICKS · {range}D</small><b>{rangeClicks.length}</b><span>Recorded call-button clicks</span></div>
            <div className="admincard"><small>SERVICES LIVE</small><b>{liveServices}/{services.length}</b><span>Published service categories</span></div>
            <div className="admincard"><small>NUMBERS ACTIVE</small><b>{liveNumbers}/{services.length}</b><span>Call lines switched on</span></div>
          </div>
          <div className="admingrid">
            <div className="adminpanel"><h3>Call clicks</h3><p className="adminsub">Daily recorded call-button clicks over the last {Math.min(range,30)} days.</p>
              <svg viewBox="0 0 640 185" className="adminchart" role="img" aria-label="Call clicks chart">
                <polyline points={points} fill="none" stroke="#0b5563" strokeWidth="3" strokeLinejoin="round" />
                {days.map((d,i) => (i % Math.ceil(days.length/7) === 0 || i === days.length-1) &&
                  <text key={i} x={i/(Math.max(1,days.length-1))*620+10} y="182" textAnchor="middle" fontSize="11" fill="#5b6b72">{d.label}</text>)}
              </svg>
              {rangeClicks.length === 0 && <p className="adminsub">No clicks recorded yet — the line fills in as visitors tap call buttons.</p>}
            </div>
            <div className="adminpanel"><h3>Traffic snapshot</h3><p className="adminsub">Call clicks today, this week and this month.</p>
              {[["Today", clicksSince(1)], ["Last 7 days", clicksSince(7)], ["Last 30 days", clicksSince(30)]].map(([label, n]) =>
                <div key={label} className="adminsnap"><span>{label}</span><b>{n}</b><small>call clicks</small></div>)}
              <p className="adminsub" style={{marginTop:14}}>Visitor counts appear here once analytics is connected in Website Settings.</p>
            </div>
          </div>
          <div className="admingrid">
            <div className="adminpanel"><h3>Call tracking numbers</h3><p className="adminsub">Clicks per published line, last {range} days.</p>
              {services.map((x) => <div key={x.slug} className="adminbar"><span>{x.phone} · {x.name}</span><b>{clicksFor(x.slug)}</b>
                <i><em style={{width: Math.max(2, clicksFor(x.slug)/maxClicks*100) + "%"}} /></i></div>)}
            </div>
            <div className="adminpanel"><h3>Directory health</h3><p className="adminsub">Live mapping from your website data.</p>
              <div className="adminhealth">
                <div><small>SERVICES</small><b>{liveServices}/{services.length}</b><span>published</span></div>
                <div><small>NUMBERS</small><b>{liveNumbers}/{services.length}</b><span>active</span></div>
                <div><small>HIDDEN</small><b>{services.length-liveServices}</b><span>services switched off</span></div>
                <div><small>NUMBER OFF</small><b>{services.filter((x)=>!x.numberOn).length}</b><span>lines switched off</span></div>
              </div>
              <h3 style={{marginTop:22}}>Recent leads</h3><p className="adminsub">No leads yet — contact-form enquiries will appear here once lead storage is connected.</p>
            </div>
          </div>
          <div className="admingrid">
            <div className="adminpanel"><h3>Service performance</h3><p className="adminsub">Call clicks per service, last {range} days.</p>
              {[...services].sort((a,b) => clicksFor(b.slug)-clicksFor(a.slug)).map((x) =>
                <div key={x.slug} className="adminbar"><span>{x.name}</span><b>{clicksFor(x.slug)}</b>
                  <i><em style={{width: Math.max(2, clicksFor(x.slug)/maxClicks*100) + "%", background:"#f59e0b"}} /></i></div>)}
            </div>
            <div className="adminpanel"><h3>Activity</h3><p className="adminsub">Latest admin actions.</p>
              <div className="adminsnap"><span>Signed in as Owner</span><small>this session</small></div>
              <div className="adminsnap"><span>{liveServices} of {services.length} services published</span><small>directory</small></div>
              <div className="adminsnap"><span>{clicks.length} call clicks recorded in total</span><small>tracking</small></div>
            </div>
          </div>
        </>}
        {tab === "cats" && <>
          <h1>Categories & Numbers</h1><p className="adminsub">Turn a category or number on/off — saved to Supabase in the next step.</p>
          <div className="adminpanel"><table className="admintable"><thead>
            <tr><th>Category</th><th>Call number</th><th>Visible</th><th>Number on</th></tr></thead><tbody>
            {services.map((s) => <tr key={s.slug}><td><b>{s.icon} {s.name}</b></td><td>{s.phone}</td>
              <td><input type="checkbox" className="adminswitch" checked={s.visible} onChange={() => toggle(s.slug, "visible")} /></td>
              <td><input type="checkbox" className="adminswitch" checked={s.numberOn} onChange={() => toggle(s.slug, "numberOn")} /></td></tr>)}
          </tbody></table></div>
        </>}
        {tab === "zips" && <>
          <h1>ZIP Coverage</h1><p className="adminsub">Upload your ZIP code list once — the site checks coverage from it.</p>
          <div className="adminpanel"><div className="adminform">
            <label>Upload ZIP list (CSV / TXT)<input type="file" /></label>
            <label>Or paste ZIP codes<textarea id="zippaste" rows={4} placeholder="10001, 10002, 90210…" /></label>
            <button className="btn amber" type="button" onClick={async () => {
              const raw = document.getElementById("zippaste").value;
              const zips = [...new Set(raw.match(/\b\d{5}\b/g) || [])];
              if (!zips.length) { alert("No valid 5-digit ZIP codes found"); return; }
              const { error } = await supabase.from("zip_coverage").upsert(zips.map((zip) => ({ zip })));
              alert(error ? error.message : zips.length + " ZIP codes saved");
            }}>Save coverage</button>
          </div></div>
        </>}
        {tab === "blog" && <>
          <h1>Blog / Guides</h1><p className="adminsub">Write guides with images — they appear on the site and help Google ranking.</p>
          <div className="adminpanel"><table className="admintable"><tbody>
            {guides.map((g) => <tr key={g.slug}><td><b>{g.title}</b></td><td>{g.tag}</td><td><span className="admintag">Published</span></td></tr>)}
          </tbody></table><div className="adminform" style={{marginTop:18}}>
            <label>New guide title<input id="guidetitle" placeholder="How much does a plumber cost?" /></label>
            <label>Category slug<input id="guideservice" placeholder="plumbing" /></label>
            <label>Body<textarea id="guidebody" rows={5} placeholder="Write the guide…" /></label>
            <button className="btn amber" type="button" onClick={async () => {
              const title = document.getElementById("guidetitle").value.trim();
              if (!title) { alert("Title required"); return; }
              const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
              const { error } = await supabase.from("guides").insert({ slug, title, service_slug: document.getElementById("guideservice").value.trim(), body: document.getElementById("guidebody").value, published: true });
              alert(error ? error.message : "Guide published: " + slug);
            }}>Publish guide</button></div></div>
        </>}
        {tab === "pages" && <>
          <h1>Pages & SEO</h1><p className="adminsub">Edit page text and Google title/description without touching code.</p>
          <div className="adminpanel"><div className="adminform">
            <label>Page<select><option>Home</option><option>About Us</option><option>Contact</option></select></label>
            <label>SEO title<input defaultValue="CallHomeService — US Home Services, One Call Away" /></label>
            <label>SEO description<textarea rows={3} defaultValue="Check your ZIP code and call a local pro across the USA." /></label>
            <button className="btn amber" type="button">Publish changes</button>
          </div></div>
        </>}
        {tab === "settings" && <>
          <h1>Settings</h1><p className="adminsub">Site-wide settings, analytics and tracking IDs.</p>
          <div className="adminpanel"><div className="adminform">
            <label>Contact email<input defaultValue="support@callhomeservice.com" /></label>
            <label>Google Analytics ID<input placeholder="G-XXXXXXXXXX" /></label>
            <label>Meta Pixel ID<input placeholder="1234567890" /></label>
            <button className="btn amber" type="button">Save settings</button>
          </div></div>
        </>}
      </main>
    </div>
  );
}
