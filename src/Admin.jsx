import {useEffect,useRef,useState} from 'react'
import QrScanner from 'qr-scanner'
import {admin,isLocal} from './db'
import {Code,phoneFmt} from './Card'
const DAY=864e5,midnight=d=>new Date(new Date(d).setHours(0,0,0,0))
const away=c=>Math.round((midnight(Date.now())-midnight(c.visits[0]?.at||c.created_at))/DAY)
const toBday=c=>{const t=midnight(Date.now());let b=new Date(t.getFullYear(),c.month-1,c.day);if(b<t)b.setFullYear(t.getFullYear()+1);return Math.round((b-t)/DAY)}

function Scanner({onRead}){
  const v=useRef(),[err,setErr]=useState('')
  useEffect(()=>{const s=new QrScanner(v.current,r=>onRead(r.data),{returnDetailedScanResult:true,highlightScanRegion:true});s.start().catch(()=>setErr('No se pudo abrir la cámara. Revisa el permiso.'));return()=>s.destroy()},[])
  return <><video ref={v} className="w-full rounded-2xl"/>{err}</>
}

export default function Admin({cfg,reload}){
  const [pin,setPin]=useState(''),[list,setList]=useState(),[tab,setTab]=useState('Clientas')
  const [q,setQ]=useState(''),[sel,setSel]=useState(),[scan,setScan]=useState(false),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
  const run=async(action,data,ok='')=>{setBusy(true);try{setList(await admin(pin,action,data));setMsg(ok);return true}catch(e){setMsg(e.message);return false}finally{setBusy(false)}}
  useEffect(()=>{if(!list)return;const t=setInterval(()=>admin(pin,'list').then(setList).catch(()=>{}),30000);return()=>clearInterval(t)},[!!list])
  if(!list)return <form className="box space-y-3 mt-10" onSubmit={e=>{e.preventDefault();run('list')}}>
    <h1 className="text-xl font-bold">Panel de {cfg.salon}</h1>
    <input type="password" inputMode="numeric" placeholder="PIN" value={pin} onChange={e=>setPin(e.target.value)}/>
    <button disabled={busy} className="btn w-full">Entrar</button><p>{msg}</p></form>
  const c=list.find(x=>x.id===sel)
  const wa=(x,t)=>`https://wa.me/${x.phone}?text=${encodeURIComponent(t.replaceAll('{nombre}',x.name.split(' ')[0]).replaceAll('{salon}',cfg.salon).replaceAll('{premio}',cfg.premio))}`
  const Send=({x,t,label='Enviar WhatsApp'})=><a className="alt border text-sm whitespace-nowrap" target="_blank" rel="noreferrer" href={wa(x,t)}>{label}</a>
  const open=id=>{setSel(id);setTab('Clientas');setMsg('')}
  const Row=({x,note,t})=><div className="flex justify-between items-center gap-2 border-t py-2"><button className="text-left" onClick={()=>open(x.id)}><b>{x.name}</b><br/><small>{note}</small></button>{t&&<Send x={x} t={t}/>}</div>
  const bdays=list.filter(x=>toBday(x)<7).sort((a,b)=>toBday(a)-toBday(b))
  const late=list.filter(x=>away(x)>=cfg.diasRelleno).sort((a,b)=>away(b)-away(a))
  const found=list.filter(x=>x.name.toLowerCase().includes(q.toLowerCase())||(/\d/.test(q)&&x.phone.includes(q.replace(/\D/g,''))))
  function edit(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target))
    run('edit',{id:c.id,name:f.name,phone:phoneFmt(f.phone,cfg.codigoPais),day:+f.day,month:+f.month},'Datos guardados')}
  async function del(c) {
  if (!window.confirm(`¿Eliminar a ${c.name}?`)) return;
  if (await run('delete', { id: c.id })) {
    if (sel === c.id) setSel('');
    run('list');
  }
}
  async function config(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target))
    if(await run('config',{...f,sellos:Math.min(20,Math.max(1,+f.sellos)),diasRelleno:+f.diasRelleno},'Ajustes guardados'))reload()}
  const labels={salon:'Nombre del salón',color:'Color principal',sellos:'Cantidad de sellos',premio:'Premio',diasRelleno:'Días para recordar relleno',codigoPais:'Código de país',msgRelleno:'Mensaje de relleno',msgCumple:'Mensaje de cumpleaños'}
  return <div className="space-y-3">
    {isLocal&&<p className="box text-sm">Modo local: los datos solo existen en este dispositivo.</p>}
    <nav className="flex gap-2">{['Clientas','Recordatorios','Ajustes'].map(t=><button key={t} className={tab===t?'btn text-sm':'alt text-sm'} onClick={()=>{setTab(t);setMsg('');setScan(false)}}>{t}</button>)}</nav>
    {msg&&<p role="status" className="box font-semibold">{msg}</p>}
    {tab==='Clientas'&&<>
      <button className="btn w-full" onClick={()=>setScan(!scan)}>{scan?'Cerrar cámara':'Escanear QR'}</button>
      {scan&&<Scanner onRead={id=>{if(list.some(x=>x.id===id)){setScan(false);open(id)}else{setMsg('QR no reconocido; actualizando lista');run('list')}}}/>}
      <input placeholder="Buscar por nombre o teléfono" value={q} onChange={e=>{setQ(e.target.value);setSel(null)}}/>
      {c?<div className="box space-y-3" key={c.id}>
        <h2 className="text-xl font-bold">{c.name}: {c.stamps}/{cfg.sellos}</h2>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={busy||c.stamps>=cfg.sellos} onClick={()=>run('stamp',{id:c.id},'Sello agregado')}>+1 Sello</button>
          <button className="btn" disabled={busy||c.stamps<cfg.sellos} onClick={()=>confirm('¿Canjear el premio y reiniciar?')&&run('redeem',{id:c.id},'Premio canjeado')}>Canjear premio</button>
          <Send x={c} t={`Hola {nombre}, esta es tu tarjeta de {salon}: ${location.origin}/?c=${c.id}`} label="Enviar su tarjeta"/><Send x={c} t={`Hola {nombre}, esta es tu tarjeta de {salon}: ${location.origin}?c=${c.id}`} label="Enviar su tarjeta"/>
      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={() => del(c)}
      >
        Eliminar clienta
      </button>
    </div>
        </div>
        <form onSubmit={edit} className="space-y-2">
          <input name="name" required defaultValue={c.name}/><input name="phone" required defaultValue={c.phone}/>
          <div className="flex gap-2"><input name="day" type="number" min="1" max="31" defaultValue={c.day}/><input name="month" type="number" min="1" max="12" defaultValue={c.month}/></div>
          <button className="alt border">Guardar cambios</button></form>
      </div>:<div className="box">{found.slice(0,50).map(x=><Row key={x.id} x={x} note={`${x.phone}, ${x.stamps}/${cfg.sellos}`}/>)}{!found.length&&'Sin resultados'}</div>}
    </>}
    {tab==='Recordatorios'&&<>
      <section className="box"><h2 className="font-bold">Cumpleaños de los próximos 7 días</h2>{bdays.map(x=><Row key={x.id} x={x} t={cfg.msgCumple} note={toBday(x)?`${x.day}/${x.month}`:'¡Hoy!'}/>)}{!bdays.length&&'Nadie por ahora'}</section>
      <section className="box"><h2 className="font-bold">Toca relleno</h2>{late.map(x=><Row key={x.id} x={x} t={cfg.msgRelleno} note={`${away(x)} días sin venir`}/>)}{!late.length&&'Todas al día'}</section>
    </>}
    {tab==='Ajustes'&&<>
      <form onSubmit={config} className="box space-y-2">{Object.entries(labels).map(([k,l])=><label key={k} className="block text-sm">{l}
        {k.startsWith('msg')?<textarea name={k} rows="3" defaultValue={cfg[k]}/>:<input name={k} required type={k==='color'?'color':['sellos','diasRelleno'].includes(k)?'number':'text'} className={k==='color'?'h-12':''} defaultValue={cfg[k]}/>}</label>)}
        <button className="btn w-full">Guardar ajustes</button></form>
      <section className="box text-center"><h2 className="font-bold">QR de mostrador</h2><p>{cfg.salon}: escanea y junta sellos</p><Code value={location.origin} className="mx-auto w-64"/><p className="text-xs">{location.origin}<br/>Mantén presionada la imagen para guardarla.</p></section>
    </>}
  </div>
}
