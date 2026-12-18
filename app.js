// PASTE your Firebase config here. Until then the site runs in demo login mode.
const config={apiKey: "AIzaSyBABZvXy7P1-ZlzqrzkKqg8vTDyIrKi51A", authDomain: "ecoproject-c45ba.firebaseapp.com",   projectId: "ecoproject-c45ba",   appId: "1:213932100874:web:a52ac9f382c07cae5a7ef3"};
let db,cache={},auth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut;
if(config.apiKey&&window.firebase){
 firebase.initializeApp(config);auth=firebase.auth();db=firebase.firestore?firebase.firestore():null;
 onAuthStateChanged=(a,f)=>a.onAuthStateChanged(f);
 signInWithEmailAndPassword=(a,e,p)=>a.signInWithEmailAndPassword(e,p);
 createUserWithEmailAndPassword=(a,e,p)=>a.createUserWithEmailAndPassword(e,p);
 signOut=a=>a.signOut();
}else{
 onAuthStateChanged=(a,f)=>{const e=localStorage.getItem("demoUser");f(e?{uid:e}:null)};
 signInWithEmailAndPassword=createUserWithEmailAndPassword=async(a,e)=>localStorage.setItem("demoUser",e.toLowerCase());
 signOut=async()=>localStorage.removeItem("demoUser");
}


