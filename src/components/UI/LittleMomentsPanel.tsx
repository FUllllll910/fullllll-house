import { useLittleMoments } from '@/hooks/useLittleMoments'
import type { IndoorPlace } from '@/hooks/useInterior'

export function LittleMomentsPanel({place}:{place:IndoorPlace}) {
 const on=useLittleMoments(s=>s.deskLampOn),watering=useLittleMoments(s=>s.watering)
 const count=useLittleMoments(s=>s.waterCount),pillowsBusy=useLittleMoments(s=>s.pillows.some(p=>p<1))
 if(place!=='desk'&&place!=='bedroom')return null
 return <section className="little-moments" aria-label="日常小互动">
  <p className="context-cue">{place==='desk'?'一点灯光，一点绿意。':'轻轻拍松枕头，给自己留一个舒服的角落。'}</p>
  <div className="context-action-list">
   {place==='desk'?<>
    <button aria-pressed={on} onClick={()=>useLittleMoments.getState().toggleDeskLamp()}><span>书桌小台灯</span><small>{on?'关灯':'开灯'}</small></button>
    <button disabled={watering} onClick={()=>useLittleMoments.getState().waterPlant()}><span>{watering?'正在给绿植浇水…':'给桌边绿植浇一点水'}</span><small>{watering?'浇水中':'浇水'}</small></button>
   </>:<button disabled={pillowsBusy} onClick={()=>{useLittleMoments.getState().patPillow(0);useLittleMoments.getState().patPillow(1)}}><span>轻轻拍松枕头</span><small>{pillowsBusy?'回弹中':'轻拍'}</small></button>}
  </div>
  {place==='desk'&&count>0&&!watering&&<p className="moment-feedback" role="status">浇好啦，叶子也轻轻晃了晃。</p>}
 </section>
}
