import pathlib, base64, json, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
css = (root/"app/globals.css").read_text()
logo = base64.b64encode((root/"public/icon-512.png").read_bytes()).decode()
hero = base64.b64encode((root/"public/hero.webp").read_bytes()).decode()
out = subprocess.check_output(["node","-e","import('./lib/services.js').then(m=>console.log(JSON.stringify(m.services)))"], cwd=root, stderr=subprocess.DEVNULL).decode()
services = json.loads(out)
cout = subprocess.check_output(["node","-e","Promise.all([import('./lib/services.js'),import('./lib/content.js')]).then(([a,b])=>console.log(JSON.stringify(Object.fromEntries(a.services.map(s=>[s.slug,b.contentFor(s)])))))"], cwd=root, stderr=subprocess.DEVNULL).decode()
contents = json.loads(cout)
appliance_img = base64.b64encode((root/"public/appliance.webp").read_bytes()).decode()
import io
from PIL import Image
def small_b64(path):
    im = Image.open(path).convert("RGB"); im.thumbnail((900, 900))
    buf = io.BytesIO(); im.save(buf, "WEBP", quality=62)
    return base64.b64encode(buf.getvalue()).decode()
service_imgs = {s["slug"]: small_b64(root/"public"/"services"/f"{s['slug']}.webp")
                for s in services if (root/"public"/"services"/f"{s['slug']}.webp").exists()}