const LOGO=`<svg viewBox="0 0 40 40" width="34" height="34"><rect width="40" height="40" rx="11" fill="#0f3d2e"/><path d="M12 28c0-10 6-16 17-16 0 11-6 17-17 16z" fill="#b6f36a"/><path d="M12 28c5-6 9-9 14-12" stroke="#0f3d2e" stroke-width="2" fill="none"/></svg>`;
const G="#0f3d2e",L="#b6f36a";
const ART={
pod:`<circle cx="60" cy="60" r="38" fill="${G}"/><circle cx="60" cy="60" r="30" fill="none" stroke="${L}" stroke-width="5"/><circle cx="60" cy="60" r="12" fill="${L}"/>`,
square:`<rect x="24" y="30" width="72" height="60" rx="12" fill="${G}"/><rect x="34" y="40" width="52" height="30" rx="5" fill="${L}"/><circle cx="60" cy="80" r="3" fill="${L}"/>`,
tear:`<path d="M60 14S24 52 24 76a36 36 0 0 0 72 0C96 52 60 14 60 14z" fill="${G}"/><path d="M46 78a14 14 0 0 0 14 14" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
plug:`<rect x="28" y="34" width="64" height="62" rx="12" fill="${G}"/><rect x="44" y="14" width="8" height="24" rx="3" fill="${G}"/><rect x="68" y="14" width="8" height="24" rx="3" fill="${G}"/><path d="M64 48 52 70h10l-4 18 14-24H62z" fill="${L}"/>`,
car:`<path d="M14 78V64l12-20h48l14 20v14z" fill="${G}"/><path d="M32 50h18v14H26zM56 50h16l10 14H56z" fill="${L}"/><circle cx="36" cy="80" r="10" fill="#fff" stroke="${G}" stroke-width="6"/><circle cx="84" cy="80" r="10" fill="#fff" stroke="${G}" stroke-width="6"/>`,
combo:`<path d="M8 62 42 30l34 32v30H8z" fill="${G}"/><rect x="30" y="70" width="24" height="22" fill="${L}"/><path d="M66 90V78l8-14h24l8 14v12z" fill="${L}" stroke="${G}" stroke-width="3"/>`};
const art=id=>`<div class="ph"><svg viewBox="0 0 120 120">${ART[id]}</svg><img src="img/${id}.png" alt="" onerror="this.remove()"></div>`;

const P=[["pod","Carbon Passbook Pod","Flagship home hub: LED ring, OLED, NDIR CO₂, VOC + PM2.5, CT clamp and waste load-cell.",["84×33 mm","BLE + Wi-Fi","72h backup"]],
["square","Square","Tracks phantom standby power of TVs, routers and consoles.",["Standby power","Plug & play"]],
["tear","Teardrop","For fridges, washers and dryers. Detects compressor and door-seal faults.",["Fault alerts","Appliances"]],
["plug","16A Plug-in","Heavy-duty plug for geysers, ACs, ovens and heaters with CO and thermal sensing.",["16A","CO + thermal"]],
["car","Car OBD-II + Probe","16-pin OBD-II adapter with clip-on exhaust probe: live tailpipe CO₂, CO and NOx.",["SAFE & CLEAN badge","₹299 probe tip"]],
["combo","Home + Car Combo","One passbook for your home and your car with AI Eco-Coach.",["Best value","High savings"]]].map(([id,n,d,t])=>({id,n,d,t,p:1499}));
const page=document.body.dataset.page,$=s=>document.querySelector(s),main=$("main");
let user;
const KEYS=["cart","orders","bills"];
const ref=k=>db.collection("users").doc(user.uid).collection("data").doc(k);
const get=(k,d)=>cache[k]??d;
const set=(k,v)=>{cache[k]=v;
 if(db)ref(k).set({v:JSON.stringify(v)}).catch(e=>pop("Could not save: "+e.code));
 else localStorage.setItem(user.uid+k,JSON.stringify(v))};
const load=async()=>{cache={};
 for(const k of KEYS){
  if(db){const s=await ref(k).get();if(s.exists)cache[k]=JSON.parse(s.data().v)}
  else{const x=localStorage.getItem(user.uid+k);if(x)cache[k]=JSON.parse(x)}}};
const pop=t=>{const e=$("#pop");e.textContent=t;e.className="on";setTimeout(()=>e.className="",2800)};
const items=c=>P.filter(p=>c[p.id]);
const total=c=>items(c).reduce((s,p)=>s+p.p*c[p.id],0);
const card=p=>`<div class="card">${art(p.id)}<h3>${p.n}</h3><p>${p.d}</p><div class="chips">${p.t.map(x=>`<span>${x}</span>`).join("")}</div><div class="row" style="margin-top:12px"><b>₹${p.p.toLocaleString("en-IN")}</b><button data-add="${p.id}">Add to cart</button></div></div>`;
const H=(t,p)=>`<div class="sec-h"><h2>${t}</h2>${p?`<p>${p}</p>`:""}</div>`;

function nav(){
 const f=location.pathname.split("/").pop()||"index.html",a=(h,t)=>`<a href="${h}" class="${f==h?"on":""}">${t}</a>`;
 $("nav").innerHTML=`<a class="logo" href="index.html">${LOGO} EcoLedger</a>${a("index.html","Home")}${a("shop.html","Shop")}${a("cart.html","Cart"+(user?` (${Object.values(get("cart",{})).reduce((a,b)=>a+b,0)})`:""))}${a("orders.html","Orders")}${a("bills.html","Bills & Credits")}${user?'<a id="out">Logout</a>':a("login.html","Login")}`;
 if(user)$("#out").onclick=()=>signOut(auth).then(()=>{cache={};location="index.html"});
}

/* ---------- BILLS ENGINE ---------- */
const M="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const T={elec:{n:"Electricity",ico:"⚡",tab:"⚡ Electricity (Home)",unit:"kWh",def:300,lab:"Units used",btn:"⚡ Sync smart meter (demo)",head:"Home appliances: units used per month"},
 car:{n:"Car",ico:"🚗",tab:"🚗 Car",unit:"kg CO₂",def:150,lab:"Tailpipe CO₂ emitted",btn:"🔌 Read OBD-II probe (demo)",head:"Car: CO₂ emission per month"}};
const RATE=8,KG=.36,CR=2,TREE=21; // ₹ per unit, kg CO2 per kWh (deck: 340 kWh = 122 kg), ₹ per credit, kg CO2 per tree/yr
const VOUCH=[["Fabindia","🧵"],["Van Heusen","👔"],["BIBA","👗"],["The Terra Tribe","🌿"],["Haldiram's","🥨"],["Blinkit","⚡"],["Zepto","🛒"],["Swiggy","🍽️"],["Metro Card","🚇"]];
let mi={elec:0,car:0},busy=0,showSum=0;
const bd=()=>{let d=get("bills",{});if(d.u)d={elec:{base:d.base,u:d.u}};
 d.elec??={base:null,u:[]};d.car??={base:null,u:[]};d.used??=0;d.log??=[];return d};
const prevOf=(s,k)=>k?s.u[k-1]:s.base;
const crOf=(s,k)=>s.u[k]!=null&&prevOf(s,k)!=null?Math.max(0,prevOf(s,k)-s.u[k])*CR:0;
const earned=d=>["elec","car"].reduce((a,t)=>a+M.reduce((s,_,k)=>s+crOf(d[t],k),0),0);
const saved=s=>M.reduce((a,_,k)=>a+(s.u[k]!=null&&prevOf(s,k)!=null?Math.max(0,prevOf(s,k)-s.u[k]):0),0);
const tick=(from,to,ms)=>new Promise(r=>{const el=$("#cnt b"),n=24;let i=0;
 const h=setInterval(()=>{i++;el.textContent=Math.round(from+(to-from)*i/n);if(i>=n){clearInterval(h);r()}},ms/n)});

function bills(){
 let tab;
 const frame=()=>{tab=["elec","car","redeem"].includes(location.hash.slice(1))?location.hash.slice(1):"elec";const d=bd(),bal=earned(d)-d.used;
  main.innerHTML=`<div class="row"><div><h1 style="font-size:2.2rem">Bills & Credits</h1><p style="color:var(--m);margin:0">Reduce usage every month, earn ${CR} Green Credits per unit saved.</p></div><div class="chip">🌱 ${bal} credits · ₹${bal*CR}</div></div>
  <div style="margin:18px 0"><div class="tabs">${["elec","car"].map(t=>`<a href="#${t}" class="${tab==t?"on":""}">${T[t].tab}</a>`).join("")}<a href="#redeem" class="${tab=="redeem"?"on":""}">🎁 Redeem credits</a></div></div><div id="v"></div>`;
  tab=="redeem"?redeem(d,bal):ledger(tab,d)};
 const ledger=(t,d)=>{const c=T[t],s=d[t];let i=mi[t];
  const draw=()=>{const cur=s.u[i],pv=prevOf(s,i),shown=cur??pv??"–";
   $("#v").innerHTML=`<div class="two"><div class="card"><h3>${c.head}</h3>
   <div class="pills">${M.map((m,k)=>`<button data-m="${k}" class="${k==i?"on":""} ${s.u[k]!=null?"f":""}">${m}</button>`).join("")}</div>
   <div class="cnt" id="cnt"><b>${shown}</b> <small>${c.unit}</small></div>
   <p>${M[i]} · ${cur!=null&&pv!=null&&cur<=pv?'<span class="badge">SAFE & CLEAN ✓</span>':"awaiting reading"}</p>
   ${i?"":`<label>Last December's ${c.unit} (starting point)<input id="base" type="number" min="0" value="${s.base??""}"></label>`}
   <label>${c.lab} in ${M[i]} (${c.unit})<input id="u" type="number" min="0" value="${cur??""}"></label>
   <div class="row"><button id="save" ${busy?"disabled":""}>Save</button><button id="meter" class="dk" ${busy?"disabled":""}>${c.btn}</button><button id="auto" class="o" ${busy?"disabled":""}>▶ Auto-run to Dec</button></div></div>
   <div class="card"><h3>Credits this month</h3><div class="big">${crOf(s,i)}</div><p>Total ${c.n.toLowerCase()} credits: <b>${M.reduce((a,_,k)=>a+crOf(s,k),0)}</b></p>
   <table><tr><th>Month</th><th>${c.unit}</th><th>Credits</th></tr>${M.map((m,k)=>`<tr><td>${m}</td><td>${s.u[k]??"–"}</td><td>${s.u[k]!=null?crOf(s,k):"–"}</td></tr>`).join("")}</table></div></div>
   <div style="margin:24px 0;text-align:center"><button id="sum" style="font-size:1.05rem;padding:14px 28px">📊 Generate yearly savings</button></div><div id="sumv"></div>`;
   $("#v").onclick=e=>{const m=e.target.dataset.m;if(m!=null&&!busy){mi[t]=i=+m;draw()}};
   const base=()=>{const b=$("#base");if(b&&b.value!=="")s.base=Math.max(0,+b.value)};
   const val=(k,v)=>{s.u[k]=v;set("bills",d)};
   $("#save").onclick=()=>{base();if(prevOf(s,i)==null)return pop(i?"Fill the previous month first":"Enter last December's value first");
    const v=$("#u").value;if(v===""||+v<0)return pop("Enter a valid value");val(i,+v);frame();pop(`Saved. +${crOf(s,i)} credits`)};
   const run=async k=>{const p=prevOf(s,k)??(s.base=+($("#base")?.value||c.def));
    const to=Math.round(p*(.8+Math.random()*.15));i=k;mi[t]=k;
    if(k!=0||$("#cnt"))await tick(p,to,1000);val(k,to)};
   $("#meter").onclick=async()=>{base();if(i&&s.u[i-1]==null)return pop("Fill the previous month first");busy=1;
    if(s.base==null)s.base=+($("#base")?.value||c.def);$("#meter").textContent="Reading…";await run(i);busy=0;frame();pop(`Reading synced. +${crOf(s,i)} credits`)};
   $("#auto").onclick=async()=>{base();if(i&&s.u[i-1]==null)return pop("Fill the previous month first");
    if(s.base==null)s.base=+($("#base")?.value||c.def);busy=1;
    for(let k=i;k<12;k++){i=k;mi[t]=k;draw();await run(k)}
    busy=0;frame();pop("Year simulated ✓ Tap Generate yearly savings")};
   $("#sum").onclick=()=>{showSum=!showSum;sumView();};sumView()};
  const sumView=()=>{const e=$("#sumv");if(!showSum)return e.innerHTML="";
   const eu=saved(d.elec),ck=saved(d.car),co2=Math.round(eu*KG+ck),cr=earned(d),mx=Math.max(1,...M.map((_,k)=>crOf(d.elec,k)+crOf(d.car,k)));
   e.innerHTML=`<div class="band"><h2>Your yearly savings</h2><p>Dec ${new Date().getFullYear()} ledger · Green Score up</p></div><div class="grid" style="margin-top:16px">
   ${[["⚡ "+eu+" kWh","electricity saved"],["₹"+(eu*RATE).toLocaleString("en-IN"),"bill saved (@₹"+RATE+"/unit)"],["🚗 "+ck+" kg","car CO₂ reduced"],["🌍 "+co2+" kg","total CO₂ avoided"],["🌳 "+(co2/TREE).toFixed(1),"trees equivalent"],["🌱 "+cr,"credits earned = ₹"+cr*CR]].map(([a,b])=>`<div class="stat"><b>${a}</b><span>${b}</span></div>`).join("")}</div>
   <div class="card" style="margin-top:16px;padding-bottom:36px"><h3>Credits by month</h3><div class="bars">${M.map((m,k)=>{const v=crOf(d.elec,k)+crOf(d.car,k);return`<div style="height:${v/mx*100}%" title="${v}"><i>${m}</i></div>`}).join("")}</div></div>
   <div style="text-align:center;margin-top:16px"><a class="btn" href="#redeem">🎁 Redeem credits</a></div>`;e.scrollIntoView({behavior:"smooth"})};
  draw()};
 const redeem=(d,bal)=>{$("#v").innerHTML=`<p>Convert credits into vouchers from partner brands (demo). 1 credit = ₹${CR}.</p><div class="grid">${VOUCH.map(([b,i],k)=>`<div class="card v"><div class="ph">${i} ${b}</div>${[200,500].map(v=>`<button data-r="${k}" data-v="${v}" ${bal<v/CR?"disabled":""}>₹${v} · ${v/CR} cr</button>`).join("")}</div>`).join("")}</div>
  <h3 style="margin-top:30px">Redeemed vouchers</h3>${d.log.length?`<table><tr><th>Date</th><th>Brand</th><th>Value</th><th>Credits</th><th>Code</th></tr>${d.log.map(l=>`<tr><td>${l.date}</td><td>${l.b}</td><td>₹${l.v}</td><td>${l.c}</td><td><b>${l.code}</b></td></tr>`).join("")}</table>`:"<p>Nothing redeemed yet.</p>"}`;
  $("#v").onclick=e=>{const {r,v}=e.target.dataset;if(r==null)return;const c=v/CR;if(bal<c)return pop("Not enough credits");
   d.used+=c;d.log.unshift({b:VOUCH[r][0],v:+v,c,date:new Date().toLocaleDateString("en-IN"),code:"EL"+Math.random().toString(36).slice(2,8).toUpperCase()});set("bills",d);frame();pop("🎉 Voucher redeemed")}};
 frame();window.onhashchange=()=>{showSum=0;if(!busy)frame()};main.addEventListener("click",e=>{const a=e.target.closest(".tabs a");if(!a||busy)return;e.preventDefault();history.replaceState(null,"",a.getAttribute("href"));showSum=0;frame()})}

/* ---------- PAGES ---------- */
const FEAT=[["Personal Carbon Passbook","Running record of emissions, reductions and rewards"],["Everyday footprint tracker","Travel, electricity, fuel, food and shopping"],["Green Score","Simple 0–100 score that improves with lower-carbon actions"],["Action recommendations","AI nudges such as “take metro twice this week”"],["Green Points & rewards","Cashback, vouchers, tree-planting, verified offsets"],["Offset marketplace","Certified Indian afforestation, solar and clean-cooking projects"],["Product carbon labels","Partner brands show emissions and repairability"],["Family & community challenges","Offices, societies and colleges compete"],["UPI payments","One-tap payment for devices, offsets and plans"],["Privacy-first design","You control your data permissions"]];
const views={
index(){main.innerHTML=`<section class="hero" style="margin-top:0"><div><span class="tag">VerdantLedger Technologies · Carbon Passbook</span><h1>Track green.<br><em>Earn green.</em></h1><p>Your everyday passbook for a lower-carbon life. Smart sensors for your home and car turn invisible waste into visible savings and Green Credits.</p><a class="btn" href="shop.html">Shop devices</a> <a class="btn o" href="bills.html" style="margin-left:6px">Open my passbook</a></div><div class="orb">${LOGO.replace('width="34" height="34"','')}</div></section>
<section><div class="grid">${[["67%","of India's household CO₂e comes from electricity (2025)"],["2.6 bn t","estimated household emissions per year"],["84.9%","of vehicle-related household CO₂e from personal vehicles"],["82%","of Indian consumers now shop more sustainably (Ipsos 2024)"]].map(([a,b])=>`<div class="stat"><b>${a}</b><span>${b}</span></div>`).join("")}</div></section>
<section class="two" style="align-items:stretch"><div class="card"><span class="tag" style="background:#fdeaea;color:#b33">The problem</span><h2>Invisible waste</h2><p>Urban households waste about 22% of electricity, gas and water without knowing. Cars emit excess CO and NOx between 6-month PUC checks.</p></div><div class="card dk"><span class="tag">Our solution</span><h2>Hardware + service platform</h2><p style="color:#cfe3d6">A three-pillar ecosystem (Home, Water, Car) synced over BLE and Wi-Fi to one AI passbook, with 18-minute doorstep technicians and Green Credits.</p></div></section>
<section>${H("How it works","From sensor to reward in four steps")}<div class="grid">${[["Install","2-minute DIY setup, zero rewiring."],["Track","Sensors record units, kg CO₂ and rupees."],["Reduce","AI tips plus doorstep technicians in 18 minutes."],["Earn","Every unit saved gives "+CR+" Green Credits to redeem."]].map(([a,b],k)=>`<div class="card"><div class="num">${k+1}</div><h3>${a}</h3><p>${b}</p></div>`).join("")}</div></section>
<section>${H("Three pillars","Home, Water and Car in one ledger")}<div class="grid">${[["🏠","Household & appliances","Pod, Square, Teardrop and 16A plug-ins. 18–26% lower monthly bills, ₹750–1,450 saved per month in an urban 3BHK."],["💧","Water module","Clamp-on ultrasonic flow sensing with leak and RO-reject alerts. Water is 18–25% of the hidden footprint."],["🚗","Car OBD-II + probe","Live tailpipe CO₂, CO and NOx, SAFE & CLEAN badge, Eco-Score 84 and one-tap Doorstep Mechanic."]].map(([i,a,b])=>`<div class="card"><div class="num" style="width:50px;height:50px;font-size:1.5rem">${i}</div><h3>${a}</h3><p>${b}</p></div>`).join("")}</div></section>
<section>${H("Meet the devices","Starting at ₹1,499. Free app, ₹99/month Passbook Pro.")}<div class="grid">${P.slice(0,3).map(card).join("")}</div><p style="text-align:center"><a class="btn dk" href="shop.html">See all 6 devices</a></p></section>
<section>${H("Carbon Passbook features")}<div class="grid">${FEAT.map(([a,b],k)=>`<div class="card"><div class="num">${k+1}</div><h3>${a}</h3><p>${b}</p></div>`).join("")}</div></section>
<section class="band"><h2>Real impact for your family</h2><div class="grid" style="margin-top:18px">${[["₹1,500–3,000","saved per family per month"],["~1.8 tonnes","CO₂ cut per year, home + car"],["150–250","Green Credits per month (₹300–500)"],["< 3.5 months","payback on the device"]].map(([a,b])=>`<div><b style="font:800 1.9rem 'Bricolage Grotesque'">${a}</b><br>${b}</div>`).join("")}</div></section>
<section>${H("Redeem credits at brands you love","Green Points convert into vouchers at partner outlets across India")}<div class="grid">${VOUCH.map(([b,i])=>`<div class="card v"><div class="ph">${i} ${b}</div></div>`).join("")}</div></section>
<section>${H("Why EcoLedger","The first dual Home-and-Car Carbon Passbook")}<div class="grid">${[["Up to 26%","lower utility bills"],["18 min","doorstep mechanic dispatch"],["Zero","manual entry or bill uploads"],["88%","materials recovered at end of life"]].map(([a,b])=>`<div class="stat"><b>${a}</b><span>${b}</span></div>`).join("")}</div></section>
<section class="two"><div class="card"><h2>Who it's for</h2><p>Urban digital-first consumers aged 18–40, dual-income metro households, car owners, RWAs and fleets. Rolling out first in Mumbai, Bengaluru, Delhi NCR and Pune.</p></div><div class="card"><h2>About VerdantLedger</h2><p>Environment-sustainability company since 2015 helping businesses and communities measure, reduce, report and offset their impact. <b>Vision:</b> every individual and organisation can understand, reduce and take responsibility for their carbon impact.</p></div></section>`},

shop(){main.innerHTML=`<h1>Shop</h1><p style="color:var(--m)">Free app. Rs 1,499 per device. Rs 99/month Passbook Pro.</p><input id="q" placeholder="Search devices"><div class="grid" id="list"></div>`;
 const draw=()=>$("#list").innerHTML=P.filter(p=>(p.n+p.d+p.t).toLowerCase().includes($("#q").value.toLowerCase())).map(card).join("")||"No device matches. Try another word.";
 $("#q").oninput=draw;draw()},
cart(){const c=get("cart",{});
 if(!items(c).length){main.innerHTML='<h1>Your cart is empty</h1><a class="btn" href="shop.html">Shop devices</a>';return}
 main.innerHTML=`<h1>Cart</h1>${items(c).map(p=>`<div class="card row"><b>${p.i} ${p.n}</b><span><button data-q="${p.id}" data-d="-1">−</button> ${c[p.id]} <button data-q="${p.id}" data-d="1">+</button></span><b>₹${p.p*c[p.id]}</b></div><br>`).join("")}
 <form class="card box"><h2>Checkout: ₹${total(c)}</h2><input name="name" placeholder="Full name" required><input name="phone" placeholder="10-digit phone" pattern="[0-9]{10}" required><input name="addr" placeholder="Address" required><input name="pin" placeholder="PIN code" pattern="[0-9]{6}" required><select name="pay"><option>Cash on delivery</option><option>UPI (demo)</option></select><button>Place order</button></form>`;
 $("form").onsubmit=e=>{e.preventDefault();
  set("orders",[{id:"EL"+Date.now().toString().slice(-8),date:new Date().toLocaleDateString("en-IN"),list:items(c).map(p=>p.n+" × "+c[p.id]),total:total(c),pay:e.target.pay.value},...get("orders",[])]);
  set("cart",{});nav();pop("🎉 Order placed!");main.innerHTML='<h1>Thank you!</h1><a class="btn" href="orders.html">View my orders</a>'}},

orders(){main.innerHTML="<h1>My orders</h1>"+(get("orders",[]).map(o=>`<div class="card"><div class="row"><b>${o.id}</b><span>${o.date}</span></div><p>${o.list.join("<br>")}</p><b>₹${o.total}</b> · ${o.pay} · Confirmed</div><br>`).join("")||'<p>No orders yet.</p><a class="btn" href="shop.html">Shop devices</a>')},

bills,

login(){main.innerHTML=`<form class="card box"><h1>Login</h1><input id="e" type="email" placeholder="Email" required><input id="p" type="password" placeholder="Password (6+ characters)" minlength="6" required><button value="in">Login</button> <button value="up">Create account</button></form>`;
 $("form").onsubmit=ev=>{ev.preventDefault();
  (ev.submitter.value==="up"?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,$("#e").value,$("#p").value).then(()=>location="shop.html").catch(x=>pop(x.code.replace("auth/","").replaceAll("-"," ")))}}
};

document.addEventListener("click",e=>{const {add,q,d}=e.target.dataset;if(!add&&!q)return;
 if(!user)return location="login.html";
 const c=get("cart",{}),k=add||q;c[k]=(c[k]||0)+(add?1:+d);if(c[k]<1)delete c[k];set("cart",c);nav();
 add?pop("Added to cart"):views.cart()});

let ready;
onAuthStateChanged(auth,async u=>{user=u;
 if(u){try{await load()}catch(e){pop("Could not load data: "+e.code)}}
 nav();
 if(!u&&["cart","orders","bills"].includes(page))return location="login.html";
 if(!ready){ready=1;views[page]()}});
document.body.insertAdjacentHTML("beforeend",`<footer><div class="grid"><div><b>EcoLedger</b><br>Track Green. Earn Green.<br>VerdantLedger Technologies Pvt. Ltd.</div><div><b>Contact</b><br>hello@verdantledger.in<br>advisory@verdantledger.in<br>+91 80 4128 7490</div><div><b>Hubs</b><br>Bengaluru · Mumbai · Delhi NCR · Pune & Sriperumbudur</div></div></footer>`);
