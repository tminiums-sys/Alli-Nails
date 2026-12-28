import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import Card from './Card'
import Admin from './Admin'
import {getConfig} from './db'
import './index.css'
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.installEvt=e})
// iPhone: sin manifest, el icono guarda la URL con ?c= y conserva la tarjeta
if(/iphone|ipad/i.test(navigator.userAgent))document.querySelector('[rel=manifest]')?.remove()
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js')
function App(){
  const [cfg,setCfg]=useState(),[err,setErr]=useState('')
  const load=()=>getConfig().then(c=>{document.title=c.salon;setCfg(c)}).catch(e=>setErr(e.message))
  useEffect(()=>{load()},[])
  if(!cfg)return <p className="p-8">{err?'No se pudo conectar: '+err:'Cargando…'}</p>
  const Page=location.pathname.startsWith('/admin')?Admin:Card
  return <main className="mx-auto max-w-md p-4" style={{'--c':cfg.color}}><Page cfg={cfg} reload={load}/></main>
}
createRoot(document.getElementById('root')).render(<App/>)
