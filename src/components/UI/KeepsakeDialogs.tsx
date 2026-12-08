import { useEffect, useRef, useState } from 'react'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { ALBUM_TITLE, gardenPhotos, personalCertificates } from '@/data/keepsakes'
import { useStore } from '@/hooks/useStore'
export function KeepsakeDialogs(){
 const dialog=useKeepsakes(s=>s.dialog),[page,setPage]=useState(0),[enlarged,setEnlarged]=useState<{src:string;title:string}|null>(null),root=useRef<HTMLDivElement>(null),swipe=useRef<{x:number;y:number}|null>(null),lastPhoto=useRef<string|null>(null)
 const [photosPerPage,setPhotosPerPage]=useState(()=>window.matchMedia('(max-width: 600px)').matches?1:2)
 useEffect(()=>{const media=window.matchMedia('(max-width: 600px)');const resize=()=>{setPhotosPerPage(media.matches?1:2);setPage(0)};media.addEventListener('change',resize);return()=>media.removeEventListener('change',resize)},[])
 const count=dialog==='album'?Math.ceil(gardenPhotos.length/photosPerPage):personalCertificates.length
 const change=(d:number)=>{setEnlarged(null);setPage(v=>Math.max(0,Math.min(count-1,v+d)))}
 useEffect(()=>{setPage(0);setEnlarged(null);if(!dialog)return
  const previous=document.activeElement as HTMLElement|null,timeout=window.setTimeout(()=>root.current?.querySelector<HTMLButtonElement>('button')?.focus(),0)
  return()=>{clearTimeout(timeout);previous?.focus()}
 },[dialog])
 useEffect(()=>{if(!dialog)return
  const onKey=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(enlarged)setEnlarged(null);else useKeepsakes.getState().close()}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();if(!enlarged)change(e.key==='ArrowRight'?1:-1)}
   if(e.key==='Tab'){const items=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')??[]);if(!items.length)return;if(!items.includes(document.activeElement as HTMLButtonElement)){e.preventDefault();(e.shiftKey?items.at(-1):items[0])?.focus()}else if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}}
  }
  window.addEventListener('keydown',onKey,true);return()=>window.removeEventListener('keydown',onKey,true)
 },[dialog,enlarged,count])
 useEffect(()=>{if(!dialog||!root.current)return;const active=document.activeElement as HTMLButtonElement|null;if(!root.current.contains(active)||active?.disabled){const photo=!enlarged&&lastPhoto.current?root.current.querySelector<HTMLButtonElement>(`[data-photo-id="${lastPhoto.current}"]`):null;(photo??root.current.querySelector<HTMLButtonElement>('button'))?.focus()}},[dialog,page,enlarged])
 const mode=useStore(s=>s.mode)
 useEffect(()=>{if(dialog==='album'&&mode!=='exterior'||dialog==='certificates'&&mode!=='interior')useKeepsakes.getState().close()},[mode,dialog])
 if(!dialog)return null
 const certificate=personalCertificates[Math.min(page,personalCertificates.length-1)]
 return <div className="keepsake-backdrop" onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)useKeepsakes.getState().close()}}>
  <div ref={root} className={`keepsake-dialog ${dialog}`} role="dialog" aria-modal="true" aria-label={dialog==='album'?ALBUM_TITLE:'我的证书'} onTouchStart={e=>{swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchCancel={()=>{swipe.current=null}} onTouchEnd={e=>{const start=swipe.current;swipe.current=null;if(enlarged||!start)return;const delta=e.changedTouches[0].clientX-start.x,vertical=e.changedTouches[0].clientY-start.y;if(Math.abs(delta)>65&&Math.abs(delta)>Math.abs(vertical)*1.3)change(delta<0?1:-1)}}>
   <header><div><small>{dialog==='album'?'MEMORIES BY THE SEA':'MY CAMPUS KEEPSAKES'}</small><h2>{dialog==='album'?ALBUM_TITLE:'我的证书'}</h2></div><button onClick={()=>useKeepsakes.getState().close()}>{dialog==='album'?'合上相册':'放回书桌'} · Esc</button></header>
   {enlarged?<div className="keepsake-enlarged"><button autoFocus onClick={()=>setEnlarged(null)}>返回{dialog==='album'?'相册':'证书集'}</button><img src={enlarged.src} alt={enlarged.title}/><p>{enlarged.title}</p></div>:dialog==='album'?<div className="album-spread" key={`album-${page}`}>
    {gardenPhotos.slice(page*photosPerPage,page*photosPerPage+photosPerPage).map((p,i)=><article className="album-page" key={p.id}>
      {p.src?<button className="album-photo" data-photo-id={p.id} onClick={()=>{lastPhoto.current=p.id;setEnlarged({src:p.big??p.src,title:p.title})}}><img src={p.src} alt={p.title} loading="lazy" decoding="async"/><span>点击放大</span></button>:<div className="album-photo empty"><span className="album-outline" aria-hidden="true">♡</span><strong>留给下一张回忆</strong><p>照片还没有放进来</p></div>}
      <h3>{p.title}</h3><p>{p.caption??'和小猫们相遇的日常。'}</p><span className="album-page-number">{page*photosPerPage+i+1}</span>
    </article>)}
   </div>:<article className="certificate-sheet" key={certificate.id}>
     {certificate.image?<button className="certificate-image" onClick={()=>setEnlarged({src:certificate.image!,title:certificate.title})}><img src={certificate.image} alt={certificate.title}/><span>点击放大原件</span></button>:<><small>武汉大学 · {certificate.category}</small><div className="certificate-flower" aria-hidden="true">✧</div><h3>{certificate.title}</h3><p>一份属于校园时光的记录</p></>}
   </article>}
   {!enlarged&&<footer><button disabled={page===0} onClick={()=>change(-1)}>{dialog==='album'?'上一页':'上一份'}</button><span aria-live="polite">{page+1} / {count}</span><button disabled={page===count-1} onClick={()=>change(1)}>{dialog==='album'?'下一页':'下一份'}</button></footer>}
   {!enlarged&&dialog==='certificates'&&<nav aria-label="选择证书" className="certificate-tabs">{personalCertificates.map((c,i)=><button key={c.id} aria-pressed={page===i} onClick={()=>setPage(i)}>{c.title.replace('武汉大学','')}</button>)}</nav>}
   {!enlarged&&<p className="keepsake-help">{dialog==='album'?'左右翻页 · 手机可轻扫翻页 · 点击照片查看大图':'点击名称切换 · 左右方向键翻阅'}</p>}
  </div>
 </div>
}
