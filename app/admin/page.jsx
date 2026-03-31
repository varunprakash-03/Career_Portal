"use client";
import { useState, useEffect, useCallback, useRef } from "react";

/* ═══════════════════════════════════════════
   CONSTANTS & CONFIG
   ═══════════════════════════════════════════ */
const STATES=["Tamil Nadu","Karnataka","Kerala","Maharashtra","Delhi","Uttar Pradesh","Gujarat","Rajasthan","West Bengal","Telangana","Andhra Pradesh","Punjab","Haryana","Bihar","Madhya Pradesh","Odisha","Jharkhand","Chhattisgarh","Assam","Goa"];
const COLLEGE_TYPES=["Engineering","Arts & Science","Medical","Law","Management","Polytechnic","University","Deemed University","Autonomous"];
const STREAMS=["Engineering","Medical","Arts","Commerce","Law","Management","Science","Polytechnic"];
const DURATIONS=["1 Year","2 Years","3 Years","4 Years","5 Years"];
const RANKING_BODIES=["NIRF","NAAC","Times","India Today","Outlook","QS","THE"];
const DEF_AMENITIES=["Hostel","Library","Lab","Wi-Fi","Sports","Gym","Cafeteria","AC Classrooms","Auditorium","Transport","Medical Facility","Placement Cell"];
const PP=10;

/* ═══════════════════════════════════════════
   MOCK DATA
   ═══════════════════════════════════════════ */
const _colleges=[
  {name:"VIT University",location:"Vellore",state:"Tamil Nadu",types:["Engineering","Deemed University"],established:1984,status:"published",featured:true,streams:[{name:"Engineering",courses:["B.Tech CSE","B.Tech ECE","B.Tech Mech"],feeMin:180000,feeMax:220000,duration:"4 Years"},{name:"Management",courses:["BBA","MBA"],feeMin:120000,feeMax:350000,duration:"2 Years"}],approvals:["NAAC A++","UGC","AICTE"],amenities:["Hostel","Library","Lab","Wi-Fi","Sports","Gym"],description:"Premier institution for engineering education with world-class infrastructure.",avgPackage:"800000",highestPackage:"4400000",placementPct:"92",topRecruiters:["TCS","Infosys","Amazon","Microsoft"],rankings:[{body:"NIRF",rank:"11",year:"2025"}],coverImage:"https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=250&fit=crop",galleryImages:["https://images.unsplash.com/photo-1523050854058-8df90110c476?w=300&h=200&fit=crop","https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=300&h=200&fit=crop","https://images.unsplash.com/photo-1580537659466-0a9bfa916a54?w=300&h=200&fit=crop"],views:2847,contactPhone:"+91 416 2243091",contactEmail:"admissions@vit.ac.in",website:"https://vit.ac.in"},
  {name:"Anna University",location:"Chennai",state:"Tamil Nadu",types:["Engineering","University"],established:1978,status:"published",featured:true,streams:[{name:"Engineering",courses:["B.E CSE","B.E ECE","B.E Civil","B.E Mech"],feeMin:50000,feeMax:75000,duration:"4 Years"}],approvals:["NAAC A+","UGC","AICTE"],amenities:["Hostel","Library","Lab","Sports","Auditorium","Transport"],description:"Top state university providing quality technical education.",avgPackage:"600000",highestPackage:"3600000",placementPct:"85",topRecruiters:["TCS","Cognizant","HCL","Zoho"],rankings:[{body:"NIRF",rank:"18",year:"2025"}],coverImage:"https://images.unsplash.com/photo-1523050854058-8df90110c476?w=400&h=250&fit=crop",galleryImages:[],views:3214,contactEmail:"info@annauniv.edu"},
  {name:"PSG College of Technology",location:"Coimbatore",state:"Tamil Nadu",types:["Engineering","Autonomous"],established:1951,status:"published",featured:false,streams:[{name:"Engineering",courses:["B.E CSE","B.E ECE","B.E Mech","B.E EEE"],feeMin:75000,feeMax:120000,duration:"4 Years"}],approvals:["NAAC A+","AICTE","NBA"],amenities:["Hostel","Library","Lab","Wi-Fi","Placement Cell","Cafeteria"],description:"One of the most reputed engineering institutions in South India.",avgPackage:"700000",highestPackage:"4200000",placementPct:"90",topRecruiters:["Zoho","TCS","Caterpillar","Infosys"],rankings:[{body:"NIRF",rank:"41",year:"2025"}],coverImage:"https://images.unsplash.com/photo-1580537659466-0a9bfa916a54?w=400&h=250&fit=crop",galleryImages:[],views:1956},
  {name:"SRM University",location:"Chennai",state:"Tamil Nadu",types:["Engineering","Deemed University"],established:1985,status:"draft",featured:false,streams:[{name:"Engineering",courses:["B.Tech CSE","B.Tech AI","B.Tech Biotech"],feeMin:250000,feeMax:350000,duration:"4 Years"},{name:"Medical",courses:["MBBS","BDS"],feeMin:1500000,feeMax:2500000,duration:"5 Years"}],approvals:["NAAC A++","UGC"],amenities:["Hostel","Library","Gym","AC Classrooms","Medical Facility"],description:"World-class education with state-of-the-art facilities.",avgPackage:"750000",highestPackage:"4100000",placementPct:"88",topRecruiters:["Google","Amazon","Flipkart","TCS"],rankings:[{body:"NIRF",rank:"26",year:"2025"}],coverImage:"https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=400&h=250&fit=crop",galleryImages:[],views:1432},
];
const mockC=Array.from({length:16},(_,i)=>{const d=_colleges[i%4];return{...d,id:i+1,name:i<4?d.name:`${d.name} ${["Kattankulathur","Ramapuram","Amaravati","NCR","Sikkim","Modinagar"][i%6]} Campus`,views:Math.floor(Math.random()*3000+500)};});

const _names=["Rahul Kumar","Priya Sharma","Arun Selvam","Deepika R","Karthik M","Sneha V","Vikram S","Anitha P","Suresh B","Lakshmi N","Rajan K","Meena T","Dinesh G","Pooja L","Ganesh S","Harini D","Naveen R","Kavitha M","Mohan Das","Revathi S","Sanjay P","Divya K"];
const _cities=["Chennai","Coimbatore","Madurai","Trichy","Salem","Bangalore","Delhi","Hyderabad","Mumbai","Pune","Kolkata"];
const _courses=["B.Tech CSE","B.E ECE","B.Tech AI","MBA","B.E Mech","BBA","B.E Civil","MBBS"];
const mockA=Array.from({length:22},(_,i)=>({id:i+1,name:_names[i%_names.length],phone:`98${String(76543210+i).slice(0,8)}`,email:`${_names[i%_names.length].split(" ")[0].toLowerCase()}${i}@gmail.com`,city:_cities[i%_cities.length],college:_colleges[i%4].name,course:_courses[i%_courses.length],stream:i%6===3?"Management":"Engineering",percentage:Math.floor(Math.random()*25+70),exported:i>15,date:`2026-03-${String(Math.max(20,31-Math.floor(i/2))).padStart(2,"0")}`}));

/* ═══════════════════════════════════════════
   ICONS (minimal SVG)
   ═══════════════════════════════════════════ */
const Ic={
  grid:p=><svg {...p} width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  bldg:p=><svg {...p} width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24"><path d="M2 22h20M6 22V6l6-4 6 4v16M10 9h4M10 13h4M10 17h4"/></svg>,
  doc:p=><svg {...p} width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  plus:p=><svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  search:p=><svg {...p} width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  dl:p=><svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  edit:p=><svg {...p} width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  del:p=><svg {...p} width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
  back:p=><svg {...p} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>,
  eye:p=><svg {...p} width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  undo:p=><svg {...p} width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>,
  out:p=><svg {...p} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  menu:p=><svg {...p} width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="16" y2="12"/><line x1="4" y1="17" x2="12" y2="17"/></svg>,
  chevL:p=><svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>,
  chevR:p=><svg {...p} width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>,
  img:p=><svg {...p} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  loader:p=><svg {...p} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/></path></svg>,
};

/* ═══════════════════════════════════════════
   UTILITIES
   ═══════════════════════════════════════════ */
const fmt=n=>{if(!n)return"0";n=Number(n);if(n>=10000000)return(n/10000000).toFixed(1)+"Cr";if(n>=100000)return(n/100000).toFixed(1)+"L";if(n>=1000)return Math.round(n/1000)+"K";return n.toString();};

