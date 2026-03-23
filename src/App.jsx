import { useState, useRef, useEffect, useCallback } from "react";

/* ─── OD TABLE ───────────────────────────────────────────────
   Quarter OD = 24.26mm (fixed reference).
   Every known pipe OD in one flat lookup.
─────────────────────────────────────────────────────────────── */
const QUARTER_MM = 24.26;

const OD_TABLE = [
  // Standard
  { od:0.500, nominal:'⅜"',   material:"Copper / PEX" },
  { od:0.625, nominal:'½"',   material:"Copper / PEX / CPVC" },
  { od:0.840, nominal:'½"',   material:"PVC / Galvanized / Steel" },
  { od:0.875, nominal:'¾"',   material:"Copper / PEX / CPVC" },
  { od:1.050, nominal:'¾"',   material:"PVC / Galvanized / Steel" },
  { od:1.125, nominal:'1"',   material:"Copper / PEX / CPVC" },
  { od:1.315, nominal:'1"',   material:"PVC / Galvanized / Steel" },
  { od:1.375, nominal:'1¼"',  material:"Copper" },
  { od:1.625, nominal:'1½"',  material:"Copper" },
  { od:1.660, nominal:'1¼"',  material:"PVC / ABS / Galvanized" },
  { od:1.900, nominal:'1½"',  material:"PVC / ABS / Galvanized" },
  { od:2.125, nominal:'2"',   material:"Copper" },
  { od:2.300, nominal:'2"',   material:"Cast Iron" },
  { od:2.375, nominal:'2"',   material:"PVC / ABS" },
  { od:3.300, nominal:'3"',   material:"Cast Iron" },
  { od:3.500, nominal:'3"',   material:"PVC / ABS" },
  { od:4.300, nominal:'4"',   material:"Cast Iron" },
  { od:4.500, nominal:'4"',   material:"PVC / ABS" },
  // Specialty / legacy
  { od:4.800, nominal:'4"',   material:"AC Pipe / Ductile Iron",  hazmat:true },
  { od:5.250, nominal:'4"',   material:"Terra Cotta" },
  { od:5.330, nominal:'4"',   material:"Vitrified Clay" },
  { od:5.500, nominal:'4"',   material:"West Coast Clay" },
  { od:6.625, nominal:'6"',   material:"Orangeburg" },
  { od:6.900, nominal:'6"',   material:"Ductile Iron" },
  { od:7.350, nominal:'6"',   material:"AC Pipe",                 hazmat:true },
  { od:7.500, nominal:'6"',   material:"Terra Cotta" },
  { od:7.620, nominal:'6"',   material:"Vitrified Clay" },
  { od:8.000, nominal:'6"',   material:"West Coast Clay" },
  { od:8.625, nominal:'8"',   material:"Orangeburg" },
  { od:9.050, nominal:'8"',   material:"AC Pipe / Ductile Iron",  hazmat:true },
  { od:9.870, nominal:'8"',   material:"Vitrified Clay" },
  { od:10.50, nominal:'8"',   material:"West Coast Clay" },
  { od:11.10, nominal:'10"',  material:"AC Pipe / Ductile Iron",  hazmat:true },
  { od:12.12, nominal:'10"',  material:"Vitrified Clay" },
  { od:13.20, nominal:'12"',  material:"AC Pipe / Ductile Iron",  hazmat:true },
  { od:16.00, nominal:'12"',  material:"Concrete RCP" },
];

function lookupOD(measIn) {
  return [...OD_TABLE]
    .sort((a,b) => Math.abs(a.od-measIn) - Math.abs(b.od-measIn))
    .slice(0,2);
}

/* ─── AI PROMPT ─────────────────────────────────────────────── */
function buildPrompt(diamMm) {
  const measNote = diamMm
    ? `MEASURED OD: ${diamMm.toFixed(2)}mm = ${(diamMm/25.4).toFixed(4)}" (measured using a US quarter as scale reference — quarter diameter is exactly 24.26mm). The OD table best match: ${lookupOD(diamMm/25.4)[0]?.nominal} ${lookupOD(diamMm/25.4)[0]?.material}.`
    : "No OD measurement provided.";

  return `You are an expert plumber identifying a pipe from a photo. A US quarter coin may be visible in the image as a scale reference.

${measNote}

Identify the pipe material and grade from visual clues: color, texture, surface finish, joint type, any visible text/markings.

Reply with ONLY this JSON (no markdown, no explanation):
{"material":"Copper","grade":"Type L","confidence":91,"notes":"Orange-brown surface, smooth finish, solder joint at fitting confirms copper."}

Material options: Copper, PVC, CPVC, PEX, Galvanized Steel, Cast Iron, ABS, Black Steel, AC Pipe, Vitrified Clay, Orangeburg, Ductile Iron, Concrete, Terra Cotta, West Coast Clay`;
}

/* ─── CSS ───────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --black: #0a0a0a;
  --black2: #141414;
  --black3: #1e1e1e;
  --black4: #2a2a2a;
  --red: #e8192c;
  --red-soft: rgba(232,25,44,0.12);
  --red-glow: rgba(232,25,44,0.25);
  --white: #ffffff;
  --white-80: rgba(255,255,255,0.80);
  --white-40: rgba(255,255,255,0.40);
  --white-15: rgba(255,255,255,0.15);
  --white-07: rgba(255,255,255,0.07);
  --bdr: rgba(255,255,255,0.10);
  --bdr2: rgba(255,255,255,0.18);
  --r: 14px;
  --r-sm: 8px;
  --r-lg: 20px;
  --r-pill: 100px;
}

html, body, #root {
  height: 100%;
  background: var(--black);
  overflow: hidden;
}
body {
  font-family: 'Plus Jakarta Sans', sans-serif;
  color: var(--white);
  -webkit-font-smoothing: antialiased;
}
button { font-family: 'Plus Jakarta Sans', sans-serif; cursor: pointer; border: none; background: none; }
select, input { font-family: 'JetBrains Mono', monospace; }

/* Smooth scrolling */
.scroll { overflow-y: auto; -webkit-overflow-scrolling: touch; }
.scroll::-webkit-scrollbar { width: 3px; }
.scroll::-webkit-scrollbar-track { background: transparent; }
.scroll::-webkit-scrollbar-thumb { background: var(--white-15); border-radius: 10px; }

