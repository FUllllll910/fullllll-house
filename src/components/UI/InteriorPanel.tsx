import { LittleMomentsPanel } from './LittleMomentsPanel'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { PlushControls } from './PlushControls'
import { useHomeActivityClock } from '@/hooks/useHomeActivityClock'
import { useHomeActivities } from '@/hooks/useHomeActivities'
import { HomeActivityPanel } from './HomeActivityPanel'
import { useEffect, useRef, useState } from 'react'
import { useStore } from '@/hooks/useStore'
import { useInterior, type IndoorPlace } from '@/hooks/useInterior'
import { useObjectStory } from '@/hooks/useObjectStory'
import { indoorInput } from '../3D/interior/InteriorCamera'
import { tvLinks } from '@/data/interior'
import { INDOOR_LABELS, INDOOR_ACTION_LABELS, DESTINATIONS, nearbyActions } from '@/data/interactionMenu'
const windowIds:Partial<Record<IndoorPlace,[string,string][]>>={
 living:[['living','客厅窗户']],sofa:[['living','客厅窗户']],kitchen:[['kitchen','厨房窗户']],brewer:[['kitchen','厨房窗户']],coffee:[['kitchen','厨房窗户']],
 closet:[['stairs','楼梯窗户']],cabinet:[['stairs','楼梯窗户']],photos:[['stairs','楼梯窗户']],
 bedroom:[['bedroom','卧室窗户']],records:[['bedroom','卧室窗户']],desk:[['desk','书桌旁的窗户'],['balcony','阳台门']],balcony:[['balcony','阳台门']]
}
export function InteriorPanel(){
 useHomeActivityClock()
 const mode=useStore(s=>s.mode),s=useInterior(),tv=useRef<HTMLDivElement>(null),[collapsed,setCollapsed]=useState(false)
 useEffect(()=>setCollapsed(false),[s.nearby,mode])
 useEffect(()=>{
  if(!s.tvOpen)return
  const previous=document.activeElement as HTMLElement;tv.current?.querySelector<HTMLButtonElement>('button')?.focus()
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();useInterior.setState({tvOpen:false})}if(e.key==='Tab'){const items=Array.from(tv.current?.querySelectorAll<HTMLElement>('button,a')??[]);if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}}}
  window.addEventListener('keydown',key,true);return()=>{window.removeEventListener('keydown',key,true);previous?.focus()}
 },[s.tvOpen])
 if(mode!=='interior')return null
 const current=s.moving?s.place:s.nearby,atView=!s.moving&&s.place===s.nearby
 const hasActivity=atView&&['bedroom','living','sofa','kitchen','brewer','coffee','closet','tennis','photos','cabinet','records','desk','tv','balcony'].includes(s.place)
 const hold=(forward:number,side:number)=>{indoorInput.forward=forward;indoorInput.side=side}
 const go=(id:IndoorPlace)=>{setCollapsed(false);s.go(id)}
 const actions=<div className="context-action-list">{nearbyActions(current).map(id=><button key={id} disabled={s.moving} onClick={()=>go(id)}><span>{INDOOR_ACTION_LABELS[id]}</span><small>走近</small></button>)}</div>
 return <>
 <section className={`indoor-panel context-panel${collapsed?' is-collapsed':''}`} aria-label="屋内探索">
  <header className="context-heading"><div><small>{s.moving?'正在前往':'此刻在'}</small><h2>{INDOOR_LABELS[current]}</h2></div><button className="context-toggle" aria-expanded={!collapsed} aria-label={collapsed?'展开附近互动':'收起附近互动'} onClick={()=>setCollapsed(!collapsed)}>{collapsed?'展开':'收起'}</button></header>
  {!collapsed&&<>
   {(!hasActivity||s.message)&&<p className="context-cue" aria-live="polite">{s.moving?'沿着通道慢慢走过去…':s.message||'选择一件小事，或拖动视线随意看看。'}</p>}
   {hasActivity?<>
    {s.coffee?<section className="home-activity"><strong>在咖啡上画一朵花</strong><p>按住咖啡表面拖动，画出自己的奶泡图案。</p><div className="indoor-actions"><button onClick={()=>useInterior.setState({latte:'heart',latteRevision:s.latteRevision+1})}>爱心拉花</button><button onClick={()=>useInterior.setState({latte:'leaf',latteRevision:s.latteRevision+1})}>叶片拉花</button><button onClick={()=>useInterior.setState({latte:'free',latteRevision:s.latteRevision+1})}>重新画</button><button onClick={()=>useHomeActivities.getState().resetCoffee()}>清洗杯子</button><button onClick={()=>go('living')}>放下咖啡杯</button></div></section>:<HomeActivityPanel/>}
    {s.place==='living'&&<PlushControls/>}
    {s.place==='desk'&&<div className="context-action-list"><button onClick={()=>useKeepsakes.getState().open('certificates')}><span>翻阅书桌上的校园荣誉</span><small>打开</small></button></div>}
    {s.place==='tv'&&<div className="context-action-list"><button onClick={()=>useInterior.setState({tvOpen:true})}>打开电视</button></div>}
    {s.place==='balcony'&&<p className="context-cue">海风吹动窗纱，在这里停留一会儿。</p>}
    <LittleMomentsPanel place={s.place}/>
    <details className="context-disclosure"><summary>附近还可以</summary>{actions}</details>
   </>:actions}
   {(windowIds[current]?.length??0)>0&&<details className="context-disclosure"><summary>身边的门窗</summary><div className="context-action-list">{windowIds[current]!.map(([id,label])=>{const on=id==='balcony'?s.balconyOpen:!!s.windows[id];return <button key={id} disabled={s.moving} aria-pressed={on} onClick={()=>id==='balcony'?s.toggleBalcony():s.toggleWindow(id)}><span>{label}</span><small>{on?'关上':'打开'}</small></button>})}</div></details>}
   <details className="context-disclosure" key={current}><summary>去别处看看</summary><div className="context-action-list">{DESTINATIONS.filter(id=>id!==current).map(id=><button key={id} disabled={s.moving} onClick={()=>go(id)}>{INDOOR_LABELS[id]}</button>)}</div></details>
   <footer className="context-footer"><button disabled={s.moving} onClick={()=>go(current)}>恢复视角</button><button onClick={()=>useObjectStory.getState().open('index')}>小屋手记</button></footer>
  </>}
 </section>
 {!s.coffee&&!s.seated&&!(['kitchen','records'].includes(s.place))&&<div className="indoor-pad" aria-label="移动控制">{[[1,0,'前进'],[0,-1,'左移'],[0,1,'右移'],[-1,0,'后退']].map(([f,d,label])=><button key={label} disabled={s.moving} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);hold(Number(f),Number(d))}} onPointerUp={()=>hold(0,0)} onPointerCancel={()=>hold(0,0)} onLostPointerCapture={()=>hold(0,0)} aria-label={String(label)}>{label}</button>)}</div>}
 {s.tvOpen&&<div className="indoor-tv-backdrop"><div ref={tv} className="indoor-tv" role="dialog" aria-modal="true" aria-label="小屋电视"><button onClick={()=>useInterior.setState({tvOpen:false})}>关掉电视菜单</button><h2>FUllllll 频道</h2>{tvLinks.map(l=><a key={l.id} href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}</div></div>}
 </>
}
