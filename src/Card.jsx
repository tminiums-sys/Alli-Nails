import {useEffect,useState} from 'react'
import QR from 'qrcode'
import {getCard,register} from './db'
export const Code=({value,className})=>{const [src,set]=useState();useEffect(()=>{QR.toDataURL(value,{width:600,margin:2}).then(set)},[value]);return <img src={src} alt="Código QR" className={className}/>}
export const phoneFmt=(v,cc)=>{const n=v.replace(/\D/g,'');return n.length===8?cc+n:n}
const Heart=()=><svg viewBox="0 0 24 24" className="w-3/5" fill="currentColor"><path d="M12 21C5 15.500 2 12 2 8.500 2 5.500 4.300 3.500 7 3.500c2 0 3.800 1 5 3 1.200-2 3-3 5-3 2.700 0 5 2 5 5 0 3.500-3 7-10 12.500z"/></svg>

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
  if(!id)return <form onSubmit={submit} className="box space-y-3 mt-6">
    <h1 className="script text-5xl text-center" style={{color:cfg.color}}>{cfg.salon}</h1>
    <p className="text-center">✿ Crea tu tarjeta ✿<br/> Al juntar {cfg.sellos} sellos: <b>{cfg.premio}</b>.</p>
    <input name="name" required maxLength="60" placeholder="Tu nombre" autoComplete="name"/>
    <input name="phone" required type="tel" placeholder="WhatsApp (8 dígitos)" autoComplete="tel"/>
    <p className="text-sm">Tu cumpleaños</p>
    <div className="flex gap-2"><input name="day" required type="number" min="1" max="31" placeholder="Día"/><input name="month" required type="number" min="1" max="12" placeholder="Mes"/></div>
    {err&&<p className="text-red-700">{err}</p>}
    <button disabled={busy} className="btn w-full">Crear mi tarjeta</button>
  </form>
  if(!c)return <p>{err||'Cargando tu tarjeta…'}</p>
  const install=()=>window.installEvt?window.installEvt.prompt():setHelp(true)
  return <div className="space-y-4">
    <section className="wallet">
      <div className="flex justify-between items-center"><h1 className="script text-4xl">{cfg.salon}</h1><b>{c.stamps} de {cfg.sellos}</b></div>
      <div className="grid grid-cols-4 gap-3 my-5">{Array.from({length:cfg.sellos},(_,i)=>
        <div key={i} className={'aspect-square rounded-full grid place-items-center '+(i<c.stamps?'bg-white':'border-2 border-dashed border-white/60')} style={{color:cfg.color}}>
          {i<c.stamps?<Heart/>:<span className="text-white">{i+1}</span>}</div>)}</div>
      <div className="flex justify-between gap-3 text-sm mb-4"><div>Premio<br/><b>{cfg.premio}</b></div><div className="text-right">Clienta<br/><b>{c.name}</b></div></div>
      {c.stamps>=cfg.sellos&&<p className="bg-white text-black rounded-xl p-2 mb-3 text-center font-semibold">¡Premio listo! Muéstralo en mostrador</p>}
      <Code value={c.id} className="w-40 mx-auto rounded-xl"/>
    </section>
    <button onClick={install} className="btn w-full">Agregar a pantalla de inicio</button>
    {help&&<p className="box text-sm">En iPhone: abre en Safari, toca Compartir y luego “Agregar a inicio”. En Android: menú ⋮ y “Agregar a pantalla principal”.</p>}
    <section className="box"><h2 className="font-semibold">Tus visitas</h2>
      {c.visits.length?c.visits.map((v,i)=><p key={i} className="flex justify-between border-t py-1 text-sm"><span>{new Date(v.at).toLocaleDateString('es')}</span><span>{v.type==='canje'?'Premio canjeado':'Sello'}</span></p>):<p className="text-sm">Tu primer sello aparecerá aquí.</p>}
    </section>
  </div>
}
