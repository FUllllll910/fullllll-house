import {tennisPhotos} from '@/data/interior'
import {useArtModal} from '@/hooks/useArtModal'
import { HobbyPanel } from './HobbyPanel'
import { RecordPanel } from './RecordPanel'
import { useHomeActivities } from '@/hooks/useHomeActivities'
import { useInterior } from '@/hooks/useInterior'
import { useStore } from '@/hooks/useStore'
import { useObjectStory } from '@/hooks/useObjectStory'
export function HomeActivityPanel(){
 const s=useHomeActivities(),room=useInterior(),mode=useStore(v=>v.mode)
 if(mode!=='interior'||room.moving)return null
 if(room.place==='photos')return <section className="home-activity" aria-label="丝袜泰克的照片"><strong>喜欢的球员 · Iga Świątek</strong><p>楼梯门旁的四张照片，点击可以放大。</p><div className="record-albums">{tennisPhotos.map(p=><button key={p.id} onClick={()=>useArtModal.getState().open({src:p.big,title:p.title,gallery:'tennis'})}><img src={p.src} alt=""/><span>{p.title.replace('IGA ŚWIĄTEK · ','')}</span></button>)}</div></section>
 if(room.place==='kitchen'){
  const cue={cold:'开火热锅，做一枚荷包蛋。',warming:'锅子正在预热…',hot:s.oil?'油已经铺开，可以打蛋了。':'锅热了，先加入一点油。',frying:s.eggTime<7?'蛋白正在慢慢凝固…':s.eggTime<=13?'现在装盘，火候刚刚好。':'边缘变深了，快装盘吧。',served:s.result,burnt:s.result}[s.egg]
  return <section className="home-activity" aria-label="煎蛋小厨房"><strong>煎一枚荷包蛋</strong><p role="status">{cue}</p>
   {s.egg==='frying'&&<><progress aria-label="煎蛋熟度" max={18} value={s.eggTime}/><small>7–13 秒是推荐装盘时间 · 离开操作台会暂停</small></>}
   <div className="indoor-actions">
    {s.egg==='cold'&&<button onClick={s.heat}>开火热锅</button>}
    {s.egg==='hot'&&!s.oil&&<button onClick={s.addOil}>倒一点油</button>}
    {s.egg==='hot'&&s.oil&&<button onClick={s.crack}>打入鸡蛋</button>}
    {s.egg==='frying'&&!s.seasoned&&<button onClick={s.season}>撒盐与香料</button>}
    {s.egg==='frying'&&!s.flipped&&<button disabled={s.eggTime<4} onClick={s.flip}>翻一面</button>}
    {s.egg==='frying'&&<button onClick={s.serve}>关火装盘</button>}
    {s.egg!=='cold'&&<button onClick={s.resetEgg}>清理锅子</button>}
   </div></section>
 }
 if(room.place==='brewer')return <section className="home-activity" aria-label="咖啡制作"><strong>同一杯，从萃取到拉花</strong><p role="status">{{idle:'杯子已放在出液口下，开始萃取。',grinding:'正在研磨咖啡豆…',pouring:'浓缩咖啡正在流入杯中…',ready:'萃取完成，把这只杯子移到奶泡区。',transferring:'正在把同一只杯子移到杯碟上…',latte:'咖啡已移到奶泡区，可以继续拉花。'}[s.brew]}</p><progress aria-label="咖啡制作进度" max={1} value={s.brew==='transferring'?s.cupProgress:s.brew==='latte'?1:s.brewTime/8}/><div className="indoor-actions">
 {s.brew==='idle'&&<button onClick={s.startBrew}>开始萃取</button>}
 {s.brew==='ready'&&<button onClick={s.transferCup}>移杯并开始拉花</button>}
 {s.brew==='latte'&&<button onClick={()=>room.go('coffee')}>继续这杯拉花</button>}
 </div><small>离开操作区会暂停，回来继续同一杯。</small></section>
 if(room.seated)return <section className="home-activity" aria-label="沙发休息"><strong>坐下来歇一会儿</strong><p>拖动鼠标环顾客厅，也可以打开电视。</p><div className="indoor-actions"><button onClick={()=>useInterior.setState({tvOpen:true})}>打开电视</button><button onClick={()=>room.go('living')}>站起来</button></div></section>
 if(room.place==='records')return <RecordPanel/>
 if(room.place==='closet'||room.place==='tennis')return <section className="home-activity" aria-label="楼梯下的小房间"><strong>楼梯下的兴趣角</strong><div className="indoor-actions"><button aria-pressed={s.closetOpen} onClick={s.toggleCloset}>{s.closetOpen?'关上隔间门':'打开隔间门'}</button></div>{s.closetOpen&&<HobbyPanel/>}</section>
 if(room.place==='cabinet')return <section className="home-activity"><strong>小小的马克杯收藏</strong><p>十五只马克杯分层陈列，点击杯身查看日常使用的 AI 工具。</p><button onClick={()=>useObjectStory.getState().open('tools')}>查看技能杯</button></section>
 return null
}
