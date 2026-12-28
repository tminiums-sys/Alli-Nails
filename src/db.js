import {createClient} from '@supabase/supabase-js'
import base from './config'
const {VITE_SUPABASE_URL:url,VITE_SUPABASE_ANON_KEY:key,VITE_ADMIN_PIN:pin='1234'}=import.meta.env
const sb=url&&key?createClient(url,key):null
export const isLocal=!sb
const rpc=async(f,a)=>{const {data,error}=await sb.rpc(f,a);if(error)throw new Error(error.message);return data}
const read=()=>JSON.parse(localStorage.getItem('db')||'{"clients":[],"config":{}}')
const save=d=>localStorage.setItem('db',JSON.stringify(d))

export async function getConfig(){return {...base,...(sb?await rpc('get_config'):read().config)}}
export async function getCard(id){return sb?rpc('get_card',{p_id:id}):read().clients.find(c=>c.id===id)||null}
export async function register(f){
  if(sb)return rpc('register',{p_name:f.name,p_phone:f.phone,p_day:f.day,p_month:f.month})
  const d=read()
  if(d.clients.some(c=>c.phone===f.phone))throw new Error('Ese número ya tiene tarjeta. Pide tu enlace en mostrador.')
  const c={...f,id:crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),stamps:0,visits:[],created_at:new Date().toISOString()}
  d.clients.push(c);save(d);return c
}
export async function admin(p,action,data={}){
  if(sb)return rpc('admin',{p_pin:p,p_action:action,p_data:data})
  if(p!==pin)throw new Error('PIN incorrecto')
  const d=read(),c=d.clients.find(x=>x.id===data.id),total={...base,...d.config}.sellos
  const log=type=>c.visits.unshift({at:new Date().toISOString(),type})
  if(action==='stamp'){if(c.stamps>=total)throw new Error('Tarjeta llena: canjea el premio');c.stamps++;log('sello')}
  if(action==='redeem'){if(c.stamps<total)throw new Error('Aún no está completa');c.stamps=0;log('canje')}
  if(action==='edit'){if(d.clients.some(x=>x.id!==c.id&&x.phone===data.phone))throw new Error('Teléfono repetido');Object.assign(c,data)}
  if(action==='config')d.config=data
  save(d);return d.clientsif(action==='delete'){const i=d.clients.findIndex(x=>x.id===data.id);if(i===-1)throw new Error('Clienta no encontrada');d.clients.splice(i,1);save(d);return d.clients}
}
