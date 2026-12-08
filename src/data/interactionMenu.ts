import {NODES} from '../components/3D/interior/roomLayout.ts'
import type {IndoorPlace} from '../hooks/useInterior'
export const INDOOR_LABELS:Record<IndoorPlace,string>={entry:'小屋门厅',living:'一楼客厅',sofa:'沙发休息角',kitchen:'煎蛋小厨房',brewer:'咖啡机旁',coffee:'咖啡拉花桌',closet:'楼梯下的兴趣角',tennis:'网球小练习',photos:'楼梯门旁的照片墙',cabinet:'马克杯收藏柜',tv:'小屋电视',bedroom:'二楼卧室',records:'床头唱片角',desk:'窗边书桌',balcony:'海景阳台'}
export const DESTINATIONS:IndoorPlace[]=['living','kitchen','brewer','closet','photos','cabinet','bedroom','records','desk','balcony']
const groups:Record<IndoorPlace,IndoorPlace[]>={
 entry:['living','closet','bedroom'],living:['sofa','living','brewer','tv'],sofa:['living','tv','brewer'],tv:['sofa','living','brewer'],
 kitchen:['kitchen','brewer'],brewer:['brewer','kitchen'],coffee:['brewer','kitchen'],
 closet:['closet','photos','cabinet'],tennis:['closet','photos'],photos:['photos','closet','cabinet'],cabinet:['cabinet','closet','photos'],
 bedroom:['records','desk','balcony'],records:['records','desk','balcony'],desk:['desk','records','balcony'],balcony:['balcony','desk','records']
}
export const INDOOR_ACTION_LABELS:Record<IndoorPlace,string>={...INDOOR_LABELS,living:'拿起沙发上的玩偶',sofa:'在沙发上坐一会儿',tv:'走近电视',kitchen:'煎一枚荷包蛋',brewer:'做一杯咖啡',closet:'打开楼梯下的兴趣角',photos:'看看丝袜泰克的照片',cabinet:'看看马克杯收藏',bedroom:'去二楼逛逛',records:'挑一张唱片听听',desk:'翻阅校园荣誉',balcony:'到阳台看看海'}
export const nearbyActions=(place:IndoorPlace)=>groups[place]
/** Use actual walking position, with hysteresis to avoid flickering at zone boundaries. */
export function nearestIndoorPlace(p:{x:number;y:number;z:number},previous:IndoorPlace):IndoorPlace{
 if(p.y>4.3&&p.y<6.4)return p.y>5.4?'bedroom':'entry'
 const candidates:IndoorPlace[]=p.y>=6.4?['bedroom','records','desk','balcony']:['entry','living','sofa','kitchen','brewer','closet','cabinet','tv']
 const distance=(id:IndoorPlace)=>Math.hypot(p.x-NODES[id].p[0],p.z-NODES[id].p[2])
 const best=candidates.reduce((a,b)=>distance(a)<distance(b)?a:b)
 return candidates.includes(previous)&&distance(previous)<distance(best)+.25?previous:best
}
