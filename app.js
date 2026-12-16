(function aeris(){
  "use strict";
  const pages=["Dashboard","Issue Equipment","Aircrew","Locker Listing","AFE Members","AFE Chat","Equipment","Inspections","Hand Receipts","Training","Activity Log","Search Results","Settings"];
  const icons=["▦","⇄","◎","▣","◉","✉","◇","✓","▤","△","◷","⌕","⚙"];
  const key="aeris-public-demo-v2";
  const $=s=>document.querySelector(s), esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const today=()=>new Date().toISOString().slice(0,10);
  const shift=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
  const initial=()=>({
    people:[{id:"DEMO-P01",name:"Demo Aircrew Alpha",group:"Sample Group A",status:"Current",locker:"L-01",size:"M",setup:"Complete"},{id:"DEMO-P02",name:"Demo Aircrew Bravo",group:"Sample Group B",status:"Current",locker:"L-02",size:"L",setup:"Pending"},{id:"DEMO-P03",name:"Demo Aircrew Charlie",group:"Sample Group A",status:"Inbound",locker:"Unassigned",size:"S",setup:"Pending"},{id:"DEMO-P04",name:"Demo Aircrew Delta",group:"Sample Group C",status:"Current",locker:"L-04",size:"M",setup:"Complete"}],
    members:[{id:"DEMO-M01",name:"Demo Technician A",role:"Technician",status:"Available"},{id:"DEMO-M02",name:"Demo Reviewer B",role:"Reviewer",status:"Available"},{id:"DEMO-M03",name:"Demo Supervisor C",role:"Supervisor",status:"Away"}],
    gear:[{id:"DEMO-101",name:"Sample kit A",category:"Kit",status:"Available",condition:"Serviceable",due:shift(28),location:"L-01"},{id:"DEMO-102",name:"Sample kit B",category:"Kit",status:"Issued",condition:"Serviceable",due:shift(14),location:"L-02"},{id:"DEMO-103",name:"Sample protective item A",category:"Protective",status:"Available",condition:"Serviceable",due:shift(60),location:"L-03"},{id:"DEMO-104",name:"Sample training item A",category:"Training",status:"Review",condition:"Needs review",due:shift(-3),location:"L-04"},{id:"DEMO-105",name:"Sample storage case",category:"Storage",status:"Available",condition:"Serviceable",due:shift(7),location:"L-05"},{id:"DEMO-106",name:"Sample training item B",category:"Training",status:"Available",condition:"Serviceable",due:shift(45),location:"L-06"}],
    receipts:[{id:"TX-001",person:"DEMO-P02",items:["DEMO-102"],issued:shift(-4),due:shift(7),status:"Open"}],
    inspections:[{id:"INSP-001",asset:"DEMO-101",date:shift(-10),result:"Pass",review:"Accepted",notes:"Fictional example"}],
    training:[{id:"TR-001",person:"DEMO-P01",topic:"Sample orientation",due:shift(30),status:"Complete"},{id:"TR-002",person:"DEMO-P02",topic:"Sample refresher",due:shift(5),status:"Pending"},{id:"TR-003",person:"DEMO-P03",topic:"Sample orientation",due:shift(12),status:"Pending"}],
    messages:[{author:"Demo Technician A",body:"Welcome to the fictional workspace. Sample inventory has been added.",time:"Sample event"},{author:"Demo Supervisor C",body:"Please review the sample dashboard.",time:"Sample event"}],
    events:[{id:"EV-001",title:"Demo training review",date:today()},{id:"EV-002",title:"Sample inventory review",date:shift(7)}],
    activity:[{time:"Sample event",message:"Sample transaction TX-001 created"},{time:"Sample event",message:"Sample asset DEMO-104 marked for review"}],theme:"light",role:"Administrator"
  });
  function load(){try{let s=JSON.parse(localStorage.getItem(key));if(s&&Array.isArray(s.gear)&&Array.isArray(s.people)&&Array.isArray(s.events))return s}catch{}return initial()}
  let s=load(),page="Dashboard",search="",filter="",chatChannel="General";
  const root=$("#content"), dialog=$("#editor");
  function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
  function log(message){s.activity.unshift({time:new Date().toLocaleString(),message});save();render()}
  function go(p){page=p;filter="";render();window.scrollTo(0,0)}
  function name(id){return s.people.find(x=>x.id===id)?.name||id}
  function item(id){return s.gear.find(x=>x.id===id)?.name||id}
  const id=(prefix)=>prefix+"-"+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
  const status=v=>`<span class="tag ${/Complete|Available|Serviceable|Accepted|Pass|Current|Closed/.test(v)?"good":/Pending|Review|Open|Issued|Inbound|Away/.test(v)?"warn":"neutral"}">${esc(v)}</span>`;
  const btn=(label,action,record="",kind="secondary")=>`<button class="${kind}" data-action="${esc(action)}" data-id="${esc(record)}">${esc(label)}</button>`;
  const table=(headers,rows)=>`<div class="scroll"><table><thead><tr>${headers.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>${rows.length?"":'<p class="empty">No matching records.</p>'}</div>`;
  const panel=(title,body,actions="")=>`<section class="panel"><div class="panel-head"><h2>${esc(title)}</h2><div class="actions">${actions}</div></div>${body}</section>`;
  const metric=(label,n,detail)=>`<div class="metric"><small>${esc(label)}</small><strong>${esc(n)}</strong><span>${esc(detail)}</span></div>`;
  const matches=x=>JSON.stringify(x).toLowerCase().includes(filter.toLowerCase());
  const toolbar=()=>`<div class="toolbar"><input id="filter" placeholder="Filter records…" aria-label="Filter records" value="${esc(filter)}"></div>`;
  const input=(label,n,v="",type="text")=>`<label>${esc(label)}<input name="${esc(n)}" type="${type}" value="${esc(v)}" required maxlength="80"></label>`;
  const select=(label,n,options,value="")=>`<label>${esc(label)}<select name="${esc(n)}">${options.map(x=>{let a=Array.isArray(x)?x:[x,x];return `<option value="${esc(a[0])}" ${a[0]===value?"selected":""}>${esc(a[1])}</option>`}).join("")}</select></label>`;
  function modal(title,body,submit){$("#modalTitle").textContent=title;$("#modalBody").innerHTML=body;$("#editorForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.currentTarget);if(submit(f)!==false)dialog.close()};dialog.showModal()}
  function exportCSV(filename,rows){const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  function printRecord(title,body){$("#printArea").innerHTML=`<h1>${esc(title)}</h1><p>FICTIONAL PORTFOLIO DEMONSTRATION · Not an official form</p>${body}`;window.print()}
  function render(){
    document.documentElement.dataset.theme=s.theme;
    $("#heading").textContent=page;
    $("#nav").innerHTML=pages.filter(p=>p!=="Search Results").map(p=>`<button data-page="${p}" class="${p===page?"active":""}"><span>${icons[pages.indexOf(p)]}</span>${p}</button>`).join("");
    $("#roleLabel").textContent=s.role+" · Preview";
    $("#noticeCount").textContent=s.gear.filter(x=>x.condition!=="Serviceable"||x.due<=today()).length+s.training.filter(x=>x.status==="Pending").length;
    const gearRows=()=>s.gear.filter(matches).map(x=>[esc(x.id),esc(x.name),esc(x.category),status(x.status),status(x.condition),esc(x.due),btn("Edit","gearEdit",x.id)+btn("History","gearHistory",x.id)]);
    const receiptRows=()=>s.receipts.filter(matches).map(x=>[esc(x.id),esc(name(x.person)),esc(x.items.join(", ")),esc(x.issued),esc(x.due),status(x.status==="Open"&&x.due<today()?"Overdue":x.status),btn("Print","printReceipt",x.id)+(x.status==="Open"?btn("Return","return",x.id,"primary"):"")]);
    const activityRows=()=>s.activity.filter(matches).map(x=>[esc(x.time),esc(x.message)]);
    if(page==="Dashboard"){
      let ready=s.people.filter(x=>x.setup==="Complete").length;
      root.innerHTML=`<div class="metrics">${metric("Aircrew profiles",s.people.length,"Fictional personnel")}${metric("Equipment",s.gear.length,"Sample inventory")}${metric("Open receipts",s.receipts.filter(x=>x.status==="Open").length,"Transactions awaiting return")}${metric("Attention",s.gear.filter(x=>x.condition!=="Serviceable"||x.due<=today()).length,"Illustrative review items")}</div>
      <div class="split">${panel("Readiness overview",`<div class="progress"><div style="width:${s.people.length?ready/s.people.length*100:0}%"></div></div><p>${ready} of ${s.people.length} profiles have completed sample setup tasks.</p>${btn("View aircrew","navigate","Aircrew")}`)}${panel("Attention center",table(["Item","Status"],s.gear.filter(x=>x.condition!=="Serviceable"||x.due<=today()).map(x=>[esc(x.name),status("Needs review")]))+btn("Open inspections","navigate","Inspections"))}</div>
      <div class="split">${panel("Upcoming events",table(["Date","Event"],s.events.map(x=>[esc(x.date),esc(x.title)])),btn("Add event","eventAdd"))}${panel("Recent activity",table(["Time","Event"],s.activity.slice(0,5).map(x=>[esc(x.time),esc(x.message)])),btn("View log","navigate","Activity Log"))}</div>
      ${panel("Equipment overview",table(["Asset","Name","Category","Status"],s.gear.map(x=>[esc(x.id),esc(x.name),esc(x.category),status(x.status)])),btn("Manage equipment","navigate","Equipment"))}`;
    }else if(page==="Issue Equipment"){
      const available=s.gear.filter(x=>x.status==="Available"&&x.condition==="Serviceable");
      root.innerHTML=panel("Issue sample equipment",`<form id="issueForm" class="form-grid">${select("Fictional recipient","person",s.people.map(x=>[x.id,x.name]))}${input("Illustrative return date","due",shift(7),"date")}<fieldset class="full"><legend>Select available sample items</legend>${available.map(x=>`<label class="check"><input type="checkbox" name="items" value="${esc(x.id)}">${esc(x.id+" · "+x.name)}</label>`).join("")||"<p>No available items</p>"}</fieldset><button class="primary full" ${available.length&&s.people.length?"":"disabled"}>Create sample receipt</button></form>`)+panel("Open hand receipts",table(["Receipt","Recipient","Items","Issued","Due","Status","Actions"],receiptRows()),btn("View archive","navigate","Hand Receipts"));
      $("#issueForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),items=f.getAll("items");if(!items.length){alert("Select at least one sample item.");return}if(items.some(i=>!s.gear.some(g=>g.id===i&&g.status==="Available"&&g.condition==="Serviceable")))return;let r={id:id("TX"),person:f.get("person"),items,issued:today(),due:f.get("due"),status:"Open"};s.receipts.unshift(r);s.gear.forEach(g=>{if(items.includes(g.id))g.status="Issued"});log("Created sample receipt "+r.id);go("Hand Receipts")};
    }else if(page==="Aircrew"){
      root.innerHTML=panel("Aircrew directory",toolbar()+table(["Demo ID","Name","Sample group","Status","Locker","Setup","Actions"],s.people.filter(matches).map(x=>[esc(x.id),esc(x.name),esc(x.group),status(x.status),esc(x.locker),status(x.setup),btn("Edit","personEdit",x.id)+btn("Profile","profile",x.id)+btn("Checklist","setup",x.id)])),btn("Add fictional aircrew","personAdd","","primary"));
    }else if(page==="Locker Listing"){
      root.innerHTML=panel("Locker assignments",toolbar()+table(["Locker","Assigned profile","Sample size","Setup","Actions"],s.people.filter(matches).map(x=>[esc(x.locker),esc(x.name),esc(x.size),status(x.setup),btn("Edit assignment","personEdit",x.id)])),btn("Print listing","printLockers"));
    }else if(page==="AFE Members"){
      root.innerHTML=panel("Sample team roster",toolbar()+table(["Demo ID","Name","Role","Presence","Actions"],s.members.filter(matches).map(x=>[esc(x.id),esc(x.name),esc(x.role),status(x.status),btn("Edit","memberEdit",x.id)])),btn("Add fictional member","memberAdd","","primary")+btn("Print roster","printMembers"));
    }else if(page==="AFE Chat"){
      root.innerHTML=panel("Collaboration preview",`<p class="muted">Local simulated conversation. No messages are sent to another user or service.</p><div class="channels">${["General","Sample announcements","Sample tasks"].map(c=>btn(c,"channel",c,c===chatChannel?"primary":"secondary")).join("")}</div><div class="messages">${s.messages.filter(x=>(x.channel||"General")===chatChannel).map(x=>`<div class="message"><strong>${esc(x.author)}</strong><small>${esc(x.time)}</small><p>${esc(x.body)}</p></div>`).join("")||"<p>No sample messages yet.</p>"}</div><form id="chatForm" class="compose"><input name="message" placeholder="Type a fictional message only…" maxlength="160" required><button class="primary">Post locally</button></form>`);
      $("#chatForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);s.messages.push({author:"Demo reviewer",body:f.get("message"),time:new Date().toLocaleString(),channel:chatChannel});log("Added local demonstration message")};
    }else if(page==="Equipment"){
      root.innerHTML=panel("Equipment inventory",toolbar()+table(["Asset ID","Name","Category","Status","Condition","Sample due date","Actions"],gearRows()),btn("Add sample equipment","gearAdd","","primary")+btn("Export CSV","exportGear"));
    }else if(page==="Inspections"){
      root.innerHTML=panel("Inspection action center",toolbar()+table(["Asset","Condition","Illustrative due date","Action"],s.gear.filter(matches).map(x=>[esc(x.id+" · "+x.name),status(x.condition),esc(x.due),btn("Record inspection","inspect",x.id,"primary")])))+panel("Inspection history & review",table(["Record","Asset","Date","Result","Review","Action"],s.inspections.filter(matches).map(x=>[esc(x.id),esc(item(x.asset)),esc(x.date),status(x.result),status(x.review),btn("Review","review",x.id)])));
    }else if(page==="Hand Receipts"){
      root.innerHTML=panel("Receipt archive",toolbar()+table(["Receipt","Recipient","Items","Issued","Due","Status","Actions"],receiptRows()),btn("New issue","navigate","Issue Equipment","primary")+btn("Sort by recipient","sortReceipts"));
    }else if(page==="Training"){
      root.innerHTML=panel("Sample training tracker",toolbar()+table(["Profile","Training topic","Illustrative due","Status","Action"],s.training.filter(matches).map(x=>[esc(name(x.person)),esc(x.topic),esc(x.due),status(x.status),btn(x.status==="Complete"?"Reopen":"Complete","trainToggle",x.id)+btn("Edit","trainEdit",x.id)])),btn("Add sample training","trainAdd","","primary"));
    }else if(page==="Activity Log"){
      root.innerHTML=panel("Local activity history",`<p class="muted">Illustrative event history, not a tamper-resistant audit log.</p>`+toolbar()+table(["Time","Event"],activityRows()),btn("Export CSV","exportActivity"));
    }else if(page==="Search Results"){
      const q=search.toLowerCase(), collections=[["Aircrew",s.people],["Equipment",s.gear],["AFE Members",s.members],["Hand Receipts",s.receipts],["Training",s.training],["Inspections",s.inspections]];
      root.innerHTML=panel("Results for “"+search+"”",table(["Section","Record","Action"],collections.flatMap(([p,list])=>list.filter(x=>q&&JSON.stringify(x).toLowerCase().includes(q)).map(x=>[esc(p),esc(x.name||x.topic||x.id),btn("Open","navigate",p)]))));
    }else{
      root.innerHTML=panel("Workspace preferences",`<div class="form-grid"><label>Appearance<select id="theme"><option value="light" ${s.theme==="light"?"selected":""}>Light</option><option value="dark" ${s.theme==="dark"?"selected":""}>Dark</option></select></label><label>Role preview<select id="role">${["Administrator","Technician","Reviewer","Supervisor","Read Only"].map(x=>`<option ${x===s.role?"selected":""}>${x}</option>`).join("")}</select></label></div><p class="muted">Roles are visual previews only. There is no sign-in or access enforcement.</p>`)+panel("About this portfolio",`<p>AERIS is a fictional, standalone demonstration of equipment accountability and digital workflows. It does not connect to official systems or implement real-world inspection standards.</p><p>HTML, CSS and JavaScript · browser-local storage · no backend or authentication.</p>`)+panel("Demo data",`<p>Reset all sample records and preferences to their original fictional values.</p>${btn("Reset demo","reset","","danger")}`);
      $("#theme").onchange=e=>{s.theme=e.target.value;save();render()};$("#role").onchange=e=>{s.role=e.target.value;save();render()};
    }
    if($("#filter")){$("#filter").oninput=e=>{filter=e.target.value;let pos=e.target.selectionStart;render();$("#filter").focus();$("#filter").setSelectionRange(pos,pos)}}
  }
  function editPerson(x){let r=x||{id:id("DEMO-P"),name:"Demo Aircrew New",group:"Sample Group A",status:"Inbound",locker:"Unassigned",size:"M",setup:"Pending"};modal(x?"Edit fictional profile":"Add fictional profile",input("Fictional name","name",r.name)+input("Sample group","group",r.group)+select("Status","status",["Current","Inbound","Outbound","Inactive"],r.status)+input("Sample locker","locker",r.locker)+select("Illustrative size","size",["S","M","L","XL"],r.size)+select("Setup","setup",["Pending","Complete"],r.setup),f=>{Object.assign(r,Object.fromEntries(f));if(!x)s.people.push(r);log("Saved fictional profile "+r.id)})}
  function editGear(x){let r=x||{id:id("DEMO"),name:"Sample equipment",category:"Kit",status:"Available",condition:"Serviceable",due:shift(30),location:"L-07"};modal(x?"Edit sample equipment":"Add sample equipment",input("Sample name","name",r.name)+select("Generic category","category",["Kit","Protective","Training","Storage","Other"],r.category)+select("Condition","condition",["Serviceable","Needs review"],r.condition)+input("Illustrative due date","due",r.due,"date")+input("Sample location","location",r.location),f=>{Object.assign(r,Object.fromEntries(f));if(r.status!=="Issued")r.status=r.condition==="Serviceable"?"Available":"Review";if(!x)s.gear.push(r);log("Saved sample equipment "+r.id)})}
  function editMember(x){let r=x||{id:id("DEMO-M"),name:"Demo Team Member",role:"Technician",status:"Available"};modal("Sample team member",input("Fictional name","name",r.name)+select("Role preview","role",["Technician","Reviewer","Supervisor"],r.role)+select("Presence","status",["Available","Away","Offline"],r.status),f=>{Object.assign(r,Object.fromEntries(f));if(!x)s.members.push(r);log("Saved sample member "+r.id)})}
  function editTraining(x){if(!s.people.length)return;let r=x||{id:id("TR"),person:s.people[0].id,topic:"Sample course",due:shift(30),status:"Pending"};modal("Sample training record",select("Fictional profile","person",s.people.map(p=>[p.id,p.name]),r.person)+input("Illustrative topic","topic",r.topic)+input("Sample due date","due",r.due,"date")+select("Status","status",["Pending","Complete"],r.status),f=>{Object.assign(r,Object.fromEntries(f));if(!x)s.training.push(r);log("Saved sample training "+r.id)})}
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.page){go(b.dataset.page);return}
    const a=b.dataset.action,k=b.dataset.id; if(!a)return;
    let p=s.people.find(x=>x.id===k),g=s.gear.find(x=>x.id===k),r=s.receipts.find(x=>x.id===k),t=s.training.find(x=>x.id===k),i=s.inspections.find(x=>x.id===k);
    switch(a){
      case"navigate":go(k);break;
      case"personAdd":editPerson();break;case"personEdit":if(p)editPerson(p);break;
      case"profile":if(p)printRecord("Fictional profile",table(["Field","Value"],Object.entries(p).map(([k,v])=>[esc(k),esc(v)])));break;
      case"setup":if(p)modal("Illustrative setup checklist",select("Sample setup task","setup",["Pending","Complete"],p.setup)+select("Sample reviewer","reviewer",s.members.map(x=>[x.id,x.name])),f=>{p.setup=f.get("setup");log("Updated sample setup for "+p.id)});break;
      case"gearAdd":editGear();break;case"gearEdit":if(g)editGear(g);break;
      case"gearHistory":if(g)modal("Sample asset history",table(["Date","Event"],[...s.inspections.filter(x=>x.asset===g.id).map(x=>[esc(x.date),esc(x.result)]),...s.receipts.filter(x=>x.items.includes(g.id)).map(x=>[esc(x.issued),esc(x.id+" · "+x.status)])]),()=>true);break;
      case"memberAdd":editMember();break;case"memberEdit":editMember(s.members.find(x=>x.id===k));break;
      case"trainAdd":editTraining();break;case"trainEdit":if(t)editTraining(t);break;case"trainToggle":if(t){t.status=t.status==="Complete"?"Pending":"Complete";log("Updated sample training "+t.id)}break;
      case"inspect":if(g)modal("Record fictional inspection",`<p>Generic demo workflow only. Not an actual inspection procedure.</p>`+select("Illustrative result","result",["Pass","Needs review"])+input("Sample next review date","due",shift(30),"date")+input("Fictional note","notes","Sample review"),f=>{let result=f.get("result");s.inspections.unshift({id:id("INSP"),asset:g.id,date:today(),result,review:"Pending",notes:f.get("notes")});g.condition=result==="Pass"?"Serviceable":"Needs review";g.due=f.get("due");if(g.status!=="Issued")g.status=g.condition==="Serviceable"?"Available":"Review";log("Recorded fictional inspection "+g.id)});break;
      case"review":if(i)modal("Illustrative quality review",select("Review decision","review",["Pending","Accepted","Needs correction"],i.review)+input("Fictional note","notes",i.notes||"Sample review"),f=>{i.review=f.get("review");i.notes=f.get("notes");log("Updated sample review "+i.id)});break;
      case"return":if(r&&r.status==="Open"&&confirm("Return all sample items on this receipt?")){r.status="Closed";s.gear.forEach(x=>{if(r.items.includes(x.id))x.status=x.condition==="Serviceable"?"Available":"Review"});log("Closed sample receipt "+r.id)}break;
      case"printReceipt":if(r)printRecord("Sample receipt "+r.id,`<p>Recipient: ${esc(name(r.person))} · Status: ${esc(r.status)}</p><p>Issued ${esc(r.issued)} · Return date ${esc(r.due)}</p>`+table(["Asset","Sample item"],r.items.map(x=>[esc(x),esc(item(x))])));break;
      case"sortReceipts":s.receipts.sort((a,b)=>name(a.person).localeCompare(name(b.person)));save();render();break;
      case"printLockers":printRecord("Sample locker listing",table(["Locker","Profile","Size"],s.people.map(x=>[esc(x.locker),esc(x.name),esc(x.size)])));break;
      case"printMembers":printRecord("Sample team roster",table(["Name","Role"],s.members.map(x=>[esc(x.name),esc(x.role)])));break;
      case"exportGear":exportCSV("fictional-equipment.csv",[["ID","Name","Status","Condition","Due"],...s.gear.map(x=>[x.id,x.name,x.status,x.condition,x.due])]);break;
      case"exportActivity":exportCSV("fictional-activity.csv",[["Time","Event"],...s.activity.map(x=>[x.time,x.message])]);break;
      case"eventAdd":modal("Add fictional event",input("Sample event","title","Sample review")+input("Date","date",today(),"date"),f=>{s.events.push({id:id("EV"),title:f.get("title"),date:f.get("date")});log("Added sample event")});break;
      case"channel":chatChannel=k;render();break;
      case"notifications":modal("Sample notifications",table(["Type","Record"],[...s.gear.filter(x=>x.condition!=="Serviceable"||x.due<=today()).map(x=>["Equipment review",esc(x.name)]),...s.training.filter(x=>x.status==="Pending").map(x=>["Training",esc(x.topic)])]),()=>true);break;
      case"reset":if(confirm("Restore all fictional demonstration records?")){s=initial();save();go("Dashboard")}break;
    }
  });
  $("#searchForm").onsubmit=e=>{e.preventDefault();search=$("#globalSearch").value.trim();if(search)go("Search Results")};
  $("#closeEditor").onclick=()=>dialog.close();
  $("#menuToggle").onclick=()=>document.body.classList.toggle("nav-open");
  $("#nav").addEventListener("click",()=>document.body.classList.remove("nav-open"));
  render();
})();
