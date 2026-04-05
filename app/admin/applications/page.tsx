"use client";
import { useState, useEffect, useCallback } from "react";

interface Application {
  id: number;
  name: string;
  phone: string;
  email: string;
  city: string;
  percentage: number;
  course: string;
  stream: string;
  collegeName: string;
  exported: boolean;
  createdAt: string;
}

const PP = 15;

function downloadCSV(name: string, headers: string[], rows: (string|number|boolean)[][]) {
  const csv = [headers.join(","), ...rows.map(r =>
    r.map(c => {
      const s = String(c);
      return (s.includes(",") || s.includes('"')) ? `"${s.replace(/"/g,'""')}"` : s;
    }).join(",")
  )].join("\r\n");
  const blob = new Blob(["\ufeff"+csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download=name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [exportFilter, setExportFilter] = useState<"all"|"new"|"exported">("all");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Application|null>(null);
  const [deleting, setDeleting] = useState(false);
  const [markingExported, setMarkingExported] = useState(false);
  const [toast, setToast] = useState<{msg:string;type:"success"|"error"}|null>(null);

  const showToast = (msg: string, type: "success"|"error" = "success") => {
    setToast({msg,type});
    setTimeout(()=>setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (exportFilter === "new") params.set("exported", "false");
    if (exportFilter === "exported") params.set("exported", "true");
    const res = await fetch(`/api/applications?${params}`);
    const data = await res.json();
    setApps(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [search, exportFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, exportFilter]);

  async function handleDelete() {
    if(!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/applications/${deleteTarget.id}`, {method:"DELETE"});
      setDeleteTarget(null);
      showToast("Application deleted.");
      load();
    } catch {
      showToast("Failed to delete.", "error");
    } finally {
      setDeleting(false);
    }
  }

  async function markAllExported() {
    setMarkingExported(true);
    try {
      await fetch("/api/applications", {method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({markAllNewExported:true})});
      showToast("All new leads marked as exported.");
      load();
    } catch {
      showToast("Failed to mark as exported.", "error");
    } finally {
      setMarkingExported(false);
    }
  }

  function exportCSV() {
    const h = ["S.No","Name","Phone","Email","City","Percentage","Course","Stream","College","Status","Date"];
    const rows = apps.map((a,i) => [i+1,a.name,a.phone,a.email,a.city,a.percentage,a.course,a.stream,a.collegeName,a.exported?"Exported":"New",(a.createdAt||"").slice(0,10)]);
    downloadCSV(`applications_${new Date().toISOString().slice(0,10)}.csv`,h,rows);
  }

  const paged = apps.slice((page-1)*PP, page*PP);
  const pages = Math.ceil(apps.length/PP);
  const newCount = apps.filter(a=>!a.exported).length;

  return (
    <div style={{padding:"28px 32px",maxWidth:"1400px"}}>
      {/* Toast */}
      {toast && (
        <div className="animate-fade-in" style={{position:"fixed",top:"20px",right:"20px",zIndex:100,padding:"12px 18px",borderRadius:"var(--radius-lg)",background:toast.type==="success"?"var(--green)":"var(--red)",color:"#fff",fontSize:"13px",fontWeight:600,boxShadow:"var(--shadow-xl)",display:"flex",alignItems:"center",gap:"8px"}}>
          {toast.type==="success"?(
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
          ):(
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          )}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:"24px",flexWrap:"wrap",gap:"12px"}}>
        <div>
          <h1 style={{fontSize:"22px",fontWeight:700,color:"var(--text-primary)",letterSpacing:"-0.4px",marginBottom:"4px"}}>Applications</h1>
          <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
            <p style={{fontSize:"13px",color:"var(--text-muted)"}}>{apps.length} total</p>
            {newCount > 0 && (
              <span style={{padding:"2px 8px",borderRadius:"99px",fontSize:"11px",fontWeight:600,background:"var(--green-soft)",color:"var(--green)"}}>
                {newCount} new
              </span>
            )}
          </div>
        </div>
        <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
          {newCount > 0 && (
            <button onClick={markAllExported} disabled={markingExported} style={{display:"flex",alignItems:"center",gap:"6px",padding:"8px 14px",borderRadius:"var(--radius-md)",border:"1px solid var(--border)",background:"var(--bg)",color:"var(--text-secondary)",fontSize:"13px",fontWeight:500,cursor:markingExported?"not-allowed":"pointer",transition:"all .15s",opacity:markingExported?.7:1}}
              onMouseEnter={e=>{if(!markingExported)(e.currentTarget as HTMLElement).style.background="var(--bg-surface)"}}
              onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="var(--bg)"}}>
              {markingExported?(
                <span className="animate-spin" style={{display:"inline-block",width:"12px",height:"12px",border:"2px solid var(--border)",borderTopColor:"var(--purple)",borderRadius:"50%"}}/>
              ):(
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              )}
              Mark all as exported
            </button>
          )}
          <button onClick={exportCSV} style={{display:"flex",alignItems:"center",gap:"6px",padding:"8px 14px",borderRadius:"var(--radius-md)",border:"1px solid var(--border)",background:"var(--bg)",color:"var(--text-secondary)",fontSize:"13px",fontWeight:500,cursor:"pointer",transition:"all .15s"}}
            onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="var(--bg-surface)"}}
            onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="var(--bg)"}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{display:"flex",gap:"8px",marginBottom:"20px",flexWrap:"wrap"}}>
        <div style={{flex:1,minWidth:"200px",position:"relative"}}>
          <span style={{position:"absolute",left:"10px",top:"50%",transform:"translateY(-50%)",color:"var(--text-muted)",pointerEvents:"none"}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or college…"
            style={{width:"100%",padding:"8px 10px 8px 32px",border:"1.5px solid var(--border)",borderRadius:"var(--radius-md)",background:"var(--bg)",color:"var(--text-primary)",fontSize:"13px",outline:"none",transition:"border-color .15s,box-shadow .15s"}}
            onFocus={e=>{e.target.style.borderColor="var(--purple)";e.target.style.boxShadow="0 0 0 3px color-mix(in srgb,var(--purple) 10%,transparent)"}}
            onBlur={e=>{e.target.style.borderColor="var(--border)";e.target.style.boxShadow="none"}}/>
        </div>
        {(["all","new","exported"] as const).map(f=>(
          <button key={f} onClick={()=>setExportFilter(f)} style={{padding:"7px 14px",borderRadius:"var(--radius-md)",border:"1px solid",borderColor:exportFilter===f?"var(--purple)":"var(--border)",fontSize:"12px",cursor:"pointer",fontWeight:exportFilter===f?600:450,textTransform:"capitalize",background:exportFilter===f?"var(--purple-soft)":"var(--bg)",color:exportFilter===f?"var(--purple)":"var(--text-secondary)",transition:"all .15s"}}>
            {f==="new"?"New Leads":f==="exported"?"Exported":f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"80px 0",gap:"12px"}}>
          <div className="animate-spin" style={{width:"22px",height:"22px",border:"2.5px solid var(--border)",borderTopColor:"var(--purple)",borderRadius:"50%"}}/>
          <span style={{fontSize:"13px",color:"var(--text-muted)"}}>Loading applications…</span>
        </div>
      ) : apps.length===0 ? (
        <div style={{textAlign:"center",padding:"60px 0",color:"var(--text-muted)"}}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{marginBottom:"12px",opacity:.4}}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <p style={{fontSize:"14px",fontWeight:500,marginBottom:"4px"}}>No applications found</p>
          <p style={{fontSize:"12px"}}>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div style={{background:"var(--bg)",border:"1px solid var(--border)",borderRadius:"var(--radius-lg)",overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr style={{background:"var(--bg-subtle)"}}>
                  {["Student","Contact","College","Course","City","Score","Date","Status",""].map(h=>(
                    <th key={h} style={{textAlign:"left",padding:"11px 16px",fontSize:"11px",fontWeight:600,color:"var(--text-muted)",letterSpacing:"0.4px",textTransform:"uppercase",whiteSpace:"nowrap"}}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((a,idx) => (
                  <tr key={a.id} style={{borderTop:"1px solid var(--border)",transition:"background 0.1s"}}
                    onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="var(--bg-subtle)"}}
                    onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="transparent"}}>
                    <td style={{padding:"12px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:"9px"}}>
                        <div style={{width:"28px",height:"28px",borderRadius:"50%",background:"var(--purple-soft)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",fontWeight:700,color:"var(--purple)",flexShrink:0}}>
                          {a.name.charAt(0).toUpperCase()}
                        </div>
                        <span style={{fontSize:"13px",fontWeight:600,color:"var(--text-primary)",whiteSpace:"nowrap"}}>{a.name}</span>
                      </div>
                    </td>
                    <td style={{padding:"12px 16px"}}>
                      <div style={{fontSize:"12px",color:"var(--text-secondary)"}}>{a.phone}</div>
                      <div style={{fontSize:"11px",color:"var(--text-muted)",marginTop:"1px"}}>{a.email}</div>
                    </td>
                    <td style={{padding:"12px 16px",fontSize:"12px",color:"var(--text-secondary)",maxWidth:"180px"}}>
                      <div style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.collegeName}</div>
                    </td>
                    <td style={{padding:"12px 16px"}}>
                      <div style={{fontSize:"12px",color:"var(--text-secondary)"}}>{a.course}</div>
                      <div style={{fontSize:"11px",color:"var(--text-muted)",marginTop:"1px"}}>{a.stream}</div>
                    </td>
                    <td style={{padding:"12px 16px",fontSize:"12px",color:"var(--text-secondary)"}}>{a.city}</td>
                    <td style={{padding:"12px 16px",fontSize:"12px",fontWeight:600,color:a.percentage>=75?"var(--green)":a.percentage>=60?"var(--amber)":"var(--red)"}}>
                      {a.percentage}%
                    </td>
                    <td style={{padding:"12px 16px",fontSize:"11px",color:"var(--text-muted)",fontFamily:"var(--font-mono)",whiteSpace:"nowrap"}}>
                      {(a.createdAt||"").slice(0,10)}
                    </td>
                    <td style={{padding:"12px 16px"}}>
                      <span style={{padding:"3px 9px",borderRadius:"99px",fontSize:"11px",fontWeight:600,background:a.exported?"var(--bg-surface)":"var(--green-soft)",color:a.exported?"var(--text-muted)":"var(--green)"}}>
                        {a.exported?"Exported":"New"}
                      </span>
                    </td>
                    <td style={{padding:"12px 16px"}}>
                      <button onClick={()=>setDeleteTarget(a)} style={{padding:"5px 8px",borderRadius:"7px",border:"1px solid var(--border)",background:"var(--bg)",color:"var(--text-muted)",cursor:"pointer",display:"flex",alignItems:"center",transition:"all .15s"}}
                        onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="var(--red-soft)";(e.currentTarget as HTMLElement).style.color="var(--red)";(e.currentTarget as HTMLElement).style.borderColor="color-mix(in srgb,var(--red) 30%,transparent)"}}
                        onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="var(--bg)";(e.currentTarget as HTMLElement).style.color="var(--text-muted)";(e.currentTarget as HTMLElement).style.borderColor="var(--border)"}}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"4px",marginTop:"20px"}}>
              <button onClick={()=>setPage(Math.max(1,page-1))} disabled={page===1} style={{padding:"6px 10px",borderRadius:"var(--radius-md)",border:"1px solid var(--border)",background:"var(--bg)",color:page===1?"var(--text-muted)":"var(--text-secondary)",cursor:page===1?"default":"pointer",display:"flex",alignItems:"center"}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              {Array.from({length:pages},(_,i)=>i+1).map(p=>(
                <button key={p} onClick={()=>setPage(p)} style={{padding:"5px 10px",borderRadius:"var(--radius-md)",border:"none",fontSize:"12px",fontWeight:p===page?700:400,cursor:"pointer",background:p===page?"var(--purple)":"transparent",color:p===page?"#fff":"var(--text-muted)",transition:"all .15s"}}>
                  {p}
                </button>
              ))}
              <button onClick={()=>setPage(Math.min(pages,page+1))} disabled={page===pages} style={{padding:"6px 10px",borderRadius:"var(--radius-md)",border:"1px solid var(--border)",background:"var(--bg)",color:page===pages?"var(--text-muted)":"var(--text-secondary)",cursor:page===pages?"default":"pointer",display:"flex",alignItems:"center"}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
              <span style={{fontSize:"11px",color:"var(--text-muted)",marginLeft:"6px"}}>{apps.length} total</span>
            </div>
          )}
        </>
      )}

      {/* Delete dialog */}
      {deleteTarget && (
        <div style={{position:"fixed",inset:0,zIndex:60,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.4)",backdropFilter:"blur(2px)",padding:"16px"}}>
          <div className="animate-scale-in" style={{background:"var(--bg)",borderRadius:"var(--radius-xl)",padding:"28px",maxWidth:"380px",width:"100%",boxShadow:"var(--shadow-xl)"}}>
            <div style={{width:"44px",height:"44px",borderRadius:"12px",background:"var(--red-soft)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:"16px"}}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2.2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </div>
            <h3 style={{fontSize:"16px",fontWeight:700,color:"var(--text-primary)",marginBottom:"8px"}}>Delete application?</h3>
            <p style={{fontSize:"13px",color:"var(--text-secondary)",marginBottom:"24px",lineHeight:1.6}}>
              The application from <strong>{deleteTarget.name}</strong> will be permanently deleted.
            </p>
            <div style={{display:"flex",gap:"8px"}}>
              <button onClick={()=>setDeleteTarget(null)} style={{flex:1,padding:"9px",borderRadius:"var(--radius-md)",border:"1px solid var(--border)",background:"var(--bg)",color:"var(--text-secondary)",fontSize:"13px",fontWeight:500,cursor:"pointer"}}>
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting} style={{flex:1,padding:"9px",borderRadius:"var(--radius-md)",background:"var(--red)",border:"none",color:"#fff",fontSize:"13px",fontWeight:600,cursor:deleting?"not-allowed":"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:"6px"}}>
                {deleting?(
                  <span className="animate-spin" style={{display:"inline-block",width:"12px",height:"12px",border:"2px solid rgba(255,255,255,.4)",borderTopColor:"#fff",borderRadius:"50%"}}/>
                ):"Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