/* Animations */
@keyframes spin    { to { transform: rotate(360deg); } }
@keyframes fadeUp  { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
@keyframes pop     { 0%{transform:scale(.85);opacity:0} 60%{transform:scale(1.03)} 100%{transform:scale(1);opacity:1} }
@keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:.4} }
@keyframes scanLine{ 0%{top:-5%} 100%{top:105%} }

.fadein { animation: fadeUp .35s cubic-bezier(.22,.68,0,1.2) both; }
.popin  { animation: pop .4s cubic-bezier(.22,.68,0,1.2) both; }

/* Scan FX */
.scanfx { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
.scanfx::after {
  content:'';
  position:absolute; left:0; right:0; height:2px; top:0;
  background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,.4) 50%, transparent 100%);
  animation: scanLine 2.5s linear infinite;
}

/* Glassmorphism card */
.glass {
  background: rgba(20,20,20,0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--bdr2);
}

/* Red gradient button */
.btn-red {
  background: var(--red);
  color: var(--white);
  font-weight: 700;
  font-size: 15px;
  border-radius: var(--r);
  padding: 16px;
  width: 100%;
  transition: filter .15s, transform .1s;
  letter-spacing: .01em;
}
.btn-red:hover  { filter: brightness(1.1); }
.btn-red:active { transform: scale(.98); }
.btn-red:disabled { opacity: .35; cursor: not-allowed; filter: none; transform: none; }

