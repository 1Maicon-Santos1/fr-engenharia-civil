"use client";
import { useEffect, useState } from "react";

const key = "fr-visitas-20261217";
const event = "frengenharia:preferencias";
type Choice = { analytics: boolean; ads: boolean; expires: number };
const none = { analytics: false, ads: false, expires: 0 };
function read(): Choice {
  if (typeof window === "undefined") return none;
  try {
    if(sessionStorage.getItem(key+":deny")==="1")return none;
    const value = JSON.parse(localStorage.getItem(key) || "null");
    if (Number.isSafeInteger(value?.expires) && value.expires > Date.now() && value.expires <= Date.now()+15552000000 && typeof value.analytics === "boolean" && typeof value.ads === "boolean") {
      if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return {...none,expires:value.expires};
      return value;
    }
  } catch { /* no browser storage means no measurement */ }
  return none;
}
export const hasPurpose = (purpose: "analytics" | "ads") => read()[purpose];
export function usePrivacy(){
  const [choice,setChoice] = useState<Choice>(none);
  useEffect(()=>{
    function sync(){setChoice(read())}
    function storage(e:StorageEvent){if(e.key===key||e.key===null)window.location.reload()}
    function resume(e:PageTransitionEvent){if(e.persisted)sync()}
    window.addEventListener("pageshow",resume);
    sync();
    window.addEventListener(event,sync);
    window.addEventListener("storage",storage);
    return ()=>{window.removeEventListener("pageshow",resume);window.removeEventListener(event,sync);window.removeEventListener("storage",storage)};
  },[]);
  return choice;
}
export function PrivacyPreferences(){
  const [ready,setReady]=useState(false);
  const [open,setOpen]=useState(false);
  const [settings,setSettings]=useState(false);
  const [analytics,setAnalytics]=useState(false);

  useEffect(()=>{
    const c=read();
    setAnalytics(c.analytics);
    setOpen(!c.expires);setReady(true);
  },[]);
  function choose(stats:boolean,marketing:boolean){
    const before=read(), data={analytics:stats,ads:marketing,expires:Date.now()+15552000000};
    try { localStorage.setItem(key,JSON.stringify(data)); sessionStorage.removeItem(key+":deny") }
    catch {
      try { localStorage.removeItem(key) } catch {}
      try { sessionStorage.setItem(key+":deny","1") } catch {}
    }
    const next=read();
    setAnalytics(next.analytics);setSettings(false);setOpen(false);
    window.dispatchEvent(new Event(event));
    if(!next.ads || !next.analytics) {
      for(const pair of document.cookie.split(";")){
        const name=pair.split("=")[0].trim();
        if((!next.ads&&/^(_fbp|_fbc|_gcl_)/.test(name))||(!next.analytics&&/^(_ga|_gid)/.test(name))){
          for(const d of ["",location.hostname,location.hostname.replace(/^www[.]/,"")]){
            try{ document.cookie=name+"=; Path=/; Max-Age=0; SameSite=Lax; Secure"+(d?"; Domain="+d:""); }catch{}
          }
        }
      }
    }
    if((before.analytics&&!next.analytics)||(before.ads&&!next.ads))window.location.reload();
  }
  if(!ready)return null;
  const button={padding:"9px 13px",border:"1px solid #a2adaa",borderRadius:8,color:"#123735",font:"inherit",fontWeight:600,background:"white",cursor:"pointer"};
  return open? <aside aria-label="Preferências de privacidade" style={{position:"fixed",bottom:12,left:12,width:"min(440px, calc(100vw - 24px))",padding:"18px",zIndex:2147483000,boxShadow:"0 8px 38px #0003",borderRadius:14,background:"white",color:"#183433",font:"14px/1.5 system-ui",maxHeight:"76dvh",overflowY:"auto"}}>
    <strong>Suas preferências de privacidade</strong>
    <p style={{margin:"9px 0",color:"inherit"}}>A escolha é opcional. Podemos registrar a origem de suas visitas para medir campanhas? Sua escolha fica salva neste navegador por até 180 dias. <a style={{color:"inherit",textDecoration:"underline"}} href="/privacidade.html">Privacidade e direitos</a></p>
    {settings && <div style={{display:"grid",gap:8,marginBottom:12}}>
      <label><input type="checkbox" checked={analytics} onChange={e=>setAnalytics(e.target.checked)} /> Estatísticas de visitas</label>

    </div>}
    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      <button type="button" style={button} onClick={()=>choose(false,false)}>Recusar</button>
      <button type="button" style={button} onClick={()=>choose(true,false)}>Aceitar</button>
      {settings?<button type="button" style={button} onClick={()=>choose(analytics,false)}>Salvar escolha</button>:<button type="button" style={button} onClick={()=>setSettings(true)}>Personalizar</button>}
    </div>
  </aside> : <button type="button" onClick={()=>{setOpen(true);setSettings(true)}} style={{...button,margin:"10px 16px",padding:"6px 12px",font:"13px system-ui"}}>Preferências de cookies</button>
}
