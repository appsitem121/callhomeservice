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
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState(null);
  const [meta, setMeta] = useState({});
  const [svcQ, setSvcQ] = useState("");
  const [svcStatus, setSvcStatus] = useState("all");
  const [chosenImage, setChosenImage] = useState(null);
  const [seo, setSeo] = useState({ title: "", desc: "", name: "", slug: "", short: "" });
  const [pool, setPool] = useState([]);
  const [showNumForm, setShowNumForm] = useState(false);
  const [editingNum, setEditingNum] = useState(null);
  const [numQ, setNumQ] = useState("");
  const [numSvc, setNumSvc] = useState("all");
  const [numStatus, setNumStatus] = useState("all");
  const poolServices = (n) => n.services || (n.service ? [n.service] : []);
  const [settings, setSettings] = useState({});
  const [dbGuides, setDbGuides] = useState([]);
  const [zipCount, setZipCount] = useState(null);
  const [showGuideForm, setShowGuideForm] = useState(false);
  const [editingGuide, setEditingGuide] = useState(null);
  const [guideImage, setGuideImage] = useState(null);
  const [pageKey, setPageKey] = useState("home");
  const saveSetting = async (key, value) => {
    setSettings((x) => ({ ...x, [key]: value }));
    const { error } = await supabase.from("site_settings").upsert({ key, value: JSON.stringify(value) });
    alert(error ? error.message : "Saved");
  };
  const pickImage = (file, setter) => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1200 / img.width);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      setter(c.toDataURL("image/jpeg", 0.82)); URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  };
  const savePool = async (next) => {
    setPool(next);
    await supabase.from("site_settings").upsert({ key: "tracking_numbers", value: JSON.stringify(next) });
  };
  const openServiceForm = (svc) => {
    setEditing(svc); setChosenImage(null);
    setSeo({ title: meta[svc?.slug]?.seoTitle || "", desc: meta[svc?.slug]?.seoDesc || "",
      name: svc?.name || "", slug: svc?.slug || "", short: meta[svc?.slug]?.short || "" });
    setShowForm(true); setShowImport(false);
  };
  const imgFor = (x) => meta[x.slug]?.image || (x.slug === "appliance" ? "/appliance.webp" : "/services/" + x.slug + ".webp");
  useEffect(() => {
    if (!loggedIn || !supabase) return;
    supabase.from("site_settings").select("key,value").then(({ data }) => {
      if (!data) return;
      const m = {}; data.forEach((r) => { try { m[r.key.replace("service_meta_","")] = JSON.parse(r.value); } catch {} });
      setMeta(m);
      const tn = (data || []).find((r) => r.key === "tracking_numbers");
      if (tn) { try { setPool(JSON.parse(tn.value)); } catch {} }
      const st = {}; data.forEach((r) => { try { st[r.key] = JSON.parse(r.value); } catch { st[r.key] = r.value; } });
      setSettings(st);
    });
  }, [loggedIn]);
  useEffect(() => {
    if (!loggedIn || !supabase) return;
    supabase.from("guides").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { if (data) setDbGuides(data); });
    supabase.from("zip_coverage").select("zip", { count: "exact", head: true })
      .then(({ count }) => setZipCount(count ?? 0));
  }, [loggedIn]);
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
    ["Directory", [["services", "☰ Services"], ["numbers", "✆ Tracking Numbers"], ["zips", "◎ ZIP Coverage"]]],
    ["Content", [["blog", "✎ Blog / Guides"], ["pages", "▤ Pages & SEO"]]],
    ["Configuration", [["settings", "⚙ Website Settings"]]],
  ];
  const titles = { dash: "Dashboard", services: "Services", numbers: "Tracking Numbers", zips: "ZIP Coverage", blog: "Blog / Guides", pages: "Pages & SEO", settings: "Website Settings" };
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
        {tab === "services" && <>
          <div className="adminhead"><div><h1>Services</h1>
            <p className="adminsub">Each service is a page on the website (/<i>slug</i>). Its phone number is assigned on the Tracking Numbers page.</p>
            <p className="adminpills"><span>{services.length} SERVICES</span><span className="ok">{liveServices} PUBLISHED</span>
              <span className="warn">{services.filter((x) => !x.phone || !x.numberOn).length} WITHOUT A LIVE NUMBER</span></p></div>
            <div className="adminrange">
              <button onClick={() => { setShowImport(!showImport); setShowForm(false); }}>Import CSV</button>
              <button className="on" onClick={() => openServiceForm(null)}>+ New service</button>
            </div></div>
          {showImport && <div className="adminpanel" style={{marginBottom:16}}><div className="adminform">
            <label>Import services — one per line: Name, slug, phone
              <textarea id="svcimport" rows={5} placeholder={"Pest Control, pest-control, 888-000-0000\nHandyman, handyman, 888-000-0001"} /></label>
            <button className="btn amber" type="button" onClick={async () => {
              const rows = document.getElementById("svcimport").value.split("\n").map((l) => l.split(",").map((x) => x.trim())).filter((r) => r[0] && r[1]);
              if (!rows.length) { alert("No valid rows found"); return; }
              const payload = rows.map(([name, slug, phone], i) => ({ name, slug, phone: phone || "", visible: false, number_on: true, sort_order: services.length + i + 1 }));
              const { error } = await supabase.from("services").upsert(payload, { onConflict: "slug" });
              if (error) { alert(error.message); return; }
              setServices((xs) => [...xs, ...payload.filter((r) => !xs.some((x) => x.slug === r.slug)).map((r) => ({ slug: r.slug, name: r.name, phone: r.phone, icon: "⌂", visible: false, numberOn: true }))]);
              alert(payload.length + " services imported as drafts");
            }}>Import as drafts</button>
          </div></div>}
          <div className="adminpanel">
            <div className="adminsearchrow">
              <input className="adminsearch" value={svcQ} onChange={(e) => setSvcQ(e.target.value)} placeholder="Search services…" />
              <select className="adminsearch" style={{width:160}} value={svcStatus} onChange={(e) => setSvcStatus(e.target.value)}>
                <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option>
              </select>
            </div>
            <table className="admintable"><thead>
              <tr><th></th><th>Service</th><th>Number</th><th>Status</th><th></th></tr></thead><tbody>
              {services.filter((x) => (svcStatus === "all" || (svcStatus === "published") === !!x.visible) &&
                  (x.name + x.slug).toLowerCase().includes(svcQ.toLowerCase()))
                .map((s) => <tr key={s.slug}>
                <td style={{width:76}}><img className="adminthumb" src={imgFor(s)} alt="" onError={(e) => { e.currentTarget.src = "/icon-512.png"; }} /></td>
                <td><b>{s.name}</b>{meta[s.slug]?.featured ? " ★" : ""}<br /><small className="admingrey">/{s.slug}</small></td>
                <td>{s.phone && s.numberOn ? s.phone : <span className="admintag" style={{background:"#f3e8d2",color:"#8a5a00"}}>NO NUMBER</span>}</td>
                <td><span className="admintag" style={s.visible ? {} : {background:"#f3e8d2",color:"#8a5a00"}}>{s.visible ? "PUBLISHED" : "DRAFT"}</span></td>
                <td style={{whiteSpace:"nowrap",textAlign:"right"}}>
                  <button className="adminmini" title={s.visible ? "Unpublish" : "Publish"} onClick={() => toggle(s.slug, "visible")}>{s.visible ? "Unpublish" : "Publish"}</button>{" "}
                  <button className="adminmini" title="Edit" onClick={() => openServiceForm(s)}>✎ Edit</button>{" "}
                  <button className="adminmini danger" title="Delete" onClick={async () => {
                    if (!confirm("Delete " + s.name + "? It will be removed from the website.")) return;
                    const { error } = await supabase.from("services").delete().eq("slug", s.slug);
                    if (error) alert(error.message); else setServices((xs) => xs.filter((x) => x.slug !== s.slug));
                  }}>🗑</button>
                </td></tr>)}
            </tbody></table></div>
          {showForm && <div className="adminmodalback" onClick={() => setShowForm(false)}>
            <div className="adminmodal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="adminmodalhead"><div><b>{editing ? "Edit " + editing.name : "New service"}</b>
                <small>Changes appear on the website as soon as they are saved.</small></div>
                <button className="adminmini" onClick={() => setShowForm(false)}>✕</button></div>
              <form className="adminform" key={editing?.slug || "new"} onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const name = fd.get("name").trim();
                const slug = (fd.get("slug").trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                const published = fd.get("status") === "published";
                const row = { slug, name, phone: fd.get("phone").trim(), icon: fd.get("icon").trim() || "⌂", visible: published, number_on: true,
                  sort_order: editing ? services.findIndex((x) => x.slug === editing.slug) + 1 : services.length + 1 };
                const { error } = await supabase.from("services").upsert(row, { onConflict: "slug" });
                if (error) { alert(error.message); return; }
                const m = { image: chosenImage || fd.get("image").trim(), short: fd.get("short").trim(), seoTitle: fd.get("seoTitle").trim(),
                  seoDesc: fd.get("seoDesc").trim(), featured: fd.get("featured") === "on" };
                await supabase.from("site_settings").upsert({ key: "service_meta_" + slug, value: JSON.stringify(m) });
                setMeta((x) => ({ ...x, [slug]: m }));
                setServices((xs) => xs.some((x) => x.slug === slug)
                  ? xs.map((x) => x.slug === slug ? { ...x, name, phone: row.phone, icon: row.icon, visible: published } : x)
                  : [...xs, { slug, name, phone: row.phone, icon: row.icon, visible: published, numberOn: true }]);
                setShowForm(false); setEditing(null);
              }}>
                <div className="admin2col">
                  <label>Service name *<input name="name" required value={seo.name} onChange={(e) => setSeo({ ...seo, name: e.target.value })} placeholder="Pest Control" /></label>
                  <label>Slug *<input name="slug" value={seo.slug} onChange={(e) => setSeo({ ...seo, slug: e.target.value })} placeholder="pest-control" /></label>
                </div>
                <label>Service image
                  <span className="adminimgrow">
                    <input name="image" defaultValue={meta[editing?.slug]?.image?.startsWith("data:") ? "" : (meta[editing?.slug]?.image || (editing ? imgFor(editing) : ""))} placeholder="/services/pest-control.webp" />
                    <label className="adminmini adminchoose">▣ Choose
                      <input type="file" accept="image/*" hidden onChange={(e) => {
                        const file = e.target.files?.[0]; if (!file) return;
                        const img = new Image();
                        img.onload = () => {
                          const scale = Math.min(1, 1200 / img.width);
                          const c = document.createElement("canvas");
                          c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
                          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
                          setChosenImage(c.toDataURL("image/jpeg", 0.82));
                          URL.revokeObjectURL(img.src);
                        };
                        img.src = URL.createObjectURL(file);
                      }} />
                    </label>
                  </span>
                  <small className="admingrey">Choose an image from your device, or paste an image path/URL. Shown on the service card, page header and link previews.</small>
                </label>
                {(chosenImage || editing) && <img className="adminpreview" src={chosenImage || imgFor(editing)} alt="" onError={(e) => { e.currentTarget.src = "/icon-512.png"; }} />}
                <div className="admin2col">
                  <label>Status<select name="status" defaultValue={editing && !editing.visible ? "draft" : "published"}>
                    <option value="published">Published</option><option value="draft">Draft / Unpublished</option></select></label>
                  <label>Icon<input name="icon" defaultValue={editing?.icon || ""} placeholder="e.g. ❄️ ⚡ 🔧" /></label>
                </div>
                <label>Call number<input name="phone" defaultValue={editing?.phone || ""} placeholder="888-000-0000" /></label>
                <label className="admincheck"><span><b>Featured on the homepage</b><small>Featured services appear in the homepage popular services card.</small></span>
                  <input type="checkbox" name="featured" className="adminswitch" defaultChecked={!!meta[editing?.slug]?.featured} /></label>
                <label>Short description<textarea name="short" rows={2} value={seo.short} onChange={(e) => setSeo({ ...seo, short: e.target.value })} placeholder="One or two lines about this service…" /></label>
                <div className="adminseo">
                  <p className="admingroup" style={{margin:"0 0 10px"}}>Search engine (SEO)</p>
                  <label>SEO title<input name="seoTitle" value={seo.title} maxLength={70}
                    onChange={(e) => setSeo({ ...seo, title: e.target.value })} placeholder="Pest Control Near You | CallHomeService" /></label>
                  <small className="admincount">{seo.title.length}/60</small>
                  <label>SEO description<textarea name="seoDesc" rows={3} value={seo.desc} maxLength={180}
                    onChange={(e) => setSeo({ ...seo, desc: e.target.value })} placeholder="Google search description…" /></label>
                  <small className="admincount">{seo.desc.length}/160</small>
                  <div className="adminsearchpreview">
                    <small>SEARCH PREVIEW</small>
                    <b>{seo.title || seo.name || "Service name"}</b>
                    <span>callhomeservice.com/{seo.slug || "service-slug"}</span>
                    <p>{seo.desc || seo.short || "Short description will appear here."}</p>
                  </div>
                  <small className="admingrey">Empty fields fall back to the service name and short description. The service image is used for link previews.</small>
                </div>
                <div className="adminmodalfoot">
                  <button type="button" className="adminmini" onClick={() => setShowForm(false)}>Cancel</button>
                  <button className="btn amber" type="submit">Save changes</button>
                </div>
              </form>
            </div></div>}
        </>}
        {tab === "numbers" && (() => {
          const rows = [
            ...services.filter((x) => x.phone).map((x) => ({ id: "svc-" + x.slug, phone: x.phone, desc: x.name + " — primary line",
              shown: [x.slug], status: x.numberOn ? "live" : "inactive", network: "Direct line", campaign: "Nationwide", updated: "", svc: x })),
            ...pool.map((n) => ({ ...n, desc: n.description || "", shown: poolServices(n), network: n.network || "Direct line",
              campaign: n.campaign || "", updated: n.updated || "" })),
          ].filter((r) =>
            (numSvc === "all" || r.shown.includes(numSvc)) &&
            (numStatus === "all" || r.status === numStatus) &&
            (r.phone + r.desc + r.network + r.shown.join(" ")).toLowerCase().includes(numQ.toLowerCase()));
          const allRows = services.filter((x) => x.phone).length + pool.length;
          const count = (st) => services.filter((x) => x.phone && (x.numberOn ? "live" : "inactive") === st).length + pool.filter((n) => n.status === st).length;
          return <>
          <div className="adminhead"><div><h1>Tracking numbers</h1>
            <p className="adminsub">Add a number and choose the service pages that show it. One number can serve several services; each service page shows one number.</p>
            <p className="adminpills"><span>{allRows} NUMBERS</span><span className="ok">{count("live")} ACTIVE</span>
              <span className="warn">{count("pending")} PENDING</span><span>{count("inactive")} INACTIVE</span>
              <span style={{background:"#fdecec",color:"#b3261e"}}>{services.filter((x) => !x.phone || !x.numberOn).length} SERVICES WITHOUT A NUMBER</span></p></div>
            <div className="adminrange"><button className="on" onClick={() => { setEditingNum(null); setShowNumForm(true); }}>+ Add number</button></div></div>
          <div className="adminpanel">
            <div className="adminsearchrow">
              <input className="adminsearch" value={numQ} onChange={(e) => setNumQ(e.target.value)} placeholder="Search number, service or network…" />
              <span style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                <select className="adminsearch" style={{width:170}} value={numSvc} onChange={(e) => setNumSvc(e.target.value)}>
                  <option value="all">All services</option>
                  {services.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
                </select>
                <select className="adminsearch" style={{width:160}} value={numStatus} onChange={(e) => setNumStatus(e.target.value)}>
                  <option value="all">All statuses</option><option value="live">Active</option>
                  <option value="pending">Pending</option><option value="inactive">Inactive</option>
                </select>
              </span>
            </div>
            <table className="admintable"><thead>
            <tr><th>Number</th><th>Shown on</th><th>Status</th><th>Network / campaign</th><th>Clicks · {range}d</th><th>Updated</th><th></th></tr></thead><tbody>
            {rows.map((r) => <tr key={r.id}>
              <td><b>{r.phone}</b>{r.desc && <><br /><small className="admingrey">{r.desc}</small></>}</td>
              <td>{r.shown.length ? r.shown.map((slug) => <span key={slug} className="admintag" style={{background:"#eef2f3",color:"#3c4a50",marginRight:5}}>
                  {(services.find((x) => x.slug === slug)?.name || slug).toUpperCase()}</span>)
                : <span className="admintag" style={{background:"#f7ecd4",color:"#8a5a00"}}>NOT ASSIGNED</span>}</td>
              <td><span className="admintag" style={r.status === "live" ? {} : r.status === "pending" ? {background:"#f7ecd4",color:"#8a5a00"} : {background:"#eef2f3",color:"#5b6b72"}}>
                {r.status === "live" ? "ACTIVE" : r.status.toUpperCase()}</span></td>
              <td>{r.network}{r.campaign && <><br /><small className="admingrey">{r.campaign}</small></>}</td>
              <td>{r.shown.reduce((a, slug) => a + clicksFor(slug), 0)}</td>
              <td className="admingrey">{r.updated ? new Date(r.updated).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</td>
              <td style={{whiteSpace:"nowrap",textAlign:"right"}}>
                <button className="adminmini" title="On / off" onClick={async () => {
                  if (r.svc) toggle(r.svc.slug, "numberOn");
                  else { const next = pool.map((x) => x.id === r.id ? { ...x, status: x.status === "live" ? "inactive" : "live" } : x);
                    await savePool(next);
                    if (r.status !== "live") for (const slug of r.shown) {
                      await supabase.from("services").update({ phone: r.phone, number_on: true }).eq("slug", slug);
                      setServices((xs) => xs.map((x) => x.slug === slug ? { ...x, phone: r.phone, numberOn: true } : x)); } }
                }}>⏻</button>{" "}
                <button className="adminmini" title="Edit" onClick={() => { setEditingNum(r.svc
                  ? { id: null, phone: r.phone, status: r.status, services: r.shown, description: r.desc, network: r.network, campaign: r.campaign }
                  : r); setShowNumForm(true); }}>✎ Edit</button>{" "}
                <button className="adminmini danger" title="Delete" onClick={async () => {
                  if (!confirm("Delete number " + r.phone + "?")) return;
                  if (r.svc) {
                    const { error } = await supabase.from("services").update({ phone: "", number_on: false }).eq("slug", r.svc.slug);
                    if (error) alert(error.message);
                    else setServices((xs) => xs.map((x) => x.slug === r.svc.slug ? { ...x, phone: "", numberOn: false } : x));
                  } else savePool(pool.filter((x) => x.id !== r.id));
                }}>🗑</button>
              </td></tr>)}
          </tbody></table></div>
          {showNumForm && <div className="adminmodalback" onClick={() => setShowNumForm(false)}>
            <div className="adminmodal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="adminmodalhead"><div><b>{editingNum ? "Edit tracking number" : "Add tracking number"}</b>
                <small>Choose every service page that should show this number.</small></div>
                <button className="adminmini" onClick={() => setShowNumForm(false)}>✕</button></div>
              <form className="adminform" key={editingNum?.id || "new"} onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const entry = { id: editingNum?.id || Date.now(), phone: fd.get("phone").trim(), status: fd.get("status"),
                  services: fd.getAll("pages"), description: fd.get("description").trim(), network: fd.get("network").trim(),
                  campaign: fd.get("campaign").trim(), notes: fd.get("notes").trim(), updated: new Date().toISOString() };
                await savePool(editingNum ? pool.map((x) => x.id === entry.id ? entry : x) : [...pool, entry]);
                if (entry.status === "live") for (const slug of entry.services) {
                  const { error } = await supabase.from("services").update({ phone: entry.phone, number_on: true }).eq("slug", slug);
                  if (error) alert(error.message);
                  else setServices((xs) => xs.map((x) => x.slug === slug ? { ...x, phone: entry.phone, numberOn: true } : x));
                }
                setShowNumForm(false); setEditingNum(null);
              }}>
                <div className="admin2col">
                  <label>Phone number *<input name="phone" required defaultValue={editingNum?.phone || ""} placeholder="800-555-0100" />
                    <small className="admingrey">US number, e.g. 800-555-0100</small></label>
                  <label>Status<select name="status" defaultValue={editingNum?.status || "live"}>
                    <option value="live">Active (live on the website)</option>
                    <option value="pending">Pending (saved, not shown yet)</option>
                    <option value="inactive">Inactive (switched off)</option></select>
                    <small className="admingrey">Only Active numbers appear on the website.</small></label>
                </div>
                <div><b style={{fontSize:14}}>Which service pages use this line?</b>
                  <small className="admingrey" style={{display:"block",margin:"2px 0 8px"}}>A service already using another number is moved to this one.</small>
                  <div className="adminpagepick">
                    {services.map((x) => <label key={x.slug} className="adminpick">
                      <input type="checkbox" name="pages" value={x.slug} defaultChecked={editingNum ? poolServices(editingNum).includes(x.slug) : false} />
                      <span><b>{x.icon} {x.name}</b><small>{x.phone ? "current line " + x.phone : "no line assigned yet"}</small></span>
                    </label>)}
                  </div></div>
                <label>Description<input name="description" defaultValue={editingNum?.description || ""} placeholder="Roofing line" />
                  <small className="admingrey">Shown in the admin only.</small></label>
                <div className="admin2col">
                  <label>Network<input name="network" defaultValue={editingNum?.network || ""} placeholder="CallRail / Ringba / direct" /></label>
                  <label>Campaign<input name="campaign" defaultValue={editingNum?.campaign || ""} placeholder="Roofing nationwide" /></label>
                </div>
                <label>Notes<textarea name="notes" rows={2} defaultValue={editingNum?.notes || ""} /></label>
                <div className="adminmodalfoot">
                  <button type="button" className="adminmini" onClick={() => setShowNumForm(false)}>Cancel</button>
                  <button className="btn amber" type="submit">{editingNum ? "Save changes" : "Add number"}</button>
                </div>
              </form>
            </div></div>}
          </>;
        })()}
        {tab === "zips" && <>
          <h1>ZIP Coverage</h1><p className="adminsub">Upload your ZIP code list once — the site checks coverage from it. Visitors outside coverage see a clear “not available in your area” message.</p>
          <p className="adminpills"><span className="ok">{zipCount === null ? "…" : zipCount.toLocaleString()} ZIP CODES SAVED</span>
            <span>{zipCount ? "COVERAGE LIST ACTIVE" : "NO LIST YET — PLACEHOLDER IN USE"}</span></p>
          <div className="admingrid">
            <div className="adminpanel"><h3>Add ZIP codes</h3><div className="adminform" style={{marginTop:14}}>
              <label>Upload ZIP list (CSV / TXT)
                <input type="file" accept=".csv,.txt" onChange={async (e) => {
                  const file = e.target.files?.[0]; if (!file) return;
                  const raw = await file.text();
                  const zips = [...new Set(raw.match(/\b\d{5}\b/g) || [])];
                  if (!zips.length) { alert("No valid 5-digit ZIP codes in that file"); return; }
                  for (let i = 0; i < zips.length; i += 500)
                    await supabase.from("zip_coverage").upsert(zips.slice(i, i + 500).map((zip) => ({ zip })));
                  setZipCount((c) => (c || 0) + zips.length);
                  alert(zips.length.toLocaleString() + " ZIP codes saved from file");
                }} /></label>
              <label>Or paste ZIP codes<textarea id="zippaste" rows={5} placeholder="10001, 10002, 90210…" /></label>
              <button className="btn amber" type="button" onClick={async () => {
                const raw = document.getElementById("zippaste").value;
                const zips = [...new Set(raw.match(/\b\d{5}\b/g) || [])];
                if (!zips.length) { alert("No valid 5-digit ZIP codes found"); return; }
                for (let i = 0; i < zips.length; i += 500)
                  await supabase.from("zip_coverage").upsert(zips.slice(i, i + 500).map((zip) => ({ zip })));
                setZipCount((c) => (c || 0) + zips.length);
                alert(zips.length.toLocaleString() + " ZIP codes saved");
              }}>Save coverage</button>
            </div></div>
            <div className="adminpanel"><h3>Test a ZIP code</h3><div className="adminform" style={{marginTop:14}}>
              <label>ZIP code<input id="ziptest" placeholder="90210" maxLength={5} /></label>
              <button className="btn amber" type="button" onClick={async () => {
                const zip = document.getElementById("ziptest").value.trim();
                if (!/^\d{5}$/.test(zip)) { alert("Enter a 5-digit ZIP code"); return; }
                const { data } = await supabase.from("zip_coverage").select("zip").eq("zip", zip).maybeSingle();
                alert(data ? zip + " is covered ✓" : zip + " is not in your coverage list");
              }}>Check coverage</button>
              <label>Remove one ZIP code<input id="zipremove" placeholder="90210" maxLength={5} /></label>
              <button className="adminmini danger" type="button" onClick={async () => {
                const zip = document.getElementById("zipremove").value.trim();
                const { error } = await supabase.from("zip_coverage").delete().eq("zip", zip);
                if (!error) setZipCount((c) => Math.max(0, (c || 1) - 1));
                alert(error ? error.message : zip + " removed");
              }}>Remove ZIP</button>
            </div></div>
          </div>
        </>}
        {tab === "blog" && <>
          <div className="adminhead"><div><h1>Blog / Guides</h1>
            <p className="adminsub">Write guides with images — they help Google ranking and send readers to the call lines.</p>
            <p className="adminpills"><span>{guides.length + dbGuides.length} GUIDES</span>
              <span className="ok">{guides.length + dbGuides.filter((g) => g.published).length} PUBLISHED</span>
              <span className="warn">{dbGuides.filter((g) => !g.published).length} DRAFTS</span></p></div>
            <div className="adminrange"><button className="on" onClick={() => { setEditingGuide(null); setGuideImage(null); setShowGuideForm(true); }}>+ New guide</button></div></div>
          <div className="adminpanel"><table className="admintable"><thead>
            <tr><th>Guide</th><th>Service</th><th>Status</th><th></th></tr></thead><tbody>
            {guides.map((g) => <tr key={g.slug}><td><b>{g.title}</b><br /><small className="admingrey">/guides/{g.slug}</small></td>
              <td>{g.tag}</td><td><span className="admintag">PUBLISHED</span></td><td></td></tr>)}
            {dbGuides.map((g) => <tr key={g.slug}><td><b>{g.title}</b><br /><small className="admingrey">/guides/{g.slug}</small></td>
              <td>{g.service_slug || "—"}</td>
              <td><span className="admintag" style={g.published ? {} : {background:"#f7ecd4",color:"#8a5a00"}}>{g.published ? "PUBLISHED" : "DRAFT"}</span></td>
              <td style={{whiteSpace:"nowrap",textAlign:"right"}}>
                <button className="adminmini" onClick={async () => {
                  await supabase.from("guides").update({ published: !g.published }).eq("slug", g.slug);
                  setDbGuides((xs) => xs.map((x) => x.slug === g.slug ? { ...x, published: !x.published } : x));
                }}>{g.published ? "Unpublish" : "Publish"}</button>{" "}
                <button className="adminmini" onClick={() => { setEditingGuide(g); setGuideImage(null); setShowGuideForm(true); }}>✎ Edit</button>{" "}
                <button className="adminmini danger" onClick={async () => {
                  if (!confirm("Delete guide “" + g.title + "”?")) return;
                  await supabase.from("guides").delete().eq("slug", g.slug);
                  setDbGuides((xs) => xs.filter((x) => x.slug !== g.slug));
                }}>🗑</button>
              </td></tr>)}
          </tbody></table></div>
          {showGuideForm && <div className="adminmodalback" onClick={() => setShowGuideForm(false)}>
            <div className="adminmodal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="adminmodalhead"><div><b>{editingGuide ? "Edit guide" : "New guide"}</b>
                <small>Published guides appear on the website and in Google.</small></div>
                <button className="adminmini" onClick={() => setShowGuideForm(false)}>✕</button></div>
              <form className="adminform" key={editingGuide?.slug || "new"} onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const title = fd.get("title").trim();
                const slug = editingGuide?.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
                const row = { slug, title, service_slug: fd.get("service"), body: fd.get("body"),
                  published: fd.get("status") === "published" };
                const { error } = await supabase.from("guides").upsert(row, { onConflict: "slug" });
                if (error) { alert(error.message); return; }
                if (guideImage) await supabase.from("site_settings").upsert({ key: "guide_image_" + slug, value: JSON.stringify(guideImage) });
                setDbGuides((xs) => xs.some((x) => x.slug === slug) ? xs.map((x) => x.slug === slug ? { ...x, ...row } : x) : [row, ...xs]);
                setShowGuideForm(false); setEditingGuide(null);
              }}>
                <label>Guide title *<input name="title" required defaultValue={editingGuide?.title || ""} placeholder="How much does a plumber cost in 2027?" /></label>
                <div className="admin2col">
                  <label>Related service<select name="service" defaultValue={editingGuide?.service_slug || services[0]?.slug}>
                    {services.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></label>
                  <label>Status<select name="status" defaultValue={editingGuide && !editingGuide.published ? "draft" : "published"}>
                    <option value="published">Published</option><option value="draft">Draft</option></select></label>
                </div>
                <label>Guide image
                  <span className="adminimgrow"><span className="admingrey">{guideImage ? "Image chosen ✓" : "Choose an image from your device"}</span>
                    <label className="adminmini adminchoose">▣ Choose
                      <input type="file" accept="image/*" hidden onChange={(e) => pickImage(e.target.files?.[0], setGuideImage)} /></label></span>
                </label>
                {guideImage && <img className="adminpreview" src={guideImage} alt="" />}
                <label>Body<textarea name="body" rows={9} defaultValue={editingGuide?.body || ""} placeholder="Write the guide… Use short paragraphs and clear headings." /></label>
                <div className="adminmodalfoot">
                  <button type="button" className="adminmini" onClick={() => setShowGuideForm(false)}>Cancel</button>
                  <button className="btn amber" type="submit">Save guide</button>
                </div>
              </form>
            </div></div>}
        </>}
        {tab === "pages" && (() => {
          const saved = settings["page_" + pageKey] || {};
          const paths = { home: "", about: "about", contact: "contact", services: "services" };
          return <>
          <h1>Pages & SEO</h1><p className="adminsub">Edit page heading, intro text and the Google title/description — no code needed.</p>
          <div className="adminpanel"><form className="adminform" key={pageKey + JSON.stringify(saved)} onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            saveSetting("page_" + pageKey, { heading: fd.get("heading").trim(), intro: fd.get("intro").trim(),
              seoTitle: fd.get("seoTitle").trim(), seoDesc: fd.get("seoDesc").trim() });
          }}>
            <label>Page<select value={pageKey} onChange={(e) => setPageKey(e.target.value)}>
              <option value="home">Home</option><option value="about">About Us</option>
              <option value="contact">Contact</option><option value="services">Services directory</option></select></label>
            <label>Page heading<input name="heading" defaultValue={saved.heading || ""} placeholder="The right pro for your home, one call away" /></label>
            <label>Intro text<textarea name="intro" rows={3} defaultValue={saved.intro || ""} /></label>
            <div className="adminseo">
              <p className="admingroup" style={{margin:"0 0 4px"}}>Search engine (SEO)</p>
              <label>SEO title<input name="seoTitle" maxLength={70} defaultValue={saved.seoTitle || ""} placeholder="CallHomeService — Home Services Across the United States" /></label>
              <label>SEO description<textarea name="seoDesc" rows={3} maxLength={180} defaultValue={saved.seoDesc || ""} placeholder="Check your ZIP code and call a local pro across the USA." /></label>
              <div className="adminsearchpreview"><small>SEARCH PREVIEW</small>
                <b>{saved.seoTitle || "CallHomeService — Home Services Across the United States"}</b>
                <span>callhomeservice.com/{paths[pageKey]}</span>
                <p>{saved.seoDesc || "Check your ZIP code and call a local pro across the USA."}</p></div>
            </div>
            <button className="btn amber" type="submit">Publish changes</button>
          </form></div>
          </>;
        })()}
        {tab === "settings" && (() => {
          const saved = settings.website_settings || {};
          return <>
          <h1>Website Settings</h1><p className="adminsub">Site-wide settings, analytics and tracking IDs.</p>
          <div className="adminpanel"><form className="adminform" key={JSON.stringify(saved)} onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            saveSetting("website_settings", { siteName: fd.get("siteName").trim(), email: fd.get("email").trim(),
              ga: fd.get("ga").trim(), pixel: fd.get("pixel").trim(), disclosure: fd.get("disclosure").trim(),
              hours: fd.get("hours").trim() });
          }}>
            <div className="admin2col">
              <label>Site name<input name="siteName" defaultValue={saved.siteName || "CallHomeService"} /></label>
              <label>Contact email<input name="email" defaultValue={saved.email || "support@callhomeservice.com"} /></label>
            </div>
            <div className="admin2col">
              <label>Google Analytics ID<input name="ga" defaultValue={saved.ga || ""} placeholder="G-XXXXXXXXXX" /></label>
              <label>Meta Pixel ID<input name="pixel" defaultValue={saved.pixel || ""} placeholder="1234567890" /></label>
            </div>
            <label>Service hours<input name="hours" defaultValue={saved.hours || ""} placeholder="7 days a week" /></label>
            <label>Footer disclosure<textarea name="disclosure" rows={2}
              defaultValue={saved.disclosure || "CallHomeService connects homeowners with independent service providers and may receive compensation for calls. Service availability varies by area."} /></label>
            <button className="btn amber" type="submit">Save settings</button>
          </form></div>
          </>;
        })()}
      </main>
    </div>
  );
}