const downloadCSV=(filename,headers,rows)=>{
  const csvRows=[headers.join(","),...rows.map(r=>r.map(c=>typeof c==="string"&&(c.includes(",")||c.includes('"'))?`"${c.replace(/"/g,'""')}"`:c).join(","))];
  const blob=new Blob(["\ufeff"+csvRows.join("\r\n")],{type:"text/csv;charset=utf-8;"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
};

/* ═══════════════════════════════════════════
   SHARED COMPONENTS
   ═══════════════════════════════════════════ */
const C={
  bg:"#0b0d11",card:"#12141a",card2:"#181b22",border:"#1f2229",border2:"#282c36",
  text:"#e8eaef",text2:"#9ca0ad",text3:"#5c6070",
  accent:"#10b981",accentDark:"#065f46",accentLight:"#d1fae5",
  blue:"#3b82f6",purple:"#8b5cf6",amber:"#f59e0b",red:"#ef4444",cyan:"#06b6d4",pink:"#ec4899",
};

function Loader({text="Loading..."}){
  return(<div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"60px 0",gap:"12px"}}>
    <div style={{width:"32px",height:"32px",border:`3px solid ${C.border2}`,borderTopColor:C.accent,borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>
    <span style={{fontSize:"12px",color:C.text3,letterSpacing:".3px"}}>{text}</span>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>);
}

function Pagination({total,page,setPage}){
  const pages=Math.ceil(total/PP);if(pages<=1)return null;
  return(<div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"3px",marginTop:"14px"}}>
    <button onClick={()=>setPage(Math.max(1,page-1))} disabled={page===1} style={{padding:"5px 9px",borderRadius:"6px",border:`1px solid ${C.border}`,background:"transparent",color:page===1?C.text3:C.text2,cursor:page===1?"default":"pointer",display:"flex",alignItems:"center"}}><Ic.chevL/></button>
    {Array.from({length:pages},(_,i)=>i+1).map(p=>(
      <button key={p} onClick={()=>setPage(p)} style={{padding:"5px 10px",borderRadius:"6px",border:"none",fontSize:"11px",fontWeight:p===page?600:400,cursor:"pointer",background:p===page?C.accent+"22":"transparent",color:p===page?C.accent:C.text3,transition:"all .15s"}}>{p}</button>
    ))}
    <button onClick={()=>setPage(Math.min(pages,page+1))} disabled={page===pages} style={{padding:"5px 9px",borderRadius:"6px",border:`1px solid ${C.border}`,background:"transparent",color:page===pages?C.text3:C.text2,cursor:page===pages?"default":"pointer",display:"flex",alignItems:"center"}}><Ic.chevR/></button>
    <span style={{fontSize:"10px",color:C.text3,marginLeft:"6px"}}>{total} items</span>
  </div>);
}

function Tags({tags=[],onChange,placeholder="Type & Enter",suggestions=[]}){
  const[v,setV]=useState("");const[show,setShow]=useState(false);
  const fil=suggestions.filter(s=>s.toLowerCase().includes(v.toLowerCase())&&!tags.includes(s));
  const add=t=>{const x=t.trim();if(x&&!tags.includes(x))onChange([...tags,x]);setV("");setShow(false);};
  return(<div style={{position:"relative"}}><div style={{display:"flex",flexWrap:"wrap",gap:"4px",padding:"6px 9px",border:`1px solid ${C.border}`,borderRadius:"8px",background:C.bg,minHeight:"36px",alignItems:"center",transition:"border-color .15s"}}
    onFocus={e=>e.currentTarget.style.borderColor=C.accent+"66"} onBlur={e=>e.currentTarget.style.borderColor=C.border}>
    {tags.map((t,i)=>(<span key={i} style={{display:"inline-flex",alignItems:"center",gap:"3px",padding:"2px 8px",borderRadius:"5px",background:C.accentDark+"55",color:C.accent,fontSize:"11px",fontWeight:500,fontFamily:"'DM Sans',sans-serif"}}>{t}<span onClick={()=>onChange(tags.filter((_,j)=>j!==i))} style={{cursor:"pointer",opacity:.6,fontSize:"13px",lineHeight:1}}>&times;</span></span>))}
    <input value={v} onChange={e=>{setV(e.target.value);setShow(true);}} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();add(v);}}} onFocus={()=>setShow(true)} onBlur={()=>setTimeout(()=>setShow(false),150)}
      placeholder={tags.length===0?placeholder:""} style={{flex:1,minWidth:"60px",background:"transparent",border:"none",outline:"none",color:C.text,fontSize:"12px",fontFamily:"'DM Sans',sans-serif"}}/>
  </div>{show&&fil.length>0&&v&&(<div style={{position:"absolute",top:"calc(100% + 3px)",left:0,right:0,background:C.card2,border:`1px solid ${C.border2}`,borderRadius:"8px",zIndex:20,maxHeight:"120px",overflowY:"auto",boxShadow:"0 8px 24px #0006"}}>
    {fil.slice(0,5).map((s,i)=>(<div key={i} onMouseDown={()=>add(s)} style={{padding:"6px 10px",cursor:"pointer",fontSize:"12px",color:C.text2,fontFamily:"'DM Sans',sans-serif",transition:"background .1s"}} onMouseEnter={e=>e.target.style.background=C.border} onMouseLeave={e=>e.target.style.background="transparent"}>{s}</div>))}
  </div>)}</div>);
}