/* Ghost button */
.btn-ghost {
  border: 1px solid var(--bdr2);
  color: var(--white-80);
  font-size: 13px;
  border-radius: var(--r-sm);
  padding: 9px 16px;
  transition: background .15s;
}
.btn-ghost:hover { background: var(--white-07); }
`;

/* ─── Micro components ──────────────────────────────────────── */
const Mono = ({c, s={}}) => (
  <span style={{fontFamily:"'JetBrains Mono',monospace", ...s}}>{c}</span>
);

const SectionLabel = ({c}) => (
  <Mono c={c} s={{fontSize:10, color:"var(--white-40)",
    letterSpacing:".12em", textTransform:"uppercase", display:"block", marginBottom:10}}/>
);

const Divider = () => (
  <div style={{height:1, background:"var(--bdr)", margin:"4px 0"}}/>
);

/* ─── History helpers ───────────────────────────────────────── */
function loadHist(){try{return JSON.parse(localStorage.getItem("pid_h")||"[]");}catch{return[];}}
function saveHist(e){const h=loadHist();h.unshift(e);localStorage.setItem("pid_h",JSON.stringify(h.slice(0,40)));}

/* ═══════════════════════════════════════════════════════════ */
export default function App() {
  const [screen,  setScreen]  = useState("scan");
  const [apiKey,  setApiKey]  = useState(()=>localStorage.getItem("pid_k")||"");
  const [showKey, setShowKey] = useState(false);
  const [keyDraft,setKeyDraft]= useState("");

  const videoRef  = useRef();
  const hiddenCvs = useRef();
  const mCvs      = useRef();
  const streamRef = useRef();

  const [photo,   setPhoto]   = useState(null);
  const linesRef              = useRef({quarter:null, pipe:null});
  const [phase,   setPhase]   = useState("quarter");
  const [diamMm,  setDiamMm]  = useState(null);
  const dragRef               = useRef(null);

  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [history, setHistory] = useState(loadHist);

  /* ── Camera ── */
  const startCam = useCallback(async()=>{
    try{
      const s = await navigator.mediaDevices.getUserMedia({
        video:{facingMode:"environment",width:{ideal:1920},height:{ideal:1080}}
      });
      streamRef.current=s;
      if(videoRef.current){videoRef.current.srcObject=s;videoRef.current.play();}
    }catch{ alert("Camera access denied — please allow camera access and reload."); }
  },[]);

  const stopCam = useCallback(()=>{
    streamRef.current?.getTracks().forEach(t=>t.stop());
    streamRef.current=null;
  },[]);

  useEffect(()=>{
    if(screen==="scan"&&!photo) startCam();
    else stopCam();
    return stopCam;
  },[screen,photo]);

  /* ── Capture ── */
  const capture = useCallback(()=>{
    const v=videoRef.current,c=hiddenCvs.current;
    if(!v||!c)return;
    c.width=v.videoWidth; c.height=v.videoHeight;
    c.getContext("2d").drawImage(v,0,0);
    const dataUrl=c.toDataURL("image/jpeg",0.93);
    setPhoto({dataUrl, b64:dataUrl.split(",")[1], w:c.width, h:c.height});
    linesRef.current={quarter:null,pipe:null};
    setPhase("quarter"); setDiamMm(null); setResult(null); setError(null);
    stopCam();
  },[stopCam]);

  const retake = useCallback(()=>{
    setPhoto(null);
    linesRef.current={quarter:null,pipe:null};
    setPhase("quarter"); setDiamMm(null); setResult(null); setError(null);
    startCam();
  },[startCam]);

  /* ── Draw ── */
  const draw = useCallback(()=>{
    const c=mCvs.current; if(!c||!photo)return;
    const img=new Image();
    img.onload=()=>{
      const scale=c.width/img.width;
      c.height=Math.round(img.height*scale);
      const ctx=c.getContext("2d");
      ctx.drawImage(img,0,0,c.width,c.height);

      const sp=p=>({x:p.x*scale, y:p.y*scale});

      const drawLine=(line,col,label,dash=false)=>{
        if(!line)return;
        const a=sp({x:line.x1,y:line.y1}), b=sp({x:line.x2,y:line.y2});

        // Shadow for contrast
        ctx.save();
        ctx.shadowColor="rgba(0,0,0,.6)";
        ctx.shadowBlur=6;

        // Line
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
        ctx.strokeStyle=col; ctx.lineWidth=2.5;
        ctx.setLineDash(dash?[8,5]:[]);
        ctx.stroke(); ctx.setLineDash([]);

        // Perpendicular end ticks
        const ang=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;
        [a,b].forEach(p=>{
          ctx.beginPath();
          ctx.moveTo(p.x+Math.cos(ang)*11, p.y+Math.sin(ang)*11);
          ctx.lineTo(p.x-Math.cos(ang)*11, p.y-Math.sin(ang)*11);
          ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.stroke();
        });

        // Handles — larger hit targets
        [a,b].forEach(p=>{
          // Outer glow ring
          ctx.beginPath(); ctx.arc(p.x,p.y,18,0,Math.PI*2);
          ctx.fillStyle=col+"20"; ctx.fill();
          // Fill circle
          ctx.beginPath(); ctx.arc(p.x,p.y,10,0,Math.PI*2);
          ctx.fillStyle=col; ctx.fill();
          // White ring
          ctx.strokeStyle="rgba(255,255,255,.9)"; ctx.lineWidth=2; ctx.stroke();
        });

        ctx.restore();

        // Mid label pill
        const mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
        const aboveY=Math.min(a.y,b.y)>50;
        const ly=aboveY?my-24:my+28;
        ctx.font="600 12px 'Plus Jakarta Sans',sans-serif";
        const tw=ctx.measureText(label).width;
        const pw=tw+24, ph=26;
        const px=mx-pw/2, py=ly-ph+8;
        // Pill background
        ctx.fillStyle="rgba(10,10,10,.88)";
        ctx.beginPath(); ctx.roundRect(px,py,pw,ph,13); ctx.fill();
        ctx.strokeStyle=col+"60"; ctx.lineWidth=1;
        ctx.beginPath(); ctx.roundRect(px,py,pw,ph,13); ctx.stroke();
        // Label text
        ctx.fillStyle=col; ctx.textAlign="center";
        ctx.fillText(label,mx,ly);
      };

      drawLine(linesRef.current.quarter, "#ffffff", "Quarter (24.26mm)", false);
      drawLine(linesRef.current.pipe,    "#e8192c",
        diamMm ? `OD ${diamMm.toFixed(1)}mm / ${(diamMm/25.4).toFixed(3)}"` : "Pipe OD",
        false);
    };
    img.src=photo.dataUrl;
  },[photo,diamMm]);

  /* ── Auto-place lines when photo loads ── */
  useEffect(()=>{
    if(!photo)return;
    const{w,h}=photo;
    // Quarter line — upper third, centered
    linesRef.current.quarter={x1:w*.35,y1:h*.32,x2:w*.65,y2:h*.32};
    // Pipe line — lower half, slightly narrower
    linesRef.current.pipe={x1:w*.38,y1:h*.60,x2:w*.62,y2:h*.60};
    draw();
  },[photo,draw]);

  /* ── Pointer drag ── */
  const HIT=28;
  const getPos=(e,c)=>{
    const r=c.getBoundingClientRect();
    const t=e.touches?.[0]||e;
    return{x:(t.clientX-r.left)*(c.width/r.width),y:(t.clientY-r.top)*(c.height/r.height)};
  };
  const toImg=(cx,cy)=>{
    const c=mCvs.current; if(!c||!photo)return{x:cx,y:cy};
    return{x:cx/(c.width/photo.w), y:cy/(c.height/photo.h)};
  };

  const onDown=useCallback(e=>{
    e.preventDefault();
    const c=mCvs.current; if(!c)return;
    const pos=getPos(e,c);
    const scale=c.width/photo.w;
    const hit=(line,target)=>{
      if(!line)return false;
      const a={x:line.x1*scale,y:line.y1*scale};
      const b={x:line.x2*scale,y:line.y2*scale};
      if(Math.hypot(pos.x-a.x,pos.y-a.y)<HIT){dragRef.current={target,handle:"a"};return true;}
      if(Math.hypot(pos.x-b.x,pos.y-b.y)<HIT){dragRef.current={target,handle:"b"};return true;}
      return false;
    };
    if(!hit(linesRef.current.quarter,"quarter")) hit(linesRef.current.pipe,"pipe");
  },[photo]);

  const onMove=useCallback(e=>{
    e.preventDefault();
    if(!dragRef.current)return;
    const c=mCvs.current; if(!c)return;
    const pos=getPos(e,c);
    const img=toImg(pos.x,pos.y);
    const{target,handle}=dragRef.current;
    const cur=linesRef.current[target]; if(!cur)return;
    const upd=handle==="a"?{...cur,x1:img.x,y1:img.y}:{...cur,x2:img.x,y2:img.y};
    linesRef.current[target]=upd;
    // Recalculate OD
    const q=linesRef.current.quarter, p=linesRef.current.pipe;
    if(q&&p){
      const qPx=Math.hypot(q.x2-q.x1,q.y2-q.y1);
      const pPx=Math.hypot(p.x2-p.x1,p.y2-p.y1);
      if(qPx>10) setDiamMm((pPx/qPx)*QUARTER_MM);
    }
    draw();
  },[draw]);

  const onUp=useCallback(()=>{dragRef.current=null;},[]);

  /* ── Identify ── */
  const identify=useCallback(async()=>{
    if(!photo)return;
    const matches=diamMm?lookupOD(diamMm/25.4):[];
    if(!apiKey){
      setResult({matches,aiMaterial:null,notes:null,confidence:null});
      setScreen("result");
      return;
    }
    setLoading(true); setError(null);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "x-api-key":apiKey,
          "anthropic-version":"2023-06-01",
          "anthropic-dangerous-direct-browser-access":"true",
        },
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:300,
          messages:[{role:"user",content:[
            {type:"image",source:{type:"base64",media_type:"image/jpeg",data:photo.b64}},
            {type:"text",text:buildPrompt(diamMm)},
          ]}],
        }),
      });
      const data=await res.json();
      if(!res.ok)throw new Error(data.error?.message||`Error ${res.status}`);
      const text=data.content?.[0]?.text||"";
      const match=text.match(/\{[\s\S]*?\}/);
      const ai=match?JSON.parse(match[0]):{};
      const r={matches,aiMaterial:ai.material,aiGrade:ai.grade,
        notes:ai.notes,confidence:ai.confidence};
      setResult(r);
      saveHist({id:Date.now(),ts:new Date().toISOString(),
        od_mm:diamMm?+diamMm.toFixed(2):null,
        od_in:diamMm?+(diamMm/25.4).toFixed(4):null,
        nominal:matches[0]?.nominal||"?",
        material:ai.material||matches[0]?.material||"?",
        thumb:photo.dataUrl});
      setHistory(loadHist());
      setScreen("result");
    }catch(e){
      setError(e.message);
      setResult({matches,aiMaterial:null,notes:null,confidence:null});
      setScreen("result");
    }finally{setLoading(false);}
  },[photo,apiKey,diamMm]);

  /* ═══ SHARED LAYOUT PIECES ══════════════════════════════════ */

  const KeyModal=()=>(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",
      display:"flex",alignItems:"flex-end",justifyContent:"center",
      zIndex:200,padding:"0 0 0"}}
      onClick={e=>{if(e.target===e.currentTarget)setShowKey(false);}}>
      <div className="glass fadein" style={{
        borderRadius:"var(--r-lg) var(--r-lg) 0 0",
        padding:"24px 24px 40px",width:"100%",maxWidth:500}}>
        <div style={{width:36,height:4,borderRadius:4,background:"var(--bdr2)",
          margin:"0 auto 24px"}}/>
        <div style={{fontSize:18,fontWeight:700,marginBottom:6}}>API Key</div>
        <p style={{fontSize:13,color:"var(--white-40)",lineHeight:1.7,marginBottom:16}}>
          Your key stays in your browser — never stored on a server.
          Get one free at <span style={{color:"var(--red)"}}>console.anthropic.com</span>.
          Without a key, OD measurement and lookup still work great.
        </p>
        <input type="password" placeholder="sk-ant-api03-…" value={keyDraft}
          onChange={e=>setKeyDraft(e.target.value)}
          onKeyDown={e=>{if(e.key==="Enter"&&keyDraft.trim()){
            localStorage.setItem("pid_k",keyDraft.trim());
            setApiKey(keyDraft.trim());setShowKey(false);}}}
          style={{width:"100%",padding:"13px 14px",borderRadius:"var(--r)",
            background:"var(--black3)",border:"1px solid var(--bdr2)",
            color:"var(--white)",fontSize:13,outline:"none",marginBottom:12}}
          autoFocus/>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>setShowKey(false)} className="btn-ghost"
            style={{flex:1}}>Cancel</button>
          <button onClick={()=>{const k=keyDraft.trim();if(!k)return;
            localStorage.setItem("pid_k",k);setApiKey(k);setShowKey(false);}}
            className="btn-red" style={{flex:2,padding:"13px 0"}}>
            Save key
          </button>
        </div>
        {apiKey&&<button onClick={()=>{
          localStorage.removeItem("pid_k");setApiKey("");setShowKey(false);}}
          style={{width:"100%",padding:11,marginTop:10,borderRadius:"var(--r)",
            border:"1px solid rgba(232,25,44,.3)",color:"rgba(232,25,44,.7)",
            fontSize:12,background:"none"}}>
          Remove saved key
        </button>}
      </div>
    </div>
  );

  // Header bar
  const Header=({title, left, right})=>(
    <div style={{
      display:"flex",alignItems:"center",justifyContent:"space-between",
      padding:"52px 20px 14px",
      borderBottom:"1px solid var(--bdr)",
      flexShrink:0,
    }}>
      <div style={{minWidth:64}}>{left}</div>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:16,fontWeight:700,letterSpacing:"-.01em"}}>{title}</div>
      </div>
      <div style={{minWidth:64,display:"flex",justifyContent:"flex-end"}}>{right}</div>
    </div>
  );

  // Bottom tab bar
  const TabBar=({active})=>{
    const tabs=[
      {id:"scan",    label:"Scan"},
      {id:"reference",label:"Reference"},
      {id:"history", label:"History"},
    ];
    return(
      <div style={{
        display:"flex",borderTop:"1px solid var(--bdr)",
        background:"var(--black)",flexShrink:0,
        paddingBottom:"env(safe-area-inset-bottom,0px)",
      }}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>{
            if(t.id==="scan"&&active!=="scan")retake();
            setScreen(t.id);
          }} style={{
            flex:1,padding:"12px 0 10px",
            display:"flex",flexDirection:"column",alignItems:"center",gap:4,
            borderTop:`2px solid ${active===t.id?"var(--red)":"transparent"}`,
            color:active===t.id?"var(--white)":"var(--white-40)",
            transition:"color .15s",
          }}>
            {t.id==="scan"     && <ScanIcon active={active===t.id}/>}
            {t.id==="reference"&& <TableIcon active={active===t.id}/>}
            {t.id==="history"  && <HistoryIcon active={active===t.id}/>}
            <span style={{fontSize:10,fontWeight:600,letterSpacing:".04em"}}>
              {t.label.toUpperCase()}
            </span>
          </button>
        ))}
      </div>
    );
  };

  /* ══ SCAN SCREEN ═══════════════════════════════════════════ */
  if(screen==="scan"||screen==="result") {
    const onScanTab=()=>{if(screen==="result"){retake();setScreen("scan");}};

    // Result overlay state
    const showResult = screen==="result"&&result;
    const bestMatch  = result?.matches?.[0];
    const isHazmat   = bestMatch?.hazmat;
    const conf       = result?.confidence;

    return(
      <div style={{height:"100%",display:"flex",flexDirection:"column",background:"var(--black)"}}>
        <style>{CSS}</style>
        {showKey&&<KeyModal/>}
        <canvas ref={hiddenCvs} style={{display:"none"}}/>

        {/* ── HEADER ── */}
        <div style={{
          display:"flex",alignItems:"center",justifyContent:"space-between",
          padding:"52px 20px 14px",flexShrink:0,
          borderBottom:"1px solid var(--bdr)",
        }}>
          {/* Logo */}
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:32,height:32,borderRadius:8,background:"var(--red)",
              display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <PipeIcon/>
            </div>
            <div>
              <div style={{fontSize:15,fontWeight:800,letterSpacing:"-.01em",lineHeight:1}}>PipeID</div>
              <Mono c="OD TOOL" s={{fontSize:9,color:"var(--white-40)",letterSpacing:".1em"}}/>
            </div>
          </div>

          {/* Center — retake button when photo is loaded */}
          <div>
            {photo&&<button onClick={retake} className="btn-ghost"
              style={{fontSize:12,padding:"7px 14px"}}>↩ Retake</button>}
          </div>

          {/* Key status */}
          <button onClick={()=>{setKeyDraft(apiKey);setShowKey(true);}} style={{
            display:"flex",alignItems:"center",gap:5,padding:"6px 10px",
            borderRadius:20,border:"1px solid var(--bdr2)",
            color:apiKey?"var(--red)":"var(--white-40)",
            fontSize:11,fontFamily:"'JetBrains Mono',monospace",
            background:apiKey?"rgba(232,25,44,.08)":"transparent",
          }}>
            <div style={{width:5,height:5,borderRadius:"50%",
              background:apiKey?"var(--red)":"var(--white-15)"}}/>
            {apiKey?"AI on":"AI off"}
          </button>
        </div>

        {/* ── MAIN AREA ── */}
        <div style={{flex:1,position:"relative",overflow:"hidden",
          background:"#000",touchAction:"none"}}>

          {/* CAMERA */}
          {!photo&&(
            <>
              <video ref={videoRef} playsInline muted autoPlay
                style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
              <div className="scanfx"/>

              {/* Friendly instruction card */}
              <div style={{position:"absolute",bottom:90,left:16,right:16,
                display:"flex",justifyContent:"center"}}>
                <div className="glass" style={{
                  borderRadius:14,padding:"12px 18px",
                  textAlign:"center",maxWidth:320}}>
                  <div style={{fontSize:13,fontWeight:600,marginBottom:3}}>
                    Place a quarter on the pipe
                  </div>
                  <div style={{fontSize:11,color:"var(--white-40)",lineHeight:1.5}}>
                    Set coin flat against the pipe · shoot straight on · fill the frame
                  </div>
                </div>
              </div>

              {/* Corner brackets */}
              {[{t:16,l:16,bt:1,bl:1},{t:16,r:16,bt:1,br:1},
                {b:100,l:16,bb:1,bl:1},{b:100,r:16,bb:1,br:1}].map((p,i)=>(
                <div key={i} style={{position:"absolute",width:22,height:22,
                  top:p.t,bottom:p.b,left:p.l,right:p.r,
                  borderTop:p.bt?"2px solid var(--white-40)":undefined,
                  borderBottom:p.bb?"2px solid var(--white-40)":undefined,
                  borderLeft:p.bl?"2px solid var(--white-40)":undefined,
                  borderRight:p.br?"2px solid var(--white-40)":undefined,
                  borderRadius:3}}/>
              ))}

              {/* Shutter button */}
              <div style={{position:"absolute",bottom:0,left:0,right:0,
                padding:"0 0 32px",display:"flex",justifyContent:"center",
                background:"linear-gradient(transparent,rgba(0,0,0,.55))"}}>
                <button onClick={capture} style={{
                  width:72,height:72,borderRadius:"50%",
                  background:"transparent",
                  border:"3px solid rgba(255,255,255,.9)",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  transition:"transform .1s",
                }}
                  onTouchStart={e=>e.currentTarget.style.transform="scale(.93)"}
                  onTouchEnd={e=>{e.currentTarget.style.transform="scale(1)";capture();}}>
                  <div style={{width:56,height:56,borderRadius:"50%",background:"#fff"}}/>
                </button>
              </div>
            </>
          )}

          {/* MEASURE CANVAS */}
          {photo&&screen==="scan"&&(
            <>
              <canvas ref={mCvs}
                width={typeof window!=="undefined"?window.innerWidth:375}
                style={{width:"100%",height:"100%",objectFit:"contain",display:"block"}}
                onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
                onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp}/>

              {/* Live OD badge */}
              {diamMm&&(
                <div className="popin glass" style={{
                  position:"absolute",top:12,left:"50%",
                  transform:"translateX(-50%)",
                  borderRadius:14,padding:"10px 20px",
                  textAlign:"center",whiteSpace:"nowrap",
                  borderColor:"rgba(232,25,44,.4)",
                }}>
                  <div style={{fontSize:28,fontWeight:800,color:"var(--red)",lineHeight:1}}>
                    {diamMm.toFixed(1)}
                    <span style={{fontSize:14,fontWeight:500,color:"var(--white-40)",marginLeft:4}}>mm</span>
                  </div>
                  <Mono c={`${(diamMm/25.4).toFixed(3)}"`}
                    s={{fontSize:12,color:"var(--white-40)"}}/>
                  {(()=>{
                    const m=lookupOD(diamMm/25.4)[0];
                    return m&&(
                      <div style={{fontSize:11,color:"var(--white-40)",marginTop:3}}>
                        ≈ {m.nominal} {m.material}
                      </div>
                    );
                  })()}
                </div>
              )}
            </>
          )}

          {/* RESULT OVERLAY */}
          {showResult&&(
            <div style={{position:"absolute",inset:0,display:"flex",
              flexDirection:"column",justifyContent:"flex-end"}}>
              {/* Dim photo behind */}
              {photo&&<img src={photo.dataUrl} alt=""
                style={{position:"absolute",inset:0,width:"100%",height:"100%",
                  objectFit:"cover",filter:"brightness(.3) blur(2px)"}}/>}

              <div className="fadein scroll" style={{
                position:"relative",zIndex:2,
                maxHeight:"75%",
                background:"var(--black)",
                borderRadius:"24px 24px 0 0",
                padding:"8px 20px 24px",
              }}>
                {/* Drag handle */}
                <div style={{width:40,height:4,borderRadius:4,background:"var(--bdr2)",
                  margin:"8px auto 20px"}}/>

                {error&&<div style={{padding:"10px 14px",borderRadius:"var(--r)",
                  background:"rgba(232,25,44,.1)",border:"1px solid rgba(232,25,44,.2)",
                  color:"#ff8080",fontSize:12,lineHeight:1.5,marginBottom:12}}>
                  {error}
                </div>}

                {/* ── OD HERO ── */}
                {diamMm&&(
                  <div style={{marginBottom:16}}>
                    <SectionLabel c="Measured Outside Diameter"/>
                    <div style={{
                      background:"var(--black2)",borderRadius:var_r,
                      border:"1px solid var(--bdr2)",
                      padding:"16px 20px",
                      display:"flex",alignItems:"center",justifyContent:"space-between",
                    }}>
                      <div>
                        <div style={{fontSize:44,fontWeight:800,color:"var(--white)",
                          lineHeight:1,letterSpacing:"-.02em"}}>
                          {diamMm.toFixed(1)}
                          <span style={{fontSize:20,fontWeight:400,
                            color:"var(--white-40)",marginLeft:6}}>mm</span>
                        </div>
                        <Mono c={`${(diamMm/25.4).toFixed(4)} inches`}
                          s={{fontSize:13,color:"var(--white-40)",marginTop:4,display:"block"}}/>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:11,color:"var(--white-40)",marginBottom:4}}>Nominal</div>
                        <div style={{fontSize:28,fontWeight:800,color:"var(--red)"}}>
                          {bestMatch?.nominal||"—"}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── OD MATCHES ── */}
                {result?.matches?.length>0&&(
                  <div style={{marginBottom:16}}>
                    <SectionLabel c="OD Table Match"/>
                    <div style={{background:"var(--black2)",borderRadius:"var(--r)",
                      border:`1px solid ${isHazmat?"rgba(232,25,44,.4)":"var(--bdr2)"}`,
                      overflow:"hidden"}}>
                      {result.matches.map((m,i)=>{
                        const diffMm=diamMm?Math.abs(m.od-(diamMm/25.4))*25.4:null;
                        const diffCol=diffMm<1?"#4ade80":diffMm<2?"#f59e0b":"#ef4444";
                        return(
                          <div key={i} style={{
                            padding:"14px 16px",
                            borderBottom:i<result.matches.length-1?"1px solid var(--bdr)":undefined,
                            background:i===0?"var(--black3)":"var(--black2)",
                          }}>
                            <div style={{display:"flex",alignItems:"center",
                              justifyContent:"space-between",marginBottom:4}}>
                              <div style={{display:"flex",alignItems:"center",gap:8}}>
                                <span style={{fontSize:20,fontWeight:800,
                                  color:i===0?"var(--white)":"var(--white-40)"}}>
                                  {m.nominal}
                                </span>
                                {m.hazmat&&(
                                  <span style={{fontSize:9,padding:"2px 8px",
                                    borderRadius:20,fontFamily:"'JetBrains Mono',monospace",
                                    background:"rgba(232,25,44,.15)",
                                    color:"var(--red)",
                                    border:"1px solid rgba(232,25,44,.3)"}}>
                                    ⚠ HAZMAT
                                  </span>
                                )}
                              </div>
                              {diffMm!==null&&(
                                <Mono c={`Δ ${diffMm.toFixed(1)}mm`}
                                  s={{fontSize:11,color:diffCol}}/>
                              )}
                            </div>
                            <div style={{fontSize:13,color:i===0?"var(--white-80)":"var(--white-40)"}}>
                              {m.material}
                            </div>
                            <Mono c={`Standard OD: ${m.od}" · ${(m.od*25.4).toFixed(1)}mm`}
                              s={{fontSize:11,color:"var(--white-40)",marginTop:3,display:"block"}}/>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Hazmat banner */}
                {isHazmat&&(
                  <div style={{padding:"14px 16px",borderRadius:"var(--r)",
                    background:"rgba(232,25,44,.1)",
                    border:"1.5px solid var(--red)",marginBottom:16}}>
                    <div style={{fontSize:13,fontWeight:700,color:"var(--red)",marginBottom:6}}>
                      ⚠️ Potential Asbestos Cement Pipe
                    </div>
                    <div style={{fontSize:12,color:"rgba(255,150,150,.85)",lineHeight:1.6}}>
                      Do not cut, drill, or disturb. Requires licensed abatement contractor and appropriate PPE. Notify site supervisor before any work.
                    </div>
                  </div>
                )}

                {/* ── AI CONFIRMATION ── */}
                {result?.aiMaterial&&(
                  <div style={{marginBottom:16}}>
                    <SectionLabel c="AI Visual Confirmation"/>
                    <div style={{background:"var(--black2)",borderRadius:"var(--r)",
                      border:"1px solid var(--bdr2)",padding:"14px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",
                        justifyContent:"space-between",marginBottom:6}}>
                        <div>
                          <span style={{fontSize:17,fontWeight:700}}>{result.aiMaterial}</span>
                          {result.aiGrade&&(
                            <span style={{fontSize:14,color:"var(--white-40)",marginLeft:8}}>
                              {result.aiGrade}
                            </span>
                          )}
                        </div>
                        {conf&&(
                          <div style={{
                            background:conf>=80?"rgba(74,222,128,.12)":conf>=55?"rgba(245,158,11,.12)":"rgba(239,68,68,.12)",
                            border:`1px solid ${conf>=80?"rgba(74,222,128,.3)":conf>=55?"rgba(245,158,11,.3)":"rgba(239,68,68,.3)"}`,
                            borderRadius:20,padding:"3px 10px",
                          }}>
                            <Mono c={`${conf}%`} s={{fontSize:11,
                              color:conf>=80?"#4ade80":conf>=55?"#f59e0b":"#f87171"}}/>
                          </div>
                        )}
                      </div>
                      {result.notes&&(
                        <div style={{fontSize:12,color:"var(--white-40)",
                          lineHeight:1.6,borderTop:"1px solid var(--bdr)",
                          paddingTop:8,marginTop:4}}>
                          {result.notes}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {!result?.aiMaterial&&!error&&!apiKey&&(
                  <button onClick={()=>{setKeyDraft("");setShowKey(true);}}
                    style={{width:"100%",padding:"12px 16px",borderRadius:"var(--r)",
                      background:"var(--black2)",border:"1px solid var(--bdr2)",
                      color:"var(--white-40)",fontSize:13,textAlign:"center",
                      marginBottom:16}}>
                    Add API key for AI material confirmation →
                  </button>
                )}

                <button onClick={retake} className="btn-red">
                  Measure another pipe
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── MEASURE CONTROLS (when photo loaded, pre-result) ── */}
        {photo&&screen==="scan"&&(
          <div style={{padding:"14px 16px 12px",background:"var(--black)",
            borderTop:"1px solid var(--bdr)",flexShrink:0}}>
            <div style={{fontSize:12,color:"var(--white-40)",
              textAlign:"center",lineHeight:1.6,marginBottom:12}}>
              {!diamMm
                ? "White line → quarter edges   ·   Red line → pipe outside edges"
                : `OD: ${diamMm.toFixed(1)}mm · ${(diamMm/25.4).toFixed(3)}" — adjust if needed`
              }
            </div>
            <button onClick={identify} disabled={loading} className="btn-red"
              style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
              {loading
                ? <><div style={{width:18,height:18,borderRadius:"50%",
                    border:"2px solid rgba(255,255,255,.3)",borderTopColor:"#fff",
                    animation:"spin .7s linear infinite"}}/>
                  Identifying…</>
                : diamMm ? "Identify this pipe →" : "Identify without measurement →"
              }
            </button>
          </div>
        )}

        <TabBar active={screen==="result"?"scan":screen}/>
      </div>
    );
  }

  /* ══ REFERENCE SCREEN ══════════════════════════════════════ */
  if(screen==="reference") return(
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:"var(--black)"}}>
      <style>{CSS}</style>
      {showKey&&<KeyModal/>}
      <Header title="OD Reference"
        left={<div/>}
        right={<button onClick={()=>{setKeyDraft(apiKey);setShowKey(true);}}
          style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",
            color:apiKey?"var(--red)":"var(--white-40)",
            padding:"5px 10px",borderRadius:20,
            border:"1px solid var(--bdr2)",
            background:apiKey?"rgba(232,25,44,.08)":"none"}}>
          {apiKey?"AI on":"AI off"}
        </button>}
      />

      <div className="scroll" style={{flex:1,padding:"16px 16px 24px"}}>
        {/* Quarter reference callout */}
        <div style={{background:"var(--black2)",borderRadius:"var(--r)",
          border:"1px solid var(--bdr2)",padding:"14px 16px",marginBottom:20,
          display:"flex",gap:14,alignItems:"center"}}>
          <div style={{width:40,height:40,borderRadius:"50%",
            background:"var(--black3)",border:"2px solid var(--bdr2)",
            display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
            fontSize:20}}>
            🪙
          </div>
          <div>
            <div style={{fontSize:13,fontWeight:600,marginBottom:2}}>US Quarter = 24.26mm</div>
            <div style={{fontSize:11,color:"var(--white-40)",lineHeight:1.5}}>
              Place flat on pipe · shoot straight on · drag white line to coin edges · red line to pipe edges
            </div>
          </div>
        </div>

        <SectionLabel c="All known pipe ODs"/>

        {/* Table */}
        <div style={{background:"var(--black2)",borderRadius:"var(--r)",
          border:"1px solid var(--bdr2)",overflow:"hidden"}}>

          {/* Header row */}
          <div style={{display:"grid",gridTemplateColumns:"56px 1fr 80px",
            padding:"10px 14px",background:"var(--black3)",
            borderBottom:"1px solid var(--bdr)"}}>
            {["Nom.","Material","OD"].map(h=>(
              <Mono key={h} c={h} s={{fontSize:9,color:"var(--white-40)",
                letterSpacing:".08em",textTransform:"uppercase"}}/>
            ))}
          </div>

          {[...OD_TABLE].sort((a,b)=>a.od-b.od).map((entry,i)=>(
            <div key={i} style={{
              display:"grid",gridTemplateColumns:"56px 1fr 80px",
              padding:"11px 14px",
              borderBottom:i<OD_TABLE.length-1?"1px solid var(--bdr)":undefined,
              background:entry.hazmat?"rgba(232,25,44,.04)":i%2===0?"var(--black2)":"var(--black2)",
              alignItems:"center",
            }}>
              <span style={{fontSize:14,fontWeight:700,color:"var(--white)"}}>{entry.nominal}</span>
              <div>
                <span style={{fontSize:12,color:entry.hazmat?"rgba(255,120,120,.9)":"var(--white-80)"}}>
                  {entry.material}
                </span>
                {entry.hazmat&&<span style={{marginLeft:6,fontSize:9,
                  color:"var(--red)"}}>⚠</span>}
              </div>
              <div style={{textAlign:"right"}}>
                <Mono c={`${(entry.od*25.4).toFixed(1)}`}
                  s={{fontSize:13,fontWeight:600,color:"var(--red)"}}/>
                <Mono c="mm" s={{fontSize:10,color:"var(--white-40)",marginLeft:2}}/>
                <Mono c={`${entry.od}"`}
                  s={{fontSize:10,color:"var(--white-40)",display:"block"}}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      <TabBar active="reference"/>
    </div>
  );

  /* ══ HISTORY SCREEN ════════════════════════════════════════ */
  if(screen==="history") return(
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:"var(--black)"}}>
      <style>{CSS}</style>
      {showKey&&<KeyModal/>}
      <Header title="History"
        left={<div/>}
        right={history.length>0&&(
          <button onClick={()=>{if(window.confirm("Clear all history?")){
            localStorage.removeItem("pid_h");setHistory([]);}}}
            style={{color:"rgba(232,25,44,.7)",fontSize:12,
              fontFamily:"'JetBrains Mono',monospace"}}>Clear</button>
        )}
      />

      <div className="scroll" style={{flex:1}}>
        {history.length===0&&(
          <div style={{padding:60,textAlign:"center"}}>
            <div style={{fontSize:32,marginBottom:12}}>📏</div>
            <div style={{fontSize:15,fontWeight:600,marginBottom:6}}>No scans yet</div>
            <div style={{fontSize:13,color:"var(--white-40)"}}>
              Your pipe measurements will appear here
            </div>
          </div>
        )}
        {history.map((h,i)=>(
          <div key={h.id} style={{
            display:"flex",alignItems:"center",gap:14,
            padding:"14px 20px",
            borderBottom:"1px solid var(--bdr)",
          }}>
            <div style={{width:52,height:52,borderRadius:10,overflow:"hidden",
              border:"1px solid var(--bdr2)",flexShrink:0,background:"var(--black3)"}}>
              {h.thumb&&<img src={h.thumb} alt=""
                style={{width:"100%",height:"100%",objectFit:"cover"}}/>}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:14,fontWeight:600,marginBottom:3,
                whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
                {h.material}
              </div>
              <Mono c={`${h.nominal} · ${h.od_mm}mm / ${h.od_in}"`}
                s={{fontSize:11,color:"var(--white-40)"}}/>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:18,fontWeight:800,color:"var(--red)",lineHeight:1}}>
                {h.nominal}
              </div>
              <Mono c={new Date(h.ts).toLocaleDateString()}
                s={{fontSize:10,color:"var(--white-40)",marginTop:3,display:"block"}}/>
            </div>
          </div>
        ))}
      </div>

      <TabBar active="history"/>
    </div>
  );

  return null;
}

/* ─── Icon components ────────────────────────────────────────── */
const var_r = "var(--r)";

function PipeIcon() {
  return(
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="white" strokeWidth="2.5" strokeLinecap="round">
      <path d="M6 12h12M6 8h12M6 16h12"/>
      <rect x="2" y="6" width="4" height="12" rx="1"/>
      <rect x="18" y="6" width="4" height="12" rx="1"/>
    </svg>
  );
}
function ScanIcon({active}) {
  return(
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke={active?"white":"rgba(255,255,255,.4)"} strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7"/>
      <path d="M16.5 16.5L21 21"/>
      <path d="M8 11h6M11 8v6"/>
    </svg>
  );
}
function TableIcon({active}) {
  return(
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke={active?"white":"rgba(255,255,255,.4)"} strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <path d="M3 9h18M3 15h18M9 3v18"/>
    </svg>
  );
}
function HistoryIcon({active}) {
  return(
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke={active?"white":"rgba(255,255,255,.4)"} strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 7v5l3 3"/>
    </svg>
  );
}
