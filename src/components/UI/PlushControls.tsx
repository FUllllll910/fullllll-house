import { PLUSH_TOYS } from '@/data/keepsakes'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useInterior } from '@/hooks/useInterior'
import { pickPlush } from '@/hooks/plushActions'
export function PlushControls(){
 const {heldPlush,pendingPlush,returningPlush}=useKeepsakes(),room=useInterior()
 if(!['living','sofa'].includes(room.place)&&!heldPlush&&!pendingPlush&&!returningPlush)return null
 const name=PLUSH_TOYS.find(t=>t.id===(heldPlush??pendingPlush??returningPlush))?.label
 return <section className="home-activity" aria-label="沙发上的玩偶"><strong>沙发上的四位小伙伴</strong><p role="status">{returningPlush?`正在把${name}放回沙发…`:pendingPlush?`正在走近${name}…`:heldPlush?`拿着${name} · 可以转一转，再放回原处`: '点击玩偶拿起，或在这里选择一只。'}</p><div className="plush-buttons">{PLUSH_TOYS.map(t=><button key={t.id} aria-pressed={heldPlush===t.id} disabled={room.moving||!!returningPlush||!!pendingPlush||!!heldPlush&&heldPlush!==t.id} onClick={()=>pickPlush(t.id)}>{heldPlush===t.id?'放下':''}{t.label}</button>)}{heldPlush&&<button onClick={()=>useKeepsakes.setState(s=>({plushTurn:s.plushTurn+Math.PI/2}))}>转一转</button>}</div><small>离开沙发区时会自动放回原位。</small></section>
}