function Gallery({images=[],onChange}){
  return(<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:"7px"}}>
    {images.map((url,i)=>(<div key={i} style={{borderRadius:"8px",border:`1px solid ${C.border}`,overflow:"hidden",background:C.bg,position:"relative"}}>
      {url?<img src={url} alt="" style={{width:"100%",height:"80px",objectFit:"cover",display:"block"}} onError={e=>{e.target.src="";e.target.style.display="none";}}/>:
        <div style={{height:"80px",display:"flex",alignItems:"center",justifyContent:"center",color:C.text3}}><Ic.img/></div>}
      <input value={url} onChange={e=>{const a=[...images];a[i]=e.target.value;onChange(a);}} placeholder="Image URL" style={{width:"100%",padding:"4px 6px",border:"none",borderTop:`1px solid ${C.border}`,background:C.card,color:C.text,fontSize:"10px",boxSizing:"border-box",fontFamily:"'DM Sans',sans-serif"}}/>
      <button onClick={()=>onChange(images.filter((_,j)=>j!==i))} style={{position:"absolute",top:"3px",right:"3px",width:"18px",height:"18px",borderRadius:"50%",background:"#000b",border:"none",color:C.red,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px"}}>&times;</button>
    </div>))}
    <div onClick={()=>onChange([...images,""])} style={{height:"105px",borderRadius:"8px",border:`1px dashed ${C.border2}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"pointer",color:C.accent,gap:"3px",fontSize:"11px",fontFamily:"'DM Sans',sans-serif",transition:"border-color .15s"}}
      onMouseEnter={e=>e.currentTarget.style.borderColor=C.accent} onMouseLeave={e=>e.currentTarget.style.borderColor=C.border2}>
      <Ic.plus/> Add photo
    </div>
  </div>);
}

function StreamRow({s,i,onChange,onRemove}){
  const u=(f,val)=>onChange({...s,[f]:val});
  return(<div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:"9px",padding:"12px",marginBottom:"6px"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
      <span style={{fontSize:"10px",fontWeight:600,color:C.text3,textTransform:"uppercase",letterSpacing:".6px",fontFamily:"'DM Sans',sans-serif"}}>Stream {i+1}</span>
      <button onClick={onRemove} style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:"10px",display:"flex",alignItems:"center",gap:"2px",fontFamily:"'DM Sans',sans-serif"}}><Ic.del/> Remove</button>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px",marginBottom:"6px"}}>
      <div><label style={LS}>Stream name *</label><select value={s.name} onChange={e=>u("name",e.target.value)} style={IS}><option value="">Select</option>{STREAMS.map(x=><option key={x}>{x}</option>)}</select></div>
      <div><label style={LS}>Duration</label><select value={s.duration||""} onChange={e=>u("duration",e.target.value)} style={IS}><option value="">Select</option>{DURATIONS.map(x=><option key={x}>{x}</option>)}</select></div>
    </div>
    <div style={{marginBottom:"6px"}}><label style={LS}>Courses under this stream *</label><Tags tags={s.courses||[]} onChange={v=>u("courses",v)} placeholder="Type course, Enter"/></div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px"}}>
      <div><label style={LS}>Annual fee min *</label><input type="number" value={s.feeMin||""} onChange={e=>u("feeMin",Number(e.target.value))} placeholder="100000" style={IS}/></div>
      <div><label style={LS}>Annual fee max *</label><input type="number" value={s.feeMax||""} onChange={e=>u("feeMax",Number(e.target.value))} placeholder="250000" style={IS}/></div>
    </div>
  </div>);
}

const LS={fontSize:"10px",color:C.text3,display:"block",marginBottom:"3px",fontFamily:"'DM Sans',sans-serif",fontWeight:500};
const IS={width:"100%",padding:"8px 9px",borderRadius:"7px",border:`1px solid ${C.border}`,background:C.bg,color:C.text,fontSize:"12px",boxSizing:"border-box",fontFamily:"'DM Sans',sans-serif",transition:"border-color .15s",outline:"none"};
const SS={background:C.card,borderRadius:"10px",padding:"16px",border:`1px solid ${C.border}`,marginBottom:"10px"};
const SH=(t,req)=><h3 style={{fontSize:"12px",fontWeight:600,color:C.text,margin:"0 0 10px",fontFamily:"'DM Sans',sans-serif",display:"flex",alignItems:"center",gap:"6px"}}>{t}{req?<span style={{fontSize:"8px",color:C.red,fontWeight:700,letterSpacing:".4px"}}>REQUIRED</span>:<span style={{fontSize:"8px",color:C.text3,fontWeight:400}}>OPTIONAL</span>}</h3>;

/* ═══════════════════════════════════════════
   DASHBOARD
   ═══════════════════════════════════════════ */
function Dashboard({apps,colleges,loading}){
  if(loading) return <Loader text="Loading dashboard..."/>;
  const nw=apps.filter(a=>!a.exported).length;
  const td=apps.filter(a=>a.date==="2026-03-31").length;
  const pub=colleges.filter(c=>c.status==="published").length;
  const cc={};apps.forEach(a=>{cc[a.college]=(cc[a.college]||0)+1;});
  const sc={};apps.forEach(a=>{sc[a.stream]=(sc[a.stream]||0)+1;});
  const ci={};apps.forEach(a=>{ci[a.city]=(ci[a.city]||0)+1;});
  const dc={};
  const mx=Math.max(...Object.values(cc),1);
  const scol={Engineering:C.blue,Management:C.purple,Medical:C.red,Arts:C.amber,Commerce:C.accent,Science:C.cyan,Law:C.pink};
  const tot=Object.values(sc).reduce((a,b)=>a+b,0)||1;

  return(<div>
    <h1 style={{fontSize:"20px",fontWeight:700,color:C.text,margin:"0 0 2px",fontFamily:"'DM Sans',sans-serif"}}>Dashboard</h1>
    <p style={{fontSize:"12px",color:C.text3,margin:"0 0 18px",fontFamily:"'DM Sans',sans-serif"}}>Overview & analytics</p>
    <div className="stat-grid" style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:"8px",marginBottom:"14px"}}>
      {[{l:"Total apps",v:apps.length,c:C.blue},{l:"New leads",v:nw,c:C.accent},{l:"Today",v:td,c:C.purple},{l:"Colleges",v:colleges.length,c:C.cyan},{l:"Live",v:pub,c:C.amber}].map((x,i)=>(
        <div key={i} style={{background:x.c+"0d",borderRadius:"10px",padding:"14px",border:`1px solid ${x.c}15`,transition:"transform .15s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-1px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}>
          <p style={{fontSize:"9px",color:C.text3,margin:"0 0 4px",textTransform:"uppercase",letterSpacing:".6px",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>{x.l}</p>
          <p style={{fontSize:"24px",fontWeight:700,color:x.c,margin:0,fontFamily:"'JetBrains Mono','DM Mono',monospace"}}>{x.v}</p>
        </div>
      ))}
    </div>

    <div className="chart-grid" style={{display:"grid",gridTemplateColumns:"1.4fr 1fr 1fr",gap:"8px",marginBottom:"10px"}}>
      <div style={{background:C.card,borderRadius:"10px",padding:"16px",border:`1px solid ${C.border}`}}>
        <h3 style={{fontSize:"11px",fontWeight:600,color:C.text,margin:"0 0 10px",fontFamily:"'DM Sans',sans-serif"}}>Top colleges</h3>
        {Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,c],i)=>(
          <div key={i} style={{marginBottom:"7px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"3px"}}><span style={{fontSize:"10px",color:C.text2,fontFamily:"'DM Sans',sans-serif"}}>{n}</span><span style={{fontSize:"10px",fontWeight:600,color:C.text,fontFamily:"'DM Mono',monospace"}}>{c}</span></div>
            <div style={{height:"3px",borderRadius:"2px",background:C.border}}><div style={{height:"100%",borderRadius:"2px",background:`linear-gradient(90deg,${C.accentDark},${C.accent})`,width:`${(c/mx)*100}%`,transition:"width .5s"}}/></div>
          </div>))}
      </div>
      <div style={{background:C.card,borderRadius:"10px",padding:"16px",border:`1px solid ${C.border}`}}>
        <h3 style={{fontSize:"11px",fontWeight:600,color:C.text,margin:"0 0 10px",fontFamily:"'DM Sans',sans-serif"}}>By stream</h3>
        <div style={{display:"flex",justifyContent:"center",margin:"0 0 10px"}}>
          <div style={{width:"90px",height:"90px",borderRadius:"50%",position:"relative",
            background:`conic-gradient(${Object.entries(sc).map(([s,c],i,a)=>{const st=a.slice(0,i).reduce((x,b)=>x+b[1],0)/tot*360;return`${scol[s]||"#666"} ${st}deg ${st+c/tot*360}deg`;}).join(",")})`}}>
            <div style={{position:"absolute",inset:"22px",borderRadius:"50%",background:C.card,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:"13px",fontWeight:700,color:C.text,fontFamily:"'DM Mono',monospace"}}>{tot}</span></div>
          </div>
        </div>
        {Object.entries(sc).map(([s,c],i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:"5px",marginBottom:"3px"}}><div style={{width:"7px",height:"7px",borderRadius:"2px",background:scol[s]||"#666"}}/><span style={{fontSize:"10px",color:C.text2,flex:1,fontFamily:"'DM Sans',sans-serif"}}>{s}</span><span style={{fontSize:"10px",fontWeight:600,color:C.text,fontFamily:"'DM Mono',monospace"}}>{c}</span></div>))}
      </div>
      <div style={{background:C.card,borderRadius:"10px",padding:"16px",border:`1px solid ${C.border}`}}>
        <h3 style={{fontSize:"11px",fontWeight:600,color:C.text,margin:"0 0 10px",fontFamily:"'DM Sans',sans-serif"}}>By city</h3>
        {Object.entries(ci).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([c,n],i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"5px 0",borderBottom:i<5?`1px solid ${C.border}`:"none"}}>
          <span style={{fontSize:"10px",color:C.text2,fontFamily:"'DM Sans',sans-serif"}}>{c}</span><span style={{fontSize:"10px",fontWeight:600,color:C.text,fontFamily:"'DM Mono',monospace"}}>{n}</span>
        </div>))}
      </div>
    </div>
    <div style={{background:C.card,borderRadius:"10px",padding:"16px",border:`1px solid ${C.border}`}}>
      <h3 style={{fontSize:"11px",fontWeight:600,color:C.text,margin:"0 0 8px",fontFamily:"'DM Sans',sans-serif"}}>Recent applications</h3>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:"11px",fontFamily:"'DM Sans',sans-serif"}}>
        <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{["Student","College","Course","City","Date","Status"].map(h=><th key={h} style={{textAlign:"left",padding:"6px 8px",color:C.text3,fontWeight:500,fontSize:"9px",textTransform:"uppercase",letterSpacing:".4px"}}>{h}</th>)}</tr></thead>
        <tbody>{apps.slice(0,5).map((a,i)=><tr key={i} style={{borderBottom:`1px solid ${C.border}08`}}>
          <td style={{padding:"7px 8px",color:C.text,fontWeight:500}}>{a.name}</td><td style={{padding:"7px 8px",color:C.text2}}>{a.college}</td>
          <td style={{padding:"7px 8px",color:C.text2}}>{a.course}</td><td style={{padding:"7px 8px",color:C.text2}}>{a.city}</td><td style={{padding:"7px 8px",color:C.text3,fontFamily:"'DM Mono',monospace",fontSize:"10px"}}>{a.date}</td>
          <td style={{padding:"7px 8px"}}><span style={{padding:"2px 7px",borderRadius:"4px",fontSize:"9px",fontWeight:600,background:a.exported?C.border:C.accentDark+"55",color:a.exported?C.text3:C.accent}}>{a.exported?"Exported":"New"}</span></td>
        </tr>)}</tbody>
      </table>
    </div>
  </div>);
}

/* ═══════════════════════════════════════════
   COLLEGES
   ═══════════════════════════════════════════ */
function CollegeList({colleges,onEdit,onAdd,onDelete,loading}){
  const[search,setSearch]=useState("");const[filt,setFilt]=useState("all");const[pg,setPg]=useState(1);
  const list=colleges.filter(c=>(c.name.toLowerCase().includes(search.toLowerCase())||c.location.toLowerCase().includes(search.toLowerCase()))&&(filt==="all"||c.status===filt));
  const paged=list.slice((pg-1)*PP,pg*PP);
  useEffect(()=>setPg(1),[search,filt]);

  const exportColleges=()=>{
    const h=["S.No","Name","Location","State","Type","Established","Streams","Fee Range","Approvals","Status","Views"];
    const rows=colleges.map((c,i)=>{
      const fees=c.streams||[];const minF=fees.length?Math.min(...fees.map(s=>s.feeMin||0)):0;const maxF=fees.length?Math.max(...fees.map(s=>s.feeMax||0)):0;
      return[i+1,c.name,c.location,c.state,(c.types||[]).join("; "),c.established||"",fees.map(s=>`${s.name}: ${(s.courses||[]).join(", ")}`).join(" | "),`${fmt(minF)}-${fmt(maxF)}`,(c.approvals||[]).join("; "),c.status,c.views];
    });
    downloadCSV(`colleges_${new Date().toISOString().slice(0,10)}.csv`,h,rows);
  };

  if(loading) return <Loader text="Loading colleges..."/>;

  return(<div>
    <div className="header-row" style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
      <div><h1 style={{fontSize:"20px",fontWeight:700,color:C.text,margin:0,fontFamily:"'DM Sans',sans-serif"}}>Colleges</h1><p style={{fontSize:"12px",color:C.text3,marginTop:"2px",fontFamily:"'DM Sans',sans-serif"}}>{colleges.length} total</p></div>
      <div className="top-actions" style={{display:"flex",gap:"5px"}}>
        <button onClick={exportColleges} style={{display:"flex",alignItems:"center",gap:"4px",padding:"8px 14px",borderRadius:"8px",border:`1px solid ${C.border}`,background:"transparent",color:C.text2,fontSize:"11px",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:500}}><Ic.dl/> Export colleges</button>
        <button onClick={onAdd} style={{display:"flex",alignItems:"center",gap:"4px",padding:"8px 16px",borderRadius:"8px",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,border:"none",color:"#fff",fontWeight:600,fontSize:"11px",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}><Ic.plus/> Add college</button>
      </div>
    </div>
    <div className="filter-row" style={{display:"flex",gap:"6px",marginBottom:"12px"}}>
      <div style={{flex:1,position:"relative"}}><span style={{position:"absolute",left:"9px",top:"50%",transform:"translateY(-50%)",color:C.text3}}><Ic.search/></span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search colleges..." style={{...IS,paddingLeft:"30px"}}/></div>
      {["all","published","draft"].map(s=><button key={s} onClick={()=>setFilt(s)} style={{padding:"7px 14px",borderRadius:"7px",border:`1px solid ${filt===s?C.accent+"44":C.border}`,fontSize:"11px",cursor:"pointer",fontWeight:500,textTransform:"capitalize",background:filt===s?C.accent+"0d":"transparent",color:filt===s?C.accent:C.text3,fontFamily:"'DM Sans',sans-serif",transition:"all .15s"}}>{s}</button>)}
    </div>
    {paged.length===0?<div style={{textAlign:"center",padding:"40px",color:C.text3,fontSize:"13px",fontFamily:"'DM Sans',sans-serif"}}>No colleges found</div>:
    <div className="college-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
      {paged.map(c=>{
        const fees=c.streams||[];const minF=fees.length?Math.min(...fees.map(s=>s.feeMin||0)):0;const maxF=fees.length?Math.max(...fees.map(s=>s.feeMax||0)):0;
        return(<div key={c.id} style={{background:C.card,borderRadius:"10px",border:`1px solid ${C.border}`,overflow:"hidden",transition:"border-color .2s,transform .15s"}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor=C.accent+"44";e.currentTarget.style.transform="translateY(-1px)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.transform="none";}}>
          <div style={{height:"105px",background:`linear-gradient(180deg,transparent 20%,${C.card}),url(${c.coverImage}) center/cover`,position:"relative"}}>
            <div style={{position:"absolute",top:"6px",right:"6px",display:"flex",gap:"3px"}}>
              <span title={c.status==="published"?"Visible to students":"Hidden, still editing"} style={{padding:"2px 7px",borderRadius:"4px",fontSize:"9px",fontWeight:600,backdropFilter:"blur(4px)",background:c.status==="published"?C.accent+"22":C.amber+"22",color:c.status==="published"?C.accent:C.amber,fontFamily:"'DM Sans',sans-serif"}}>{c.status==="published"?"Live":"Draft"}</span>
              {c.featured&&<span title="Shown on homepage spotlight" style={{padding:"2px 7px",borderRadius:"4px",fontSize:"9px",fontWeight:600,background:C.purple+"22",color:C.purple,backdropFilter:"blur(4px)",fontFamily:"'DM Sans',sans-serif"}}>Spotlight</span>}
            </div>
          </div>
          <div style={{padding:"11px"}}>
            <h3 style={{fontSize:"13px",fontWeight:600,color:C.text,margin:"0 0 2px",fontFamily:"'DM Sans',sans-serif"}}>{c.name}</h3>
            <p style={{fontSize:"10px",color:C.text3,margin:"0 0 6px",fontFamily:"'DM Sans',sans-serif"}}>{c.location}, {c.state} {c.established?`· ${c.established}`:""}</p>
            <div style={{display:"flex",gap:"3px",flexWrap:"wrap",marginBottom:"8px"}}>{(c.types||[]).slice(0,3).map((t,i)=><span key={i} style={{padding:"1px 6px",borderRadius:"4px",fontSize:"9px",background:C.border,color:C.text3,fontFamily:"'DM Sans',sans-serif"}}>{t}</span>)}</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:"10px",color:C.text3,borderTop:`1px solid ${C.border}`,paddingTop:"7px",fontFamily:"'DM Sans',sans-serif"}}>
              <div style={{display:"flex",gap:"8px"}}><span style={{display:"flex",alignItems:"center",gap:"2px"}}><Ic.eye/>{c.views}</span><span>{fees.length} streams</span>{minF>0&&<span style={{color:C.accent,fontWeight:500}}>{fmt(minF)}–{fmt(maxF)}</span>}</div>
              <div style={{display:"flex",gap:"3px"}}>
                <button onClick={()=>onEdit(c)} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:"5px",padding:"4px 6px",color:C.text2,cursor:"pointer",display:"flex",alignItems:"center"}}><Ic.edit/></button>
                <button onClick={()=>onDelete(c.id)} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:"5px",padding:"4px 6px",color:C.red,cursor:"pointer",display:"flex",alignItems:"center"}}><Ic.del/></button>
              </div>
            </div>
          </div>
        </div>);
      })}
    </div>}
    <Pagination total={list.length} page={pg} setPage={setPg}/>
  </div>);
}

/* ═══════════════════════════════════════════
   COLLEGE FORM
   ═══════════════════════════════════════════ */
function CollegeForm({college,onSave,onBack}){
  const isE=!!college;const[saving,setSaving]=useState(false);
  const[f,setF]=useState(college||{name:"",location:"",state:"",types:[],established:"",status:"draft",featured:false,streams:[{name:"",courses:[],feeMin:"",feeMax:"",duration:""}],approvals:[],amenities:[],description:"",coverImage:"",galleryImages:[],rankings:[],avgPackage:"",highestPackage:"",placementPct:"",topRecruiters:[],admissionInfo:"",documentsRequired:[],cutoffs:[],contactPhone:"",contactEmail:"",website:""});
  const u=(k,v)=>setF(p=>({...p,[k]:v}));
  const uS=(i,s)=>{const a=[...f.streams];a[i]=s;u("streams",a);};
  const rS=i=>{const a=f.streams.filter((_,j)=>j!==i);u("streams",a.length?a:[{name:"",courses:[],feeMin:"",feeMax:"",duration:""}]);};
  const[err,setErr]=useState("");

  const validate=()=>{
    if(!f.name.trim())return"College name is required";
    if(!f.location.trim())return"City is required";
    if(!f.state)return"State is required";
    if(!f.types.length)return"Select at least one college type";
    if(!f.streams[0]?.name)return"Add at least one stream";
    if(!f.streams[0]?.courses?.length)return"Add at least one course in stream 1";
    if(!f.streams[0]?.feeMin||!f.streams[0]?.feeMax)return"Fee range is required for stream 1";
    if(!f.coverImage.trim())return"Cover image URL is required";
    if(!f.description.trim())return"Description is required";
    return null;
  };

  const handleSave=()=>{
    const e=validate();if(e){setErr(e);return;}
    setErr("");setSaving(true);
    setTimeout(()=>{setSaving(false);onSave(f);},800);
  };

  return(<div>
    <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"14px"}}>
      <button onClick={onBack} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:"7px",padding:"5px",color:C.text2,cursor:"pointer",display:"flex"}}><Ic.back/></button>
      <div><h1 style={{fontSize:"20px",fontWeight:700,color:C.text,margin:0,fontFamily:"'DM Sans',sans-serif"}}>{isE?"Edit college":"Add new college"}</h1><p style={{fontSize:"11px",color:C.text3,marginTop:"1px",fontFamily:"'DM Sans',sans-serif"}}>* = mandatory</p></div>
    </div>
    {err&&<div style={{background:C.red+"15",border:`1px solid ${C.red}33`,borderRadius:"8px",padding:"9px 12px",marginBottom:"10px",fontSize:"12px",color:C.red,fontFamily:"'DM Sans',sans-serif"}}>{err}</div>}
    <div style={{maxHeight:"68vh",overflowY:"auto",paddingRight:"4px"}}>
      <div style={SS}>{SH("Basic information",true)}
        <div className="form-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"7px"}}>
          <div style={{gridColumn:"span 2"}}><label style={LS}>College name *</label><input value={f.name} onChange={e=>u("name",e.target.value)} placeholder="e.g. VIT University" style={IS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/></div>
          <div><label style={LS}>City *</label><input value={f.location} onChange={e=>u("location",e.target.value)} placeholder="Vellore" style={IS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/></div>
          <div><label style={LS}>State *</label><select value={f.state} onChange={e=>u("state",e.target.value)} style={IS}><option value="">Select</option>{STATES.map(s=><option key={s}>{s}</option>)}</select></div>
          <div><label style={LS}>Established</label><input type="number" value={f.established} onChange={e=>u("established",e.target.value)} placeholder="1984" style={IS}/></div>
          <div><label style={LS}>College type *</label><Tags tags={f.types} onChange={v=>u("types",v)} suggestions={COLLEGE_TYPES}/></div>
          <div style={{display:"flex",gap:"14px",alignItems:"center",paddingTop:"14px"}}>
            <label title="Visible to students on the public website" style={{display:"flex",alignItems:"center",gap:"5px",cursor:"pointer",fontSize:"11px",color:C.text2,fontFamily:"'DM Sans',sans-serif"}}><input type="checkbox" checked={f.status==="published"} onChange={e=>u("status",e.target.checked?"published":"draft")} style={{accentColor:C.accent}}/> Live</label>
            <label title="Show in homepage spotlight section" style={{display:"flex",alignItems:"center",gap:"5px",cursor:"pointer",fontSize:"11px",color:C.text2,fontFamily:"'DM Sans',sans-serif"}}><input type="checkbox" checked={f.featured} onChange={e=>u("featured",e.target.checked)} style={{accentColor:C.purple}}/> Spotlight</label>
          </div>
        </div>
      </div>
      <div style={SS}>{SH("Streams & courses",true)}<p style={{fontSize:"10px",color:C.text3,margin:"-6px 0 8px",fontFamily:"'DM Sans',sans-serif"}}>Fee per stream, not per course</p>
        {f.streams.map((s,i)=><StreamRow key={i} s={s} i={i} onChange={v=>uS(i,v)} onRemove={()=>rS(i)}/>)}
        <button onClick={()=>u("streams",[...f.streams,{name:"",courses:[],feeMin:"",feeMax:"",duration:""}])} style={{display:"flex",alignItems:"center",gap:"4px",padding:"7px",borderRadius:"7px",border:`1px dashed ${C.border2}`,background:"transparent",color:C.accent,cursor:"pointer",fontSize:"11px",width:"100%",justifyContent:"center",fontFamily:"'DM Sans',sans-serif",transition:"border-color .15s"}} onMouseEnter={e=>e.target.style.borderColor=C.accent} onMouseLeave={e=>e.target.style.borderColor=C.border2}><Ic.plus/> Add stream</button>
      </div>
      <div style={SS}>{SH("Photos",true)}
        <div style={{marginBottom:"8px"}}><label style={LS}>Cover image URL * (college card)</label><input value={f.coverImage} onChange={e=>u("coverImage",e.target.value)} placeholder="Cloudinary URL" style={IS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/>
          {f.coverImage&&<img src={f.coverImage} alt="" style={{marginTop:"5px",height:"65px",borderRadius:"6px",objectFit:"cover"}} onError={e=>e.target.style.display="none"}/>}</div>
        <label style={LS}>Gallery photos (detail page)</label>
        <Gallery images={f.galleryImages||[]} onChange={v=>u("galleryImages",v)}/>
      </div>
      <div style={SS}>{SH("Approvals & rankings")}
        <div style={{marginBottom:"7px"}}><label style={LS}>Approvals</label><Tags tags={f.approvals||[]} onChange={v=>u("approvals",v)} suggestions={["AICTE","UGC","NAAC A++","NAAC A+","NAAC A","NBA","Autonomous"]}/></div>
        <label style={LS}>Rankings</label>
        {(f.rankings||[]).map((r,i)=>(<div key={i} style={{display:"flex",gap:"4px",marginBottom:"4px"}}><select value={r.body||""} onChange={e=>{const a=[...(f.rankings||[])];a[i]={...r,body:e.target.value};u("rankings",a);}} style={{...IS,flex:1}}><option value="">Body</option>{RANKING_BODIES.map(x=><option key={x}>{x}</option>)}</select><input value={r.rank||""} onChange={e=>{const a=[...(f.rankings||[])];a[i]={...r,rank:e.target.value};u("rankings",a);}} placeholder="Rank" style={{...IS,width:"65px"}}/><input type="number" value={r.year||""} onChange={e=>{const a=[...(f.rankings||[])];a[i]={...r,year:e.target.value};u("rankings",a);}} placeholder="Year" style={{...IS,width:"65px"}}/><button onClick={()=>u("rankings",(f.rankings||[]).filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:C.red,cursor:"pointer",padding:"4px"}}><Ic.del/></button></div>))}
        <button onClick={()=>u("rankings",[...(f.rankings||[]),{body:"",rank:"",year:""}])} style={{fontSize:"10px",background:"none",border:"none",color:C.accent,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",padding:"2px 0"}}>+ Add ranking</button>
      </div>
      <div style={SS}>{SH("Amenities")}<Tags tags={f.amenities||[]} onChange={v=>u("amenities",v)} suggestions={DEF_AMENITIES}/></div>
      <div style={SS}>{SH("Placements")}<p style={{fontSize:"10px",color:C.text3,margin:"-6px 0 8px",fontFamily:"'DM Sans',sans-serif",fontStyle:"italic"}}>Skip if unavailable</p>
        <div className="form-3col" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"6px",marginBottom:"6px"}}><div><label style={LS}>Avg package</label><input type="number" value={f.avgPackage} onChange={e=>u("avgPackage",e.target.value)} placeholder="800000" style={IS}/></div><div><label style={LS}>Highest</label><input type="number" value={f.highestPackage} onChange={e=>u("highestPackage",e.target.value)} placeholder="4400000" style={IS}/></div><div><label style={LS}>Placement %</label><input type="number" value={f.placementPct} onChange={e=>u("placementPct",e.target.value)} placeholder="92" style={IS}/></div></div>
        <div><label style={LS}>Top recruiters</label><Tags tags={f.topRecruiters||[]} onChange={v=>u("topRecruiters",v)} placeholder="TCS, Infosys"/></div>
      </div>
      <div style={SS}>{SH("Admissions")}<p style={{fontSize:"10px",color:C.text3,margin:"-6px 0 8px",fontFamily:"'DM Sans',sans-serif",fontStyle:"italic"}}>Skip if unavailable</p>
        <div style={{marginBottom:"6px"}}><label style={LS}>Admission process</label><textarea value={f.admissionInfo||""} onChange={e=>u("admissionInfo",e.target.value)} placeholder="Describe..." rows={2} style={{...IS,resize:"vertical",fontFamily:"'DM Sans',sans-serif"}}/></div>
        <div><label style={LS}>Documents required</label><Tags tags={f.documentsRequired||[]} onChange={v=>u("documentsRequired",v)} placeholder="10th Marksheet, Aadhar"/></div>
      </div>
      <div style={SS}>{SH("Cutoffs")}<p style={{fontSize:"10px",color:C.text3,margin:"-6px 0 8px",fontFamily:"'DM Sans',sans-serif",fontStyle:"italic"}}>Skip if unavailable</p>
        {(f.cutoffs||[]).map((c,i)=>(<div key={i} style={{display:"flex",gap:"4px",marginBottom:"4px"}}><input value={c.exam||""} onChange={e=>{const a=[...(f.cutoffs||[])];a[i]={...c,exam:e.target.value};u("cutoffs",a);}} placeholder="Exam" style={{...IS,flex:1}}/><input value={c.category||""} onChange={e=>{const a=[...(f.cutoffs||[])];a[i]={...c,category:e.target.value};u("cutoffs",a);}} placeholder="Category" style={{...IS,flex:1}}/><input value={c.value||""} onChange={e=>{const a=[...(f.cutoffs||[])];a[i]={...c,value:e.target.value};u("cutoffs",a);}} placeholder="Cutoff" style={{...IS,width:"75px"}}/><button onClick={()=>u("cutoffs",(f.cutoffs||[]).filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:C.red,cursor:"pointer"}}><Ic.del/></button></div>))}
        <button onClick={()=>u("cutoffs",[...(f.cutoffs||[]),{exam:"",category:"",value:""}])} style={{fontSize:"10px",background:"none",border:"none",color:C.accent,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>+ Add cutoff</button>
      </div>
      <div style={SS}>{SH("Description",true)}<textarea value={f.description} onChange={e=>u("description",e.target.value)} placeholder="About the college (2-3 paragraphs)..." rows={3} style={{...IS,resize:"vertical",fontFamily:"'DM Sans',sans-serif"}} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/></div>
      <div style={SS}>{SH("Contact")}<div className="form-3col" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"6px"}}><div><label style={LS}>Phone</label><input value={f.contactPhone||""} onChange={e=>u("contactPhone",e.target.value)} placeholder="+91..." style={IS}/></div><div><label style={LS}>Email</label><input value={f.contactEmail||""} onChange={e=>u("contactEmail",e.target.value)} placeholder="info@..." style={IS}/></div><div><label style={LS}>Website</label><input value={f.website||""} onChange={e=>u("website",e.target.value)} placeholder="https://..." style={IS}/></div></div></div>
      <div style={{display:"flex",gap:"6px",justifyContent:"flex-end",padding:"6px 0 14px"}}>
        <button onClick={onBack} style={{padding:"9px 20px",borderRadius:"8px",border:`1px solid ${C.border}`,background:"transparent",color:C.text2,cursor:"pointer",fontSize:"12px",fontFamily:"'DM Sans',sans-serif"}}>Cancel</button>
        <button onClick={handleSave} disabled={saving} style={{padding:"9px 22px",borderRadius:"8px",border:"none",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,color:"#fff",cursor:saving?"wait":"pointer",fontSize:"12px",fontWeight:600,fontFamily:"'DM Sans',sans-serif",opacity:saving?.7:1,display:"flex",alignItems:"center",gap:"5px"}}>
          {saving&&<div style={{width:"12px",height:"12px",border:"2px solid #fff4",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .6s linear infinite"}}/>}
          {saving?"Saving...":(isE?"Update":"Save college")}
        </button>
      </div>
    </div>
  </div>);
}

/* ═══════════════════════════════════════════
   APPLICATIONS
   ═══════════════════════════════════════════ */
function Applications({apps,setApps,loading}){
  const[tab,setTab]=useState("new");const[search,setSearch]=useState("");const[pg,setPg]=useState(1);const[exporting,setExporting]=useState(false);
  const nw=apps.filter(a=>!a.exported);const ex=apps.filter(a=>a.exported);
  const list=(tab==="new"?nw:ex).filter(a=>a.name.toLowerCase().includes(search.toLowerCase())||a.college.toLowerCase().includes(search.toLowerCase()));
  const paged=list.slice((pg-1)*PP,pg*PP);
  useEffect(()=>setPg(1),[search,tab]);

  const exportCSV=(onlyNew)=>{
    const d=onlyNew?apps.filter(a=>!a.exported):apps;
    if(!d.length){alert("No applications to export");return;}
    setExporting(true);
    setTimeout(()=>{
      const h=["S.No","Name","Phone","Email","City","College","Course","Stream","12th %","Date"];
      const rows=d.map((a,i)=>[i+1,a.name,a.phone,a.email,a.city,a.college,a.course,a.stream,a.percentage,a.date]);
      downloadCSV(`applications_${onlyNew?"new":"all"}_${new Date().toISOString().slice(0,10)}.csv`,h,rows);
      if(onlyNew)setApps(p=>p.map(a=>a.exported?a:{...a,exported:true}));
      setExporting(false);
    },600);
  };

  if(loading) return <Loader text="Loading applications..."/>;

  return(<div>
    <div className="header-row" style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
      <div><h1 style={{fontSize:"20px",fontWeight:700,color:C.text,margin:0,fontFamily:"'DM Sans',sans-serif"}}>Applications</h1><p style={{fontSize:"12px",color:C.text3,marginTop:"2px",fontFamily:"'DM Sans',sans-serif"}}>{apps.length} total · {nw.length} new leads</p></div>
      <div className="top-actions" style={{display:"flex",gap:"5px"}}>
        <button onClick={()=>exportCSV(true)} disabled={exporting} style={{display:"flex",alignItems:"center",gap:"4px",padding:"8px 14px",borderRadius:"8px",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,border:"none",color:"#fff",fontWeight:600,fontSize:"11px",cursor:exporting?"wait":"pointer",fontFamily:"'DM Sans',sans-serif",opacity:exporting?.7:1}}>
          {exporting?<div style={{width:"11px",height:"11px",border:"2px solid #fff4",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .6s linear infinite"}}/>:<Ic.dl/>} Export new ({nw.length})
        </button>
        <button onClick={()=>exportCSV(false)} disabled={exporting} style={{display:"flex",alignItems:"center",gap:"4px",padding:"8px 14px",borderRadius:"8px",border:`1px solid ${C.border}`,background:"transparent",color:C.text2,fontSize:"11px",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}><Ic.dl/> Export all</button>
      </div>
    </div>
    <div style={{display:"flex",gap:"2px",marginBottom:"10px",background:C.bg,borderRadius:"8px",padding:"2px"}}>
      <button onClick={()=>setTab("new")} style={{flex:1,padding:"8px",borderRadius:"6px",border:"none",fontSize:"11px",fontWeight:500,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:"4px",background:tab==="new"?C.accent+"18":"transparent",color:tab==="new"?C.accent:C.text3,fontFamily:"'DM Sans',sans-serif",transition:"all .15s"}}>New {nw.length>0&&<span style={{background:C.accent,color:"#000",borderRadius:"6px",padding:"1px 6px",fontSize:"9px",fontWeight:700}}>{nw.length}</span>}</button>
      <button onClick={()=>setTab("exported")} style={{flex:1,padding:"8px",borderRadius:"6px",border:"none",fontSize:"11px",fontWeight:500,cursor:"pointer",background:tab==="exported"?C.border:"transparent",color:tab==="exported"?C.text:C.text3,fontFamily:"'DM Sans',sans-serif",transition:"all .15s"}}>Exported ({ex.length})</button>
    </div>
    <div style={{position:"relative",marginBottom:"10px"}}><span style={{position:"absolute",left:"9px",top:"50%",transform:"translateY(-50%)",color:C.text3}}><Ic.search/></span>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or college..." style={{...IS,paddingLeft:"30px"}}/></div>
    <div style={{background:C.card,borderRadius:"10px",border:`1px solid ${C.border}`,overflow:"hidden"}}>
      <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:"11px",fontFamily:"'DM Sans',sans-serif"}}>
        <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{["Student","Phone","Email","College","Course","12th %","City","Date",""].map(h=><th key={h} style={{textAlign:"left",padding:"9px 7px",color:C.text3,fontWeight:500,fontSize:"9px",textTransform:"uppercase",letterSpacing:".4px",whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
        <tbody>{paged.length===0?<tr><td colSpan={9} style={{padding:"30px",textAlign:"center",color:C.text3}}>No applications</td></tr>:
          paged.map(a=><tr key={a.id} style={{borderBottom:`1px solid ${C.border}08`,transition:"background .1s"}} onMouseEnter={e=>e.currentTarget.style.background=C.card2} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <td style={{padding:"8px 7px",color:C.text,fontWeight:500,whiteSpace:"nowrap"}}>{a.name}</td>
            <td style={{padding:"8px 7px",color:C.text2,fontFamily:"'DM Mono',monospace",fontSize:"10px"}}>{a.phone}</td>
            <td style={{padding:"8px 7px",color:C.text2,fontSize:"10px"}}>{a.email}</td>
            <td style={{padding:"8px 7px",color:C.text2,whiteSpace:"nowrap"}}>{a.college}</td>
            <td style={{padding:"8px 7px",color:C.text2}}>{a.course}</td>
            <td style={{padding:"8px 7px",color:C.accent,fontWeight:600,fontFamily:"'DM Mono',monospace"}}>{a.percentage}%</td>
            <td style={{padding:"8px 7px",color:C.text2}}>{a.city}</td>
            <td style={{padding:"8px 7px",color:C.text3,fontFamily:"'DM Mono',monospace",fontSize:"10px",whiteSpace:"nowrap"}}>{a.date}</td>
            <td style={{padding:"8px 7px"}}><div style={{display:"flex",gap:"2px"}}>
              {a.exported&&<button onClick={()=>setApps(p=>p.map(x=>x.id===a.id?{...x,exported:false}:x))} title="Mark as new" style={{background:"none",border:`1px solid ${C.border}`,borderRadius:"4px",padding:"3px 5px",color:C.amber,cursor:"pointer",display:"flex",alignItems:"center",gap:"2px",fontSize:"9px",fontFamily:"'DM Sans',sans-serif"}}><Ic.undo/></button>}
              <button onClick={()=>{if(confirm("Delete this application?"))setApps(p=>p.filter(x=>x.id!==a.id));}} title="Delete" style={{background:"none",border:`1px solid ${C.border}`,borderRadius:"4px",padding:"3px 5px",color:C.red,cursor:"pointer",display:"flex",alignItems:"center"}}><Ic.del/></button>
            </div></td>
          </tr>)}
        </tbody>
      </table></div>
    </div>
    <Pagination total={list.length} page={pg} setPage={setPg}/>
  </div>);
}

/* ═══════════════════════════════════════════
   LOGIN
   ═══════════════════════════════════════════ */
function LoginScreen({onLogin}){
  const[mode,setMode]=useState("login");
  const[email,setEmail]=useState("");const[pass,setPass]=useState("");
  const[otp,setOtp]=useState("");const[timer,setTimer]=useState(60);
  const[newPass,setNewPass]=useState("");const[confirmPass,setConfirmPass]=useState("");
  const[err,setErr]=useState("");const[loading,setLoading]=useState(false);
  const otpRefs=useRef([]);

  useEffect(()=>{if(mode==="otp"&&timer>0){const t=setTimeout(()=>setTimer(p=>p-1),1000);return()=>clearTimeout(t);}},[mode,timer]);

  const handleLogin=()=>{
    if(!email.trim()){setErr("Enter your email");return;}
    if(!pass){setErr("Enter your password");return;}
    if(!email.includes("@")){setErr("Invalid email format");return;}
    setErr("");setLoading(true);
    setTimeout(()=>{setLoading(false);onLogin();},700);
  };

  const handleForgot=()=>{
    if(!email.trim()||!email.includes("@")){setErr("Enter a valid email");return;}
    setErr("");setLoading(true);
    setTimeout(()=>{setLoading(false);setMode("otp");setTimer(60);setOtp("");},600);
  };

  const handleOtp=()=>{
    if(otp.replace(/\s/g,"").length<6){setErr("Enter complete 6-digit code");return;}
    setErr("");setLoading(true);
    setTimeout(()=>{setLoading(false);setMode("newpass");},500);
  };

  const handleReset=()=>{
    if(!newPass){setErr("Enter new password");return;}
    if(newPass.length<6){setErr("Password must be at least 6 characters");return;}
    if(newPass!==confirmPass){setErr("Passwords don't match");return;}
    setErr("");setLoading(true);
    setTimeout(()=>{setLoading(false);onLogin();},700);
  };

  const iS={width:"100%",padding:"10px 12px",borderRadius:"8px",border:`1px solid ${C.border}`,background:C.bg,color:C.text,fontSize:"13px",marginBottom:"8px",boxSizing:"border-box",fontFamily:"'DM Sans',sans-serif",outline:"none",transition:"border-color .15s"};

  return(<div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Sans',sans-serif"}}>
    <div style={{width:"340px",padding:"32px",background:C.card,borderRadius:"16px",border:`1px solid ${C.border}`}}>
      <div style={{textAlign:"center",marginBottom:"24px"}}>
        <div style={{width:"42px",height:"42px",borderRadius:"12px",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,margin:"0 auto 14px",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#fff",fontWeight:800,fontSize:"17px"}}>C</span></div>
        <h1 style={{fontSize:"17px",fontWeight:700,color:C.text,margin:"0 0 3px"}}>CareerMentorship</h1>
        <p style={{fontSize:"11px",color:C.text3,margin:0}}>
          {mode==="login"&&"Admin panel login"}{mode==="forgot"&&"Reset your password"}{mode==="otp"&&"Verify your identity"}{mode==="newpass"&&"Set new password"}
        </p>
      </div>

      {err&&<div style={{background:C.red+"12",border:`1px solid ${C.red}33`,borderRadius:"7px",padding:"7px 10px",marginBottom:"10px",fontSize:"11px",color:C.red}}>{err}</div>}

      {mode==="login"&&(<>
        <label style={LS}>Email address</label><input value={email} onChange={e=>{setEmail(e.target.value);setErr("");}} placeholder="admin@careermentor.in" type="email" style={iS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/>
        <label style={LS}>Password</label><input value={pass} onChange={e=>{setPass(e.target.value);setErr("");}} placeholder="Enter password" type="password" style={iS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border} onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
        <button onClick={handleLogin} disabled={loading} style={{width:"100%",padding:"11px",borderRadius:"8px",border:"none",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,color:"#fff",fontWeight:600,fontSize:"13px",cursor:loading?"wait":"pointer",marginBottom:"10px",display:"flex",alignItems:"center",justifyContent:"center",gap:"6px",fontFamily:"'DM Sans',sans-serif",opacity:loading?.8:1}}>
          {loading&&<div style={{width:"13px",height:"13px",border:"2px solid #fff4",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .6s linear infinite"}}/>}
          {loading?"Signing in...":"Sign in"}
        </button>
        <p style={{textAlign:"center",fontSize:"11px",margin:0}}><span onClick={()=>{setMode("forgot");setErr("");}} style={{color:C.accent,cursor:"pointer"}}>Forgot password?</span></p>
      </>)}

      {mode==="forgot"&&(<>
        <label style={LS}>Admin email</label><input value={email} onChange={e=>{setEmail(e.target.value);setErr("");}} placeholder="admin@careermentor.in" type="email" style={iS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/>
        <button onClick={handleForgot} disabled={loading} style={{width:"100%",padding:"11px",borderRadius:"8px",border:"none",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,color:"#fff",fontWeight:600,fontSize:"13px",cursor:"pointer",marginBottom:"10px",fontFamily:"'DM Sans',sans-serif",display:"flex",alignItems:"center",justifyContent:"center",gap:"6px",opacity:loading?.8:1}}>
          {loading&&<div style={{width:"13px",height:"13px",border:"2px solid #fff4",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .6s linear infinite"}}/>}
          {loading?"Sending...":"Send OTP"}
        </button>
        <p style={{textAlign:"center",fontSize:"11px",margin:0}}><span onClick={()=>{setMode("login");setErr("");}} style={{color:C.accent,cursor:"pointer"}}>Back to login</span></p>
      </>)}

      {mode==="otp"&&(<>
        <p style={{fontSize:"11px",color:C.text3,marginBottom:"12px",textAlign:"center"}}>Code sent to <b style={{color:C.accent}}>{email||"admin@careermentor.in"}</b></p>
        <div style={{display:"flex",gap:"5px",justifyContent:"center",marginBottom:"14px"}}>
          {[0,1,2,3,4,5].map(i=>(<input key={i} ref={el=>otpRefs.current[i]=el} maxLength={1} value={otp[i]||""} onChange={e=>{const v=e.target.value.replace(/\D/g,"");const n=otp.split("");n[i]=v;setOtp(n.join(""));setErr("");if(v&&otpRefs.current[i+1])otpRefs.current[i+1].focus();}}
            onKeyDown={e=>{if(e.key==="Backspace"&&!otp[i]&&otpRefs.current[i-1])otpRefs.current[i-1].focus();}}
            style={{width:"38px",height:"44px",textAlign:"center",borderRadius:"8px",border:`1px solid ${C.border}`,background:C.bg,color:C.text,fontSize:"17px",fontWeight:600,fontFamily:"'DM Mono',monospace",outline:"none",transition:"border-color .15s"}}
            onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/>))}
        </div>
        <button onClick={handleOtp} disabled={loading} style={{width:"100%",padding:"11px",borderRadius:"8px",border:"none",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,color:"#fff",fontWeight:600,fontSize:"13px",cursor:"pointer",marginBottom:"8px",fontFamily:"'DM Sans',sans-serif",display:"flex",alignItems:"center",justifyContent:"center",gap:"6px",opacity:loading?.8:1}}>
          {loading&&<div style={{width:"13px",height:"13px",border:"2px solid #fff4",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .6s linear infinite"}}/>}
          {loading?"Verifying...":"Verify OTP"}
        </button>
        <p style={{textAlign:"center",fontSize:"11px",color:C.text3}}>{timer>0?<span>Resend in <b style={{color:C.text2,fontFamily:"'DM Mono',monospace"}}>{timer}s</b></span>:<span onClick={()=>{setTimer(60);setOtp("");}} style={{color:C.accent,cursor:"pointer"}}>Resend OTP</span>}</p>
      </>)}

      {mode==="newpass"&&(<>
        <label style={LS}>New password</label><input value={newPass} onChange={e=>{setNewPass(e.target.value);setErr("");}} placeholder="Min 6 characters" type="password" style={iS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border}/>
        <label style={LS}>Confirm password</label><input value={confirmPass} onChange={e=>{setConfirmPass(e.target.value);setErr("");}} placeholder="Re-enter password" type="password" style={iS} onFocus={e=>e.target.style.borderColor=C.accent+"66"} onBlur={e=>e.target.style.borderColor=C.border} onKeyDown={e=>e.key==="Enter"&&handleReset()}/>
        <button onClick={handleReset} disabled={loading} style={{width:"100%",padding:"11px",borderRadius:"8px",border:"none",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,color:"#fff",fontWeight:600,fontSize:"13px",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",display:"flex",alignItems:"center",justifyContent:"center",gap:"6px",opacity:loading?.8:1}}>
          {loading&&<div style={{width:"13px",height:"13px",border:"2px solid #fff4",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .6s linear infinite"}}/>}
          {loading?"Resetting...":"Reset & login"}
        </button>
      </>)}
    </div>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>);
}

/* ═══════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════ */
export default function App(){
  const[page,setPage]=useState("dashboard");
  const[colleges,setColleges]=useState(mockC);
  const[apps,setApps]=useState(mockA);
  const[editC,setEditC]=useState(null);
  // TODO: Set back to false when client is ready for login/OTP
  const[authed,setAuthed]=useState(true);
  const[sidebar,setSidebar]=useState(true);
  const[loading,setLoading]=useState(false);

  const navigate=(p)=>{setLoading(true);setPage(p);setEditC(null);setTimeout(()=>setLoading(false),400);};

  const save=f=>{if(editC){setColleges(p=>p.map(c=>c.id===editC.id?{...f,id:editC.id,views:editC.views}:c));}else{setColleges(p=>[...p,{...f,id:Date.now(),views:0}]);}setEditC(null);setPage("colleges");};
  const del=id=>{if(confirm("Delete this college? This action cannot be undone."))setColleges(p=>p.filter(c=>c.id!==id));};

  // AUTH MODULE — uncomment when client is ready for login/OTP
  // if(!authed)return <LoginScreen onLogin={()=>{setLoading(true);setTimeout(()=>{setAuthed(true);setLoading(false);},500);}}/>;

  const nav=[{id:"dashboard",l:"Dashboard",icon:<Ic.grid/>},{id:"colleges",l:"Colleges",icon:<Ic.bldg/>},{id:"applications",l:"Applications",icon:<Ic.doc/>,badge:apps.filter(a=>!a.exported).length}];

  return(<div style={{display:"flex",minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans',sans-serif",color:C.text}}>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet"/>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}*::-webkit-scrollbar{width:5px}*::-webkit-scrollbar-track{background:transparent}*::-webkit-scrollbar-thumb{background:${C.border2};border-radius:3px}*::-webkit-scrollbar-thumb:hover{background:${C.text3}}input:focus,select:focus,textarea:focus{border-color:${C.accent}66!important;outline:none}::selection{background:${C.accent}33}
@media(max-width:1024px){.stat-grid{grid-template-columns:repeat(3,1fr)!important}.chart-grid{grid-template-columns:1fr 1fr!important}.college-grid{grid-template-columns:1fr!important}.form-3col{grid-template-columns:1fr 1fr!important}}
@media(max-width:768px){.stat-grid{grid-template-columns:repeat(2,1fr)!important}.chart-grid{grid-template-columns:1fr!important}.college-grid{grid-template-columns:1fr!important}.form-2col{grid-template-columns:1fr!important}.form-3col{grid-template-columns:1fr!important}.main-content{padding:14px!important}.header-row{flex-direction:column;align-items:flex-start!important;gap:10px!important}.filter-row{flex-wrap:wrap!important}.top-actions{flex-wrap:wrap!important}.admin-sidebar{width:54px!important}.admin-sidebar .sb-label{display:none!important}.admin-sidebar .sb-badge{display:none!important}.admin-sidebar .sb-dot{display:block!important}}
@media(max-width:480px){.stat-grid{grid-template-columns:1fr 1fr!important}.main-content{padding:10px!important}.admin-sidebar{width:46px!important}}
`}</style>

    <div className="admin-sidebar" style={{width:sidebar?"195px":"54px",background:C.card,borderRight:`1px solid ${C.border}`,transition:"width .2s ease",flexShrink:0,display:"flex",flexDirection:"column"}}>
      <div style={{padding:sidebar?"14px":"14px 8px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:"8px"}}>
        <div style={{width:"30px",height:"30px",borderRadius:"8px",background:`linear-gradient(135deg,${C.accentDark},${C.accent})`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><span style={{color:"#fff",fontWeight:800,fontSize:"13px"}}>C</span></div>
        {sidebar&&<span className="sb-label" style={{fontSize:"13px",fontWeight:700,color:C.text,whiteSpace:"nowrap"}}>CareerMentorship</span>}
      </div>
      <nav style={{padding:"8px 5px",flex:1}}>
        {nav.map(n=>(<button key={n.id} onClick={()=>navigate(n.id)} style={{display:"flex",alignItems:"center",gap:"9px",width:"100%",padding:sidebar?"8px 10px":"8px",borderRadius:"7px",border:"none",background:page===n.id?C.accent+"12":"transparent",color:page===n.id?C.accent:C.text3,cursor:"pointer",marginBottom:"1px",fontSize:"12px",fontWeight:page===n.id?600:400,justifyContent:sidebar?"flex-start":"center",position:"relative",fontFamily:"'DM Sans',sans-serif",transition:"all .12s"}}>
          {n.icon}{sidebar&&<span className="sb-label">{n.l}</span>}
          {n.badge>0&&sidebar&&<span className="sb-badge" style={{marginLeft:"auto",background:C.accent,color:"#000",borderRadius:"6px",padding:"1px 6px",fontSize:"9px",fontWeight:700}}>{n.badge}</span>}
          {n.badge>0&&!sidebar&&<span className="sb-dot" style={{position:"absolute",top:"4px",right:"4px",width:"6px",height:"6px",borderRadius:"50%",background:C.accent}}/>}
        </button>))}
      </nav>
      <div style={{padding:"8px 5px",borderTop:`1px solid ${C.border}`}}>
        <button onClick={()=>setSidebar(!sidebar)} style={{display:"flex",alignItems:"center",gap:"7px",width:"100%",padding:"7px 10px",borderRadius:"7px",border:"none",background:"transparent",color:C.text3,cursor:"pointer",fontSize:"10px",justifyContent:sidebar?"flex-start":"center",fontFamily:"'DM Sans',sans-serif"}}><Ic.menu/>{sidebar&&<span className="sb-label">Collapse</span>}</button>
        <button onClick={()=>setAuthed(false)} style={{display:"flex",alignItems:"center",gap:"7px",width:"100%",padding:"7px 10px",borderRadius:"7px",border:"none",background:"transparent",color:C.red,cursor:"pointer",fontSize:"10px",justifyContent:sidebar?"flex-start":"center",marginTop:"1px",fontFamily:"'DM Sans',sans-serif"}}><Ic.out/>{sidebar&&<span className="sb-label">Logout</span>}</button>
      </div>
    </div>

    <div className="main-content" style={{flex:1,padding:"20px 24px",overflowY:"auto",maxHeight:"100vh"}}>
      {page==="dashboard"&&<Dashboard apps={apps} colleges={colleges} loading={loading}/>}
      {page==="colleges"&&!editC&&<CollegeList colleges={colleges} onEdit={c=>{setEditC(c);setPage("college-form");}} onAdd={()=>{setEditC(null);setPage("college-form");}} onDelete={del} loading={loading}/>}
      {page==="college-form"&&<CollegeForm college={editC} onSave={save} onBack={()=>{setEditC(null);setPage("colleges");}}/>}
      {page==="applications"&&<Applications apps={apps} setApps={setApps} loading={loading}/>}
    </div>
  </div>);
}
