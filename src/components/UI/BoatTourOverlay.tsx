import { useEffect, useRef, useState } from 'react'
import { useBoatTour } from '@/hooks/useBoatTour'
import { useExploration } from '@/hooks/useExploration'
import { useStore } from '@/hooks/useStore'
import { internship } from '@/data/projects'

export function startBoatRide(){
 if(useBoatTour.getState().open)return
 const s=useExploration.getState()
 if(s.spot!=='boat'||s.stage!=='active')s.begin('boat')
 useStore.setState({section:'home',panelOpen:false})
 useBoatTour.getState().start(useStore.getState().reduceMotion)
}
export function BoatTourOverlay(){
 const {open,phase,progress,paused,ending}=useBoatTour(),section=useStore(s=>s.section),status=useStore(s=>s.sceneStatus)
 const [page,setPage]=useState(0),[hidden,setHidden]=useState(false),ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(section==='internship'&&status==='ready')startBoatRide()},[section,status])
 useEffect(()=>{
  if(!open)return
  setPage(0);setHidden(false)
  const previous=document.activeElement as HTMLElement|null
  const timer=window.setTimeout(()=>ref.current?.querySelector<HTMLButtonElement>('button')?.focus(),0)
  const key=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();const s=useBoatTour.getState();if(s.phase==='complete'||s.phase==='boarding'){s.reset();useExploration.getState().begin('boat')}else s.finish()}
   if(e.key==='Tab'){const buttons=Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')??[]);if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0]?.focus()}}
  }
  window.addEventListener('keydown',key,true)
  return()=>{clearTimeout(timer);window.removeEventListener('keydown',key,true);previous?.focus()}
 },[open])
 useEffect(()=>{if(open)ref.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()},[hidden,open,phase])
 if(!open)return null
 const p=internship.projects[page]
 const close=()=>{if(phase==='complete'||phase==='boarding'){useBoatTour.getState().reset();useExploration.getState().begin('boat')}else useBoatTour.getState().finish()}
 return <div className="boat-tour-overlay" ref={ref} role="dialog" aria-modal="true" aria-label="乘船环岛与实习经历" onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
  {!hidden&&phase!=='boarding'&&<section className="boat-story"><div className="boat-story-heading"><small>海风中的实习手记</small><button onClick={()=>setHidden(true)}>收起，看风景</button></div>
   <h2>{internship.company}</h2><p className="boat-role">{internship.role} · {internship.period}</p>
   <div className="boat-story-scroll" key={page}><h3>{p.title}</h3><p className="boat-subtitle">{p.subtitle}</p><p>{p.description}</p><ul>{p.stack.map(t=><li key={t}>{t}</li>)}</ul></div>
   <nav aria-label="实习项目"><button disabled={page===0} onClick={()=>setPage(page-1)}>上一段</button><span>{page+1} / {internship.projects.length}</span><button disabled={page===internship.projects.length-1} onClick={()=>setPage(page+1)}>下一段</button></nav>
  </section>}
  <div className="boat-tour-controls"><p role="status">{phase==='boarding'?'正在走向小船…':phase==='returning'||ending?'正在返回码头…':phase==='complete'?'环岛一周，已回到码头':paused?'小船已暂停 · 可以慢慢阅读':'乘船环岛 · 背景是实时的海岛风景'}</p><progress aria-label="环岛进度" max={1} value={progress}/><div>
   {hidden&&<button onClick={()=>setHidden(false)}>展开实习经历</button>}
   {phase==='sailing'&&!ending&&<button onClick={()=>useBoatTour.setState({paused:!paused})}>{paused?'继续航行':'暂停航行'}</button>}
   <button disabled={ending||phase==='returning'} onClick={close}>{phase==='complete'?'下船，继续探索':'结束并回码头'}</button>
  </div></div>
 </div>
}
