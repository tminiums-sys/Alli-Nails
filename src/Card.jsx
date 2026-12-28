import {useEffect,useState} from 'react'
import QR from 'qrcode'
import {getCard,register} from './db'
export const Code=({value,className})=>{const [src,set]=useState();useEffect(()=>{QR.toDataURL(value,{width:600,margin:2}).then(set)},[value]);return <img src={src} alt="Código QR" className={className}/>}
export const phoneFmt=(v,cc)=>{const n=v.replace(/\D/g,'');return n.length===8?cc+n:n}
const Heart=()=><svg viewBox="0 0 24 24" className="w-3/5" fill="currentColor"><path d="M12 21C5 15.500 2 12 2 8.500 2 5.500 4.300 3.500 7 3.500c2 0 3.800 1 5 3 1.200-2 3-3 5-3 2.700 0 5 2 5 5 0 3.500-3 7-10 12.500z"/></svg>

const Deco=()=><div className="deco" aria-hidden="true">{['🌸','💗','✨','🎀','🌷','💅','✨','🌸','💗','🎀'].map((e,i)=>
  <span key={i} style={{left:(i*10+3)+'%',animationDelay:(-i*2.3)+'s',animationDuration:(13+i%4*3)+'s'}}>{e}</span>)}</div>
function Splash({name}){
  const [on,set]=useState(true)
  useEffect(()=>{const t=setTimeout(()=>set(false),2800);return()=>clearTimeout(t)},[])
  if(!on)return null
  return <div className="splash" onClick={()=>set(false)}>
    {Array.from({length:18},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:(i%6*.18)+'s'}}>{i%3?'🌸':'💗'}</i>)}
    <div className="pop"><div className="beat">💅</div><h1 className="script text-6xl">{name}</h1><p>✨ Bienvenida, bonita ✨</p></div>
  </div>
}
const Polish=()=><svg viewBox="0 0 120 110" className="w-32 mx-auto float" aria-hidden="true">
  <rect x="49" y="6" width="22" height="42" rx="8" fill="#5b1a46"/><rect x="33" y="44" width="54" height="60" rx="20" fill="var(--c)"/>
  <rect x="42" y="54" width="9" height="34" rx="4.5" fill="#fff" opacity=".55"/>
  <path d="M60 85c-18-11-12-25 0-15 12-10 18 4 0 15z" fill="#ffd3e4"/><text x="8" y="40" fontSize="20">✨</text><text x="94" y="80" fontSize="18">🌸</text></svg>

export default function Card({cfg}){
  const [id,setId]=useState(new URLSearchParams(location.search).get('c')||localStorage.getItem('cardId'))
  const [c,setC]=useState(),[err,setErr]=useState(''),[help,setHelp]=useState(false),[busy,setBusy]=useState(false)
  useEffect(()=>{
    if(!id)return
    localStorage.setItem('cardId',id);history.replaceState(null,'','/?c='+id)
    const load=()=>getCard(id).then(d=>{if(d){setC(d);setErr('')}else{localStorage.removeItem('cardId');history.replaceState(null,'','/');setId(null)}}).catch(e=>setErr(e.message))
    load();const t=setInterval(load,10000);return()=>clearInterval(t)
  },[id])
  async function submit(e){
    e.preventDefault();setErr('');setBusy(true)
    const f=Object.fromEntries(new FormData(e.target)),day=+f.day,month=+f.month,phone=phoneFmt(f.phone,cfg.codigoPais)
    try{
      if(phone.length<10)throw new Error('Revisa el número de WhatsApp')
      if(new Date(2024,month-1,day).getMonth()!==month-1)throw new Error('Esa fecha no existe')
      const n=await register({name:f.name.trim(),phone,day,month});setC(n);setId(n.id)
    }catch(x){setErr(x.message)}
    setBusy(false)
  }
  const wrap=x=><><Splash name={cfg.salon}/><Deco/><div className="relative space-y-4">{x}</div></>
  if(!id)return wrap(<form onSubmit={submit} className="box rise space-y-3 mt-4 text-center">
    <Polish/>
    <h1 className="script text-5xl" style={{color:cfg.color}}>{cfg.salon}</h1>
    <p>Crea tu tarjeta en segundos 🎀<br/>Junta {cfg.sellos} corazones y gana <b>{cfg.premio}</b> 💝</p>
    <input name="name" required maxLength="60" placeholder="🌷 Tu nombre" autoComplete="name"/>
    <input name="phone" required type="tel" placeholder="📱 WhatsApp (8 dígitos)" autoComplete="tel"/>
    <p className="text-sm">🎂 Tu cumpleaños</p>
    <div className="flex gap-2"><input name="day" required type="number" min="1" max="31" placeholder="Día"/><input name="month" required type="number" min="1" max="12" placeholder="Mes"/></div>
    {err&&<p className="text-red-700">{err}</p>}
    <button disabled={busy} className="btn w-full">✨ Crear mi tarjeta ✨</button>
  </form>)
  if(!c)return wrap(<p className="box text-center">{err||'Preparando tu tarjeta… 💗'}</p>)
  const install=()=>window.installEvt?window.installEvt.prompt():setHelp(true)
  const left=Math.max(0,cfg.sellos-c.stamps)
  return wrap(<>
    <p className="rise text-center font-semibold">Hola, {c.name.split(' ')[0]} 🌸</p>
    <section className="wallet rise">
      <div className="flex justify-between items-center gap-2"><h1 className="script text-4xl">{cfg.salon} 🎀</h1><b className="chip">{c.stamps} de {cfg.sellos}</b></div>
      <div className="grid grid-cols-4 gap-3 my-5">{Array.from({length:cfg.sellos},(_,i)=>
        <div key={i} className={'stamp '+(i<c.stamps?'full':'')} style={{animationDelay:(3+i*.12)+'s'}}>
          {i<c.stamps?<Heart/>:i===cfg.sellos-1?'🎁':i+1}</div>)}</div>
      <div className="bar"><span style={{width:Math.min(100,c.stamps/cfg.sellos*100)+'%'}}/></div>
      <p className="text-center my-3 font-semibold">{left?`Te ${left===1?'falta 1 corazón':`faltan ${left} corazones`} para: ${cfg.premio} 💝`:'🎉 ¡Premio listo! Muéstralo en mostrador 🎉'}</p>
      <div className="bg-white rounded-3xl p-2 w-44 mx-auto"><Code value={c.id} className="rounded-2xl"/></div>
      <p className="text-center text-sm mt-2">Muestra tu código al llegar ✨</p>
    </section>
    <button onClick={install} className="btn w-full">📲 Agregar a pantalla de inicio</button>
    {help&&<p className="box text-sm">En iPhone: abre en Safari, toca Compartir y luego “Agregar a inicio”. En Android: menú ⋮ y “Agregar a pantalla principal”.</p>}
    <section className="box rise"><h2 className="script text-3xl" style={{color:cfg.color}}>Tus visitas</h2>
      {c.visits.length?c.visits.map((v,i)=><p key={i} className="flex justify-between border-t border-pink-200 py-2 text-sm"><span>{v.type==='canje'?'🎁 Premio canjeado':'💗 Sello'}</span><span>{new Date(v.at).toLocaleDateString('es')}</span></p>):<p className="text-sm">Tu primer corazón aparecerá aquí 🌷</p>}
    </section>
  </>)
}
