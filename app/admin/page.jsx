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

  const tabs = [["dash","▦ Dashboard"],["cats","☰ Categories & Numbers"],["zips","◎ ZIP Coverage"],["blog","✎ Blog / Guides"],["pages","▤ Pages & SEO"],["settings","⚙ Settings"]];
  return (
    <div className="adminlayout">
      <aside className="adminside">
        <div className="adminbrand"><img src="/icon-512.png" alt="" /><span>Call<b>Home</b>Service</span></div>
        <span className="admindemo">ADMIN</span>
        <nav>{tabs.map(([id, label]) => (
          <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>
        ))}</nav>
        <button className="adminlogout" onClick={async () => { await supabase?.auth.signOut(); setLoggedIn(false); }}>Sign out</button>
      </aside>
      <main className="adminmain">
        {tab === "dash" && <>
          <h1>Dashboard</h1><p className="adminsub">Welcome back — here is how CallHomeService is doing. (Demo numbers until analytics connect)</p>
          <div className="admincards">
            {[["Visitors today","1,284"],["Call button clicks","96"],["ZIP checks","412"],["Conversion rate","7.5%"]].map(([a,b]) =>
              <div key={a} className="admincard"><small>{a}</small><b>{b}</b></div>)}
          </div>
          <div className="adminpanel"><h3>Top services by call clicks</h3>
            <table className="admintable"><tbody>
              {services.slice(0,5).map((s) => <tr key={s.slug}><td>{s.icon} {s.name}</td><td><b>{s.phone}</b></td></tr>)}
            </tbody></table></div>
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