service_imgs["appliance"] = small_b64(root/"public/appliance.webp")
cards = "".join(f'<a class="card" href="#" onclick="showService(\'{s["slug"]}\');return false"><span class="cardicon">{s["icon"]}</span><h3>{s["name"]}</h3><p>{s["tagline"]}</p><span class="cardphone">{s["phone"]}</span><span class="cardlink">Check availability →</span></a>' for s in services)
popular = "".join(f'<a class="popularitem" href="#" onclick="showService(\'{s["slug"]}\');return false"><span>{s["icon"]} {s["name"]}</span><span class="popularnum">{s["phone"]}</span></a>' for s in services[:4])
popular_rest = "".join(f'<a class="popularitem" href="#" onclick="showService(\'{s["slug"]}\');return false"><span>{s["icon"]} {s["name"]}</span><span class="popularnum">{s["phone"]}</span></a>' for s in services[4:])
foot1 = "".join(f'<a href="#" onclick="showService(\'{s["slug"]}\');return false">{s["name"]}</a>' for s in services[:5])
foot2 = "".join(f'<a href="#" onclick="showService(\'{s["slug"]}\');return false">{s["name"]}</a>' for s in services[5:])
guides = [("Plumbing","How much does a plumber cost in 2026?","Typical hourly rates, common job prices, and what affects your final bill."),
("HVAC","AC not cooling? 7 checks before you call","Simple things to try first — and the signs you need a technician."),
("Roofing","Repair or replace your roof?","Age, damage and cost factors that decide which option makes sense.")]
guides_json=(root/"lib/guides.js").read_text().replace("export const guides =","").strip().rstrip(";")
guide_slugs=["plumber-cost-2026","ac-not-cooling-checks","roof-repair-or-replace"]
guide_imgs=['plumbing','hvac','roofing']
guide_cards = "".join(f'<a class="card guide" href="#" onclick="showGuide(\'{guide_slugs[i]}\');return false"><img class="guidecardimg" src="data:image/webp;base64,{service_imgs[guide_imgs[i]]}" alt="{t} guide"><span class="guidetag">{t}</span><h3>{h}</h3><p>{x}</p><span class="cardlink">Read guide →</span></a>' for i,(t,h,x) in enumerate(guides))
home = f'''
<section class="hero2"><div class="hero2grid">
<div class="hero2copy"><p class="eyebrow dark">HOME SERVICES ACROSS THE UNITED STATES</p>
<h1>The right pro for your home, <span>one call away.</span></h1>
<p class="sub dark">From a leaking pipe to a full roof replacement, CallHomeService connects you with independent local providers in most US areas. Check your ZIP code and talk to a pro today.</p>
<div id="zip-home"></div>
<div class="herostats"><div><b>10</b><span>home services</span></div><div><b>Most</b><span>US areas covered</span></div><div><b>7 days</b><span>a week support</span></div></div></div>
<div class="hero2media"><img src="data:image/webp;base64,{hero}" alt="Professional technician at a customer's door">
<div class="popularcard"><h3>POPULAR SERVICES</h3>{popular}<div id="popular-rest" hidden>{popular_rest}</div><button type="button" class="seemorebtn" id="seemore-btn" onclick="togglePopular()">See more services ↓</button></div></div>
</div></section>
<section class="benefitbar">
<div><b>✓ No obligation</b><span>Free to call, decide after you hear the price</span></div>
<div><b>✓ Real people</b><span>Talk directly with a local provider</span></div>
<div><b>✓ Clear coverage</b><span>ZIP check tells you instantly if we serve you</span></div>
<div><b>✓ One number per trade</b><span>No directories, no endless searching</span></div></section>
<section id="services" class="section"><p class="eyebrow dark">OUR SERVICES</p><h2>What do you need help with?</h2>
<p class="lead">Choose a service to see common jobs, check your area, and call directly.</p><div class="grid">{cards}</div></section>
<section id="how" class="section alt"><p class="eyebrow dark">HOW IT WORKS</p><h2>Help in three simple steps</h2><div class="steps">
<div class="step"><b>1</b><h3>Check your ZIP</h3><p>Enter your ZIP code to confirm service is available in your neighborhood.</p></div>
<div class="step"><b>2</b><h3>Choose your service</h3><p>Pick from 10 home services — plumbing, electrical, HVAC, roofing and more.</p></div>
<div class="step"><b>3</b><h3>Call & book</h3><p>Speak with a local provider, explain the job, and agree on a time and price.</p></div></div></section>
<section class="section why"><div><p class="eyebrow dark">WHY CALLHOMESERVICE</p><h2>Built for homeowners, not directories</h2>
<p class="lead">No accounts, no quote forms that go nowhere, no waiting days for callbacks. One clear path from problem to pro.</p>
<ul class="whylist"><li><b>Direct numbers</b> — every service has its own line.</li>
<li><b>Honest coverage</b> — if we don't serve your ZIP yet, we say so immediately.</li>
<li><b>Local first</b> — providers who work in your area.</li>
<li><b>Free to use</b> — calling costs nothing and commits you to nothing.</li></ul></div>
<div class="whycard"><h3>Not sure who to call?</h3><p>Start with your ZIP code. We'll show which services are available where you live.</p><div id="zip-why"></div></div></section>
<section class="section alt"><p class="eyebrow dark">HOMEOWNER GUIDES</p><h2>Popular guides & tips</h2><div class="grid guides">{guide_cards}</div></section>
<section id="faq" class="section"><p class="eyebrow dark">FAQ</p><h2>Common questions</h2>
<details><summary>Is CallHomeService available in my area?</summary><p>We cover most of the United States. Enter your ZIP code to check instantly.</p></details>
<details><summary>Does it cost anything to call?</summary><p>Calling is free and there's no obligation.</p></details>
<details><summary>Who will I be talking to?</summary><p>An independent local service provider in your area.</p></details>
<details><summary>What if service isn't available in my ZIP?</summary><p>We'll tell you clearly right away. Coverage keeps growing.</p></details></section>
<section class="ctabanner"><h2>Ready to get it fixed?</h2><p>Check your ZIP code and call a local pro today.</p>
<a class="callbtn big" href="#services">Choose Your Service</a></section>'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CallHomeService — Live Preview</title><style>{css}</style></head><body>
<div class="topbar"><span>Home services across the <b>United States</b></span><span>Mon–Sun · Talk to a local pro today</span></div>
<header class="header">
<a class="brand" href="#" onclick="showHome();return false"><img src="data:image/png;base64,{logo}" alt=""><span class="brandtext">Call<b>Home</b>Service</span></a>
<nav class="nav"><a href="#" onclick="showHome();return false">Home</a><a href="#" onclick="showServices();return false">Services</a><a href="#how" onclick="showHome()">How It Works</a><a href="#faq" onclick="showHome()">FAQ</a><a href="#" onclick="showAbout();return false">About</a><a href="#" onclick="showContact();return false">Contact</a></nav><button class="hamburger" onclick="openDrawer()" aria-label="Open menu">☰</button>
<div class="headerright"><button class="headercall" onclick="openCall()">Call Now</button>
<button class="themetoggle" id="themebtn" onclick="toggleTheme()" aria-label="Night or day mode">🌙</button></div></header>

<div id="drawerwrap"></div>
<main id="app"></main>
<footer class="footer"><div class="footgrid">
<div><a href="#" onclick="showHome();return false" class="brand footbrand" aria-label="CallHomeService home"><img src="data:image/png;base64,{logo}" alt=""><span class="brandtext">Call<b>Home</b>Service</span></a><p>Home services across the United States. Check your ZIP code, pick a service, and call a local pro directly.</p></div>
<div><h4>Services</h4>{foot1}</div><div><h4>More Services</h4>{foot2}</div>
<div><h4>Company</h4><a href="#how">How It Works</a><a href="#faq">FAQ</a><a href="#" onclick="showAbout();return false">About Us</a><a href="#" onclick="showContact();return false">Contact</a><a href="mailto:support@callhomeservice.com">support@callhomeservice.com</a></div></div>
<p class="disclosure">CallHomeService connects homeowners with independent service providers and may receive compensation for calls. Service availability varies by area.</p>
<p class="copy">© 2026 CallHomeService.com — Live preview</p></footer>
<div id="modal"></div>
<script>
const services={json.dumps(services)};
const CONTENTS={json.dumps(contents)};
const GUIDES={guides_json};
const APPLIANCE_IMG='data:image/webp;base64,{appliance_img}';
const SERVICE_IMGS={json.dumps({k:'data:image/webp;base64,'+v for k,v in service_imgs.items()})};
const HERO_IMG='data:image/webp;base64,{hero}';
const HOME={json.dumps(home)};
const EXCLUDED=["006","007","008","009","969","967","995","996","997","998","999"];
function covered(zip){{ if(!/^\\d{{5}}$/.test(zip)) return null; return !EXCLUDED.some(p=>zip.startsWith(p)); }}
function zipBox(slug){{ return `<div class="zipbox"><form class="zipform" onsubmit="return checkZip(event,this,'${{slug||''}}')"><label>Check availability in your area</label><div class="ziprrow"><input inputmode="numeric" maxlength="5" placeholder="Enter ZIP code" oninput="this.value=this.value.replace(/\\D/g,'')"><button type="submit">Check</button></div></form><div class="zipresult-slot"></div></div>`; }}
function checkZip(e,form,slug){{ e.preventDefault(); const zip=form.querySelector('input').value.trim(); const c=covered(zip);
 const box=form.parentElement.querySelector('.zipresult-slot'); const s=services.find(x=>x.slug===slug);
 if(c===null) box.innerHTML='<div class="zipresult"><p>Please enter a valid 5-digit ZIP code.</p></div>';
 else if(c){{ const hb=document.getElementById('herocallbtn'); if(hb) hb.style.display='none'; box.innerHTML=`<div class="zipresult"><p>Good news — service is available in ${{zip}}.</p>${{s?`<a class="callbtn" data-service="${{s.name}}" href="tel:+1${{s.phone.replace(/\\D/g,'')}}">Call ${{s.phone}}</a>`:'<p class="hint">Pick a service below to call a local pro.</p>'}}</div>`; }}
 else box.innerHTML=`<div class="zipresult"><p>Sorry, service isn't available in ${{zip}} yet.</p></div>`;
 return false; }}
function openDrawer(){{ const dark=document.documentElement.dataset.theme==='dark';
 document.getElementById('drawerwrap').innerHTML=`<div class="drawerback" onclick="closeDrawer()"></div>
 <aside class="drawer open"><div class="drawerhead"><div class="brand"><img src="data:image/png;base64,{logo}" alt=""><span class="brandtext">Call<b>Home</b>Service</span></div>
 <button class="drawerx" onclick="closeDrawer()" aria-label="Close menu">✕</button></div>
 <nav class="drawernav">
 <a href="#" onclick="closeDrawer();showHome();return false">Home</a>
 <button class="drawersvc" onclick="toggleDrawerSvc()">Services <span id="svcarr">▾</span></button>
 <div class="drawersvclist" id="drawersvclist" style="display:none">
 <a href="#" onclick="closeDrawer();showServices();return false">All services</a>
 ${{services.map(s=>`<a href="#" onclick="closeDrawer();showService('${{s.slug}}');return false">${{s.icon}} ${{s.name}}</a>`).join('')}}
 </div>
 <a href="#how" onclick="closeDrawer();showHome()">How It Works</a>
 <a href="#faq" onclick="closeDrawer();showHome()">FAQ</a></nav>
 <button class="darkrow" onclick="toggleTheme();openDrawer()"><span>🌙 Dark mode</span>
 <span class="switch ${{dark?'on':''}}"><i></i></span></button>
 <div class="drawercall"><button class="headercall" onclick="closeDrawer();openCall()">Call Now</button></div>
 <div class="drawercontact"><p>TALK TO OUR TEAM</p>
 <a href="mailto:support@callhomeservice.com">✉️ support@callhomeservice.com</a>
 <span>Mon–Sun · Talk to a local pro today</span></div></aside>`;
 document.body.style.overflow='hidden'; }}
function closeDrawer(){{ document.getElementById('drawerwrap').innerHTML=''; document.body.style.overflow=''; }}
function toggleDrawerSvc(){{ const el=document.getElementById('drawersvclist'); const open=el.style.display!=='none';
 el.style.display=open?'none':'flex'; document.getElementById('svcarr').textContent=open?'▾':'▴'; }}
function toggleNav(){{ document.getElementById('mainnav').classList.toggle('open'); }}
function closeNav(){{ document.getElementById('mainnav').classList.remove('open'); }}
function togglePopular(){{var r=document.getElementById('popular-rest'),b=document.getElementById('seemore-btn');var open=r.hidden;r.hidden=!open;b.textContent=open?'See less ↑':'See more services ↓';}}
function showGuide(slug){{const g=GUIDES.find(x=>x.slug===slug);if(!g)return;const s=services.find(x=>x.slug===g.service);const tel=s?'tel:+1'+s.phone.replace(/\D/g,''):'#';const img=SERVICE_IMGS[g.service]||'';const related=GUIDES.filter(x=>x.slug!==g.slug);
document.getElementById('app').innerHTML=`<section class="section guidepage"><p class="crumb"><a href="#" onclick="showHome();return false">Home</a> / Guides / ${{g.tag}}</p><div class="guidegrid"><article class="guidearticle"><span class="guidetag">${{g.tag}} Guide</span><h1>${{g.title}}</h1><p class="guidemeta">CallHomeService Guides · ${{g.readTime}} · Updated 2026</p><img class="guidehero" src="${{img}}" alt="${{g.tag}} professional at work"><p class="guidelead">${{g.intro}}</p><nav class="guidetoc"><h3>In this guide</h3><ol>${{g.sections.map(x=>`<li>${{x[0]}}</li>`).join('')}}</ol></nav>${{g.sections.map(x=>`<div class="guidesection"><h2>${{x[0]}}</h2><p>${{x[1]}}</p></div>`).join('')}}<h2>Frequently asked questions</h2>${{g.faqs.map(x=>`<details><summary>${{x[0]}}</summary><p>${{x[1]}}</p></details>`).join('')}}<h2>More homeowner guides</h2><div class="grid guides">${{related.map(r=>`<a class="card guide" href="#" onclick="showGuide('${{r.slug}}');return false"><img class="guidecardimg" src="${{SERVICE_IMGS[r.service]||''}}" alt="${{r.tag}} guide"><span class="guidetag">${{r.tag}}</span><h3>${{r.title}}</h3><p>${{r.text}}</p><span class="cardlink">Read guide →</span></a>`).join('')}}</div></article><aside class="catside">${{s?`<div class="sidecard guidecall"><span class="authbadge">✓ AUTHORIZED LINE</span><h3>Need a ${{s.name}} pro?</h3><p>${{s.tagline}}. Check your ZIP code, then call and talk to a local provider directly.</p><a class="btn amber guidecallbtn" href="${{tel}}" data-service="${{s.name}}">Call ${{s.phone}}</a><a class="cardlink" href="#" onclick="showService('${{s.slug}}');return false">Check availability in your area →</a></div>`:''}}</aside></div></section>`;
window.scrollTo(0,0);}}
function showAbout(){{document.getElementById('app').innerHTML=`<section class="section guidepage"><p class="crumb"><a href="#" onclick="showHome();return false">Home</a> / About Us</p><span class="guidetag">About CallHomeService</span><h1>The right pro for your home, one call away.</h1><p class="guidelead">CallHomeService is a home services connection platform for homeowners across the United States. We help you reach independent local service providers — quickly, clearly, and without endless searching.</p><div class="aboutstats"><div><b>10</b><span>home service categories</span></div><div><b>Most</b><span>US areas covered</span></div><div><b>7 days</b><span>a week, Mon–Sun</span></div><div><b>Free</b><span>to call, no obligation</span></div></div><h2>Who we are</h2><p>When something breaks at home — a washer that will not drain, an AC that stops cooling, a roof that starts leaking — most homeowners do not know which company to trust or even where to start. Directories list hundreds of names, and messages often go unanswered. CallHomeService was built to remove that friction: one clear place, organized by service, where you can check whether help is available in your area and speak to a provider directly.</p><h2>What we do</h2><p>For each of our ten categories — from appliance repair and plumbing to roofing and tree service — we maintain a dedicated service line and a page that explains the jobs covered, typical cost ranges, and practical tips before you call. Enter your ZIP code and we tell you instantly whether service is available near you. If it is, one tap connects you by phone with an independent local provider who handles that type of work.</p><h2>How we work with providers</h2><p>The professionals you speak with are independent service providers, not our employees. They set their own pricing and schedules, and any agreement for work is between you and the provider. That is why we always recommend asking about licensing, insurance, and getting the scope and price in writing before a job begins. CallHomeService may receive compensation for calls made through the site, which keeps the service free for homeowners.</p><h2>How it works</h2><div class="grid guides"><article class="card"><span class="cardicon">1</span><h3>Choose your service</h3><p>From appliance repair to roofing, each service has its own page with the jobs covered, typical costs, and helpful guides.</p></article><article class="card"><span class="cardicon">2</span><h3>Check your ZIP code</h3><p>Enter your ZIP code and we will tell you right away whether service is available in your area — no guessing.</p></article><article class="card"><span class="cardicon">3</span><h3>Call and talk directly</h3><p>Call the authorized line for your service and speak with an independent local provider about your job and pricing.</p></article></div><h2>What we cover</h2><p>We connect homeowners across most of the United States with independent providers in ten home service categories:</p><div class="aboutservices">${{services.map(s=>`<a href="#" onclick="showService('${{s.slug}}');return false">${{s.icon}} ${{s.name}}</a>`).join('')}}</div><h2>Our promise</h2><p><b>Clear coverage.</b> If we do not serve your ZIP code, we say so immediately. <b>Real people.</b> You talk directly with the provider who may do the work. <b>No obligation.</b> Calling is free — you decide after you hear the price. We always recommend asking your provider about licensing, insurance, and a written scope of work before any job begins.</p><p>CallHomeService connects homeowners with independent service providers and may receive compensation for calls. Service availability varies by area.</p><div class="guidecta"><h3>Ready to get started?</h3><p>Browse our services or check availability in your area.</p><a class="btn amber" href="#" onclick="showServices();return false">Browse services</a> <a class="btn" href="#" onclick="showContact();return false">Contact us</a></div></section>`;window.scrollTo(0,0);}}
function showContact(){{document.getElementById('app').innerHTML=`<section class="section guidepage"><p class="crumb"><a href="#" onclick="showHome();return false">Home</a> / Contact</p><span class="guidetag">Contact</span><h1>Talk to our team</h1><p class="guidelead">Questions about a service, your area, or this website? Send us a message — or, for help with a job at home, call a service line and talk to a local pro directly.</p><div class="guidegrid"><div><form class="contactform" onsubmit="return contactSubmit(event)"><label>Your name<input name="name" required placeholder="Full name"></label><label>Email address<input name="email" type="email" required placeholder="you@example.com"></label><label>How can we help?<textarea name="message" required rows="5" placeholder="Tell us what you need…"></textarea></label><button class="btn amber" type="submit">Send message</button></form><p>Email us anytime at <a href="mailto:support@callhomeservice.com">support@callhomeservice.com</a>. We are available Mon–Sun.</p></div><aside class="catside"><div class="sidecard"><h3>Service lines</h3><nav class="sidelist">${{services.map(s=>`<a href="tel:+1${{s.phone.replace(/\D/g,'')}}" data-service="${{s.name}}"><span>${{s.icon}} ${{s.name}}</span><b>${{s.phone}}</b></a>`).join('')}}</nav><p>Not sure if we cover your area? <a href="#" onclick="showServices();return false">Check your ZIP code first →</a></p></div></aside></div></section>`;window.scrollTo(0,0);}}
function contactSubmit(e){{e.preventDefault();const f=new FormData(e.target);window.location.href='mailto:support@callhomeservice.com?subject='+encodeURIComponent('Website message from '+f.get('name'))+'&body='+encodeURIComponent(f.get('message')+'%0A%0AFrom: '+f.get('name')+' <'+f.get('email')+'>');return false;}}
function showServices(){{ document.getElementById('app').innerHTML=`
<section class="cathero"><div style="max-width:var(--container);margin:0 auto">
<p class="crumb dark"><a href="#" onclick="showHome();return false">Home</a> / Services</p>
<p class="eyebrowpill">⌂ SERVICE DIRECTORY</p>
<h1>Every home service, in one organized place</h1>
<p class="sub dark" style="max-width:640px">Search for what you need. Each service page explains what the work involves, what it typically costs, and shows the call line for that service.</p>
</div></section>
<section class="section"><div class="dirsearch">
<input id="dirq" placeholder="Search services, e.g. leak, roof, panel…" oninput="filterDir(this.value)">
<p id="dircount"></p></div><div class="cards" id="dircards"></div></section>`;
 filterDir(''); window.scrollTo(0,0); }}
function filterDir(q){{ const list=services.filter(s=>(s.name+' '+s.tagline+' '+s.jobs.join(' ')).toLowerCase().includes(q.toLowerCase()));
 document.getElementById('dircount').textContent=list.length+' service'+(list.length!==1?'s':'')+' available';
 document.getElementById('dircards').innerHTML=list.map(s=>`<a href="#" class="card" onclick="showService('${{s.slug}}');return false">
 <span class="cardicon">${{s.icon}}</span><h3>${{s.name}}</h3><p>${{s.tagline}}</p>
 <b class="cardphone">${{s.phone}}</b><span class="cardlink">Check availability →</span></a>`).join('')||'<p class="lead">No service matches. Try another word.</p>'; }}
function showHome(){{ document.getElementById('app').innerHTML=HOME;
 document.getElementById('zip-home').innerHTML=zipBox('');
 document.getElementById('zip-why').innerHTML=zipBox('');
 window.scrollTo(0,0); }}
function showService(slug){{ const s=services.find(x=>x.slug===slug); const c=CONTENTS[slug]; const tel='tel:+1'+s.phone.replace(/\\D/g,'');
 const img = SERVICE_IMGS[slug] || HERO_IMG;
 document.getElementById('app').innerHTML=`
<section class="cathero"><div class="catgrid"><div>
<p class="crumb dark"><a href="#" onclick="showHome();return false">Home</a> / Services / ${{s.name}}</p>
<p class="eyebrowpill">⌂ HOME SERVICE</p><h1>${{s.name}}</h1><p class="sub dark">${{s.tagline}}. Check your ZIP code, then call to speak with a local pro.</p>
<div id="zip-svc"></div>
<a class="callbtn big" id="herocallbtn" data-service="${{s.name}}" href="${{tel}}">Call ${{s.phone}}</a>
<div class="trustrow dark"><span>✓ Free to call</span><span>✓ No obligation</span><span>✓ Most US areas</span></div></div>
<div class="catmedia"><img src="${{img}}" alt="${{s.name}} professional at work">
<a class="catbadge" data-service="${{s.name}}" href="${{tel}}"><span class="authpill">✓ AUTHORIZED LINE</span><b>${{s.phone}}</b></a></div>
</div></section>
<section class="catlayout"><article class="catmain">
${{c.intro.map((p,i)=>`<p class="${{i===0?'articlelead':''}}">${{p}}</p>`).join('')}}
<h2>Common ${{s.short.toLowerCase()}} problems</h2>
${{c.problems.map(p=>`<div class="problem"><h3>${{p.title}}</h3><p>${{p.text}}</p></div>`).join('')}}
<h2>What it typically costs</h2>
<table class="costtable"><tbody>${{c.costs.map(r=>`<tr><td>${{r[0]}}</td><td>${{r[1]}}</td></tr>`).join('')}}</tbody></table>
<p class="costnote">${{c.costNote}}</p>
<h2>How it works</h2><div class="steps">
<div class="step"><b>1</b><h3>Check your ZIP</h3><p>Confirm service is available in your neighborhood.</p></div>
<div class="step"><b>2</b><h3>Call the line</h3><p>Explain the job and hear your options and pricing.</p></div>
<div class="step"><b>3</b><h3>Book the visit</h3><p>Agree on a time that works for you. No obligation.</p></div></div>
<h2>Before you call — quick tips</h2>
<ul class="whylist">${{c.tips.map(x=>`<li>${{x}}</li>`).join('')}}</ul>
<h2>${{s.name}} questions</h2>
${{c.faqs.map(f=>`<details><summary>${{f.q}}</summary><p>${{f.a}}</p></details>`).join('')}}
</article>
<aside class="catside">
<div class="sidecard callcard"><p class="modaleyebrow">CALL CONNECTION</p>
<div class="connhead"><h3>${{s.name}}</h3><span class="authpill">✓ AUTHORIZED</span></div>
<div class="connbox"><p class="connlabel">SERVICE LINE</p><p class="connnum">${{s.phone}}</p>
<a class="conncall" data-service="${{s.name}}" href="${{tel}}">Call Now — ${{s.phone}}</a></div>
<p class="connnote">Free to call · No obligation · Mon–Sun</p></div>
<div class="sidecard"><h3>Check your area</h3><div id="zip-side"></div></div>
<div class="sidecard"><h3>Other services</h3><nav class="sidelist">
${{services.filter(x=>x.slug!==s.slug).map(x=>`<a href="#" onclick="showService('${{x.slug}}');return false"><span>${{x.icon}} ${{x.name}}</span><span>→</span></a>`).join('')}}
</nav></div>
<div class="sidecard"><h3>Popular guides</h3><nav class="sidelist">
<a href="#"><span>How much does a plumber cost?</span><span>→</span></a>
<a href="#"><span>AC not cooling? 7 checks first</span><span>→</span></a>
<a href="#"><span>Repair or replace your roof?</span><span>→</span></a>
</nav></div></aside></section>
`;
 document.getElementById('zip-svc').innerHTML=zipBox(s.slug);
 document.getElementById('zip-side').innerHTML=zipBox(s.slug);
 window.scrollTo(0,0); }}
function openCall(){{ document.getElementById('modal').innerHTML=`<div class="modalback" onclick="closeCall()"><div class="modal callmodal listmodal" onclick="event.stopPropagation()">
<button class="modalx" onclick="closeCall()">✕</button><p class="modaleyebrow">CALL A SERVICE LINE</p><h2>Choose the service you need</h2><p class="modalsub">Select a service to reveal its call connection.</p>
<div class="servicelist">${{services.map(s=>`<button class="serviceitem" onclick="callDetail('${{s.slug}}')"><span class="serviceicon">${{s.icon}}</span><span class="servicetext"><b>${{s.name}}</b><small>${{s.tagline}}</small></span><span class="chev">→</span></button>`).join('')}}</div></div></div>`; }}
function callDetail(slug){{ const s=services.find(x=>x.slug===slug);
 document.getElementById('modal').innerHTML=`<div class="modalback" onclick="closeCall()"><div class="modal callmodal" onclick="event.stopPropagation()">
<button class="modalx" onclick="closeCall()">✕</button>
<p class="modaleyebrow">CALL A SERVICE LINE</p><h2>${{s.name}}</h2>
<p class="modalsub">Tap the button to dial the number directly from your phone.</p>
<div class="connhead"><div><p class="modaleyebrow">CALL CONNECTION</p><h3>${{s.name}}</h3></div>
<span class="authpill">✓ AUTHORIZED LINE</span></div>
<div class="connbox"><p class="connlabel">SERVICE LINE</p><p class="connnum">${{s.phone}}</p>
<a class="conncall" data-confirmed="1" href="tel:+1${{s.phone.replace(/\\D/g,'')}}">Call Now — ${{s.phone}}</a></div>
<p class="connnote">🛡️ This button dials its own number directly — your call is never auto-connected or forwarded to another line. Calls are answered by independent participating providers; CallHomeService connects you and does not perform the work.</p>
<p class="connnote">ⓘ Ask the provider for their license number, insurance and a written scope before authorizing work.</p>
<div class="connfoot"><button class="choosebtn" onclick="openCall()">← Choose another service</button>
<a href="#" onclick="closeCall();showService('${{s.slug}}');return false">Read about ${{s.short.toLowerCase()}} →</a></div>
</div></div>`; }}
function closeCall(){{ document.getElementById('modal').innerHTML=''; }}
function toggleTheme(){{ const dark=document.documentElement.dataset.theme!=='dark';
 document.documentElement.dataset.theme=dark?'dark':'light';
 document.getElementById('themebtn').textContent=dark?'☀️':'🌙';
 try{{localStorage.setItem('chs-theme',dark?'dark':'light')}}catch(e){{}} }}
try{{ if(localStorage.getItem('chs-theme')==='dark'){{document.documentElement.dataset.theme='dark';document.getElementById('themebtn').textContent='☀️';}} }}catch(e){{}}
document.addEventListener('click',function(e){{ const a=e.target.closest('a[href^="tel:"]');
 if(!a||a.dataset.confirmed) return; e.preventDefault();
 const num=a.getAttribute('href').replace('tel:+1','').replace(/(\\d{{3}})(\\d{{3}})(\\d{{4}})/,'$1-$2-$3');
 const svc=a.dataset.service||'Home Service';
 document.getElementById('modal').innerHTML=`<div class="modalback" onclick="closeCall()"><div class="modal callmodal" onclick="event.stopPropagation()">
 <button class="modalx" onclick="closeCall()">✕</button>
 <p class="modaleyebrow">CALL A SERVICE LINE</p><h2>${{svc}}</h2>
 <p class="modalsub">Tap the button to dial the number directly from your phone.</p>
 <div class="connhead"><div><p class="modaleyebrow">CALL CONNECTION</p><h3>${{svc}}</h3></div>
 <span class="authpill">✓ AUTHORIZED LINE</span></div>
 <div class="connbox"><p class="connlabel">SERVICE LINE</p><p class="connnum">${{num}}</p>
 <a class="conncall" data-confirmed="1" href="${{a.getAttribute('href')}}">Call Now — ${{num}}</a></div>
 <p class="connnote">🛡️ This button dials its own number directly — your call is never auto-connected or forwarded to another line. Calls are answered by independent participating providers; CallHomeService connects you and does not perform the work.</p>
 <p class="connnote">ⓘ Ask the provider for their license number, insurance and a written scope before authorizing work.</p>
 </div></div>`; }});
showHome();
</script></body></html>'''
dest = root.parent/"files/callhomeservice-live-preview.html"
dest.write_text(html)
print(dest, len(html))
