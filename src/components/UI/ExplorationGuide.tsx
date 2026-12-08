import { useState } from 'react'
import { Hand, Mouse, Move, Sparkles } from 'lucide-react'

/** A compact, dismissible introduction; wording matches each camera mode. */
export function ExplorationGuide() {
 const [open,setOpen]=useState(true)
 return <section className={`exploration-guide${open?'':' is-folded'}`} aria-label="探索操作提示"
  onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}
  onClick={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}>
  <header><span>随意逛逛</span><button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'收起提示':'操作提示'}</button></header>
  {open&&<>
   <ul className="guide-desktop">
    <li><Move size={16}/><span><kbd>↑ ↓ ← →</kbd><small>屋内行走 · 也可用 WASD</small></span></li>
    <li><Hand size={16}/><span>鼠标拖动<small>环绕小岛，或在近景里环顾</small></span></li>
    <li><Mouse size={16}/><span>鼠标滚轮<small>海岛缩放 · 屋内前进、后退</small></span></li>
    <li><Sparkles size={16}/><span>点击深紫色微光<small>轻点物件互动，远处先走近</small></span></li>
   </ul>
   <ul className="guide-touch">
    <li><Hand size={16}/><span>拖动环顾 · 双指缩放海岛</span></li>
    <li><Move size={16}/><span>屋内用屏幕方向按钮行走</span></li>
    <li><Sparkles size={16}/><span>轻点紫色微光，发现小互动</span></li>
   </ul>
   <p>近景中方向键可转头，按 <kbd>Esc</kbd> 返回。</p>
  </>}
 </section>
}
