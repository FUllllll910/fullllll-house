import {useEffect,useRef,useState} from 'react'
import {useObservatory} from '@/hooks/useObservatory'
import {useStore} from '@/hooks/useStore'
import {ARIES_STARS,ARIES_LINES,starPosition} from '@/data/observatory'
const background=Array.from({length:180},(_,i)=>{const a=i*2.39996,r=Math.sqrt((i+.5)/180)*457;return {x:500+Math.cos(a)*r,y:500+Math.sin(a)*r,r:.7+(i%5)*.35,opacity:.24+(i%7)*.09}})
export function ObservatoryOverlay(){
 const open=useObservatory(s=>s.open),close=useObservatory(s=>s.close),mode=useStore(s=>s.mode),reduced=useStore(s=>s.reduceMotion)
 const [zoom,setZoom]=useState(1),[pan,setPan]=useState({x:0,y:0}),[lines,setLines]=useState(true),[labels,setLabels]=useState(true),[focus,setFocus]=useState(70),[selected,setSelected]=useState('hamal')
 const lens=useRef<SVGSVGElement>(null),root=useRef<HTMLDivElement>(null),drag=useRef<{id:number;x:number;y:number;px:number;py:number;scale:number}|null>(null)
 const star=ARIES_STARS.find(s=>s.id===selected)??ARIES_STARS[0]
 const reset=()=>{setZoom(1);setPan({x:0,y:0});setFocus(70);setSelected('hamal')}
 useEffect(()=>{if(mode!=='exterior')close()},[mode,close])
 useEffect(()=>{
  if(!open)return
  const canvas=lens.current;const wheel=(e:WheelEvent)=>e.preventDefault();canvas?.addEventListener('wheel',wheel,{passive:false})
  const previous=document.activeElement as HTMLElement|null;root.current?.querySelector<HTMLButtonElement>('button')?.focus()
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
   if(e.key==='Tab'){const items=Array.from(root.current?.querySelectorAll<HTMLElement>('button,input,select,[tabindex="0"]')??[]).filter(x=>!x.hasAttribute('disabled'));if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}}
  }
  window.addEventListener('keydown',key,true);return()=>{canvas?.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key,true);drag.current=null;previous?.focus()}
 },[open,close])
 if(!open)return null
 return <div ref={root} className={`observatory-view ${reduced?'still':''}`} role="dialog" aria-modal="true" aria-labelledby="observatory-title" onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
  <header><div><span className="observatory-eyebrow">THE LITTLE OBSERVATORY</span><h2 id="observatory-title">今夜，看白羊座</h2><p>把白天的喧闹，留在镜头之外。</p></div><button className="observatory-close" onClick={close}>离开目镜 · Esc</button></header>
  <div className="observatory-body"><div className="observatory-lens" aria-label="白羊座望远镜星图">
   <svg ref={lens} viewBox="0 0 1000 1000" role="group" aria-label="可拖动、缩放和选择恒星的白羊座星图" onPointerDown={e=>{if((e.target as Element).closest('[data-star]'))return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,px:pan.x,py:pan.y,scale:1000/e.currentTarget.getBoundingClientRect().width}}} onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;setPan({x:Math.max(-180,Math.min(180,d.px+(e.clientX-d.x)*d.scale/zoom)),y:Math.max(-180,Math.min(180,d.py+(e.clientY-d.y)*d.scale/zoom))})}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}} onWheel={e=>{e.stopPropagation();setZoom(z=>Math.max(1,Math.min(2.4,z-e.deltaY*.001)))}}>
    <defs><radialGradient id="obs-sky"><stop stopColor="#222143"/><stop offset=".65" stopColor="#111831"/><stop offset="1" stopColor="#050b16"/></radialGradient><radialGradient id="obs-glow"><stop stopColor="#e4c5ff" stopOpacity=".18"/><stop offset="1" stopColor="#b69cda" stopOpacity="0"/></radialGradient><clipPath id="obs-clip"><circle cx="500" cy="500" r="473"/></clipPath></defs>
    <circle cx="500" cy="500" r="478" fill="url(#obs-sky)" stroke="#9a83b0" strokeWidth="2"/>
    <g clipPath="url(#obs-clip)"><g transform={`translate(${500+pan.x*zoom} ${500+pan.y*zoom}) scale(${zoom}) translate(-500 -500)`} style={{filter:`blur(${Math.abs(focus-70)*.035}px)`}}>
     <ellipse cx="400" cy="360" rx="430" ry="220" fill="url(#obs-glow)" transform="rotate(-35 400 360)"/>
     {background.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.opacity} fill="#e9e3ff" className="observatory-star" style={{animationDelay:`${i%9}00ms`}}/>)}
     {lines&&<g stroke="#bba2e8" strokeWidth="1.5" strokeDasharray="5 7" opacity=".65">{ARIES_LINES.map(([a,b])=>{const p=starPosition(ARIES_STARS.find(s=>s.id===a)!),q=starPosition(ARIES_STARS.find(s=>s.id===b)!);return <line key={a+b} x1={p.x} y1={p.y} x2={q.x} y2={q.y}/>})}</g>}
     {ARIES_STARS.map(s=>{const p=starPosition(s),size=6.5-s.magnitude*.8;return <g key={s.id} data-star={s.id} role="button" tabIndex={0} aria-label={`选择 ${s.name}`} aria-pressed={selected===s.id} transform={`translate(${p.x} ${p.y})`} onClick={()=>setSelected(s.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(s.id)}}} className="observatory-star-target">
      <circle r="25" fill="transparent"/><circle r={size*3} fill={s.color} opacity=".09"/><circle r={size} fill={s.color}/><path d={`M ${-size*2} 0 H ${size*2} M 0 ${-size*2} V ${size*2}`} stroke={s.color} strokeWidth=".7" opacity=".55"/>
      {selected===s.id&&<circle r="17" fill="none" stroke="#e2caef" strokeWidth="1"/>}{labels&&<text x={s.id==='sheratan'?-18:18} y={s.id==='mesarthim'?24:-14} textAnchor={s.id==='sheratan'?'end':'start'} fill="#e9dfef" fontSize="17">{s.name}</text>}
     </g>})}
    </g></g>
    <circle cx="500" cy="500" r="486" fill="none" stroke="#8a7598" strokeWidth="1"/>
    {Array.from({length:72},(_,i)=><line key={i} x1="500" y1={i%6===0?7:14} x2="500" y2="22" stroke="#b49ac5" strokeWidth={i%6===0?2:1} opacity=".6" transform={`rotate(${i*5} 500 500)`}/>)}
    <text x="500" y="67" textAnchor="middle" fill="#bba5ce" fontSize="18" letterSpacing="5">ARIES · THE RAM</text><text x="500" y="934" textAnchor="middle" fill="#ac99be" fontSize="16">N ↑ · E ←</text>
   </svg><span className="observatory-lens-hint">拖动寻找 · 滚轮缩放 · 点击亮星</span>
  </div>
  <aside className="observatory-controls"><span className="observatory-eyebrow">YOUR CONSTELLATION</span><h3>白羊座 <span>Aries</span></h3><label className="observatory-select-label">选择亮星<select aria-label="选择白羊座恒星" value={selected} onChange={e=>setSelected(e.target.value)}>{ARIES_STARS.map(s=><option key={s.id} value={s.id}>{s.name} · {s.symbol}</option>)}</select></label><div className="observatory-star-info" aria-live="polite"><strong>{star.name}</strong><span>{star.symbol}</span><p>{star.note}</p></div>
   <label>视野缩放 <output>{zoom.toFixed(1)}×</output><input aria-label="望远镜视野缩放" type="range" min="1" max="2.4" step=".05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
   <label>调焦 <output>{Math.abs(focus-70)<8?'清晰':'轻转调焦环'}</output><input aria-label="望远镜调焦" type="range" min="0" max="100" value={focus} onChange={e=>setFocus(Number(e.target.value))}/></label>
   <div className="observatory-buttons"><button aria-pressed={lines} onClick={()=>setLines(!lines)}>{lines?'隐藏连线':'显示连线'}</button><button aria-pressed={labels} onClick={()=>setLabels(!labels)}>{labels?'隐藏星名':'显示星名'}</button><button onClick={reset}>重新对准白羊座</button></div><small>星座示意视图 · 非实时天空</small>
  </aside></div>
 </div>
}
