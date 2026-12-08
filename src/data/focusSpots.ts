import { CAMPFIRE, ALBUM_TABLE, PROJECT_BOARD } from './gardenLayout.ts'
import { BEACH_SHELLS } from './beachLayout.ts'
import { groundHeight, shoreWobble } from '../components/3D/terrain.ts'
export type V3 = [number,number,number]
export type FocusId = 'shellLeft'|'shellRight'|'sand'|'swing'|'reading'|'easel'|'projects'|'dock'|'boat'|'fire'|'mailbox'|'seat'|'chime'|'observatory'|'starNote'|`shell-${number}`
export type FocusSpot = {title:string;hint:string;eye:V3;target:V3;fov:number}
/** Place the camera above the inner beach edge, looking down onto a broad writing area. */
export function sandView(x:number,z:number):FocusSpot {
 const a=Math.atan2(z,x),r=11.1*shoreWobble(a),tx=Math.cos(a)*r,tz=Math.sin(a)*r
 return {title:'在沙滩上留下一笔',hint:'整圈沙滩都可以写。开始写字后拖动画线，也可以换个位置继续。',eye:[tx*.9,groundHeight(tx*.9,tz*.9)+3.2,tz*.9],target:[tx,groundHeight(tx,tz),tz],fov:70}
}
export const FOCUS_SPOTS:Record<FocusId,FocusSpot> = {
 ...Object.fromEntries(BEACH_SHELLS.filter(s=>s.id.startsWith('shell-')).map(s=>[s.id,{title:'潮汐留下的小贝壳',hint:'拿起来，看看这枚贝壳的纹路。',eye:[s.x*1.16,groundHeight(s.x,s.z)+2.2,s.z*1.16],target:[s.x,groundHeight(s.x,s.z)+.12,s.z],fov:48}])),
 shellLeft:{title:'潮汐留下的小贝壳',hint:'拿起来，转动看看贝壳的纹路。',eye:[-4.7,2.9,8.8],target:[-4,groundHeight(-4,10.2)+.12,10.2],fov:43},
 shellRight:{title:'沙滩上的小纪念',hint:'走近一些，看看这枚淡粉色贝壳。',eye:[4.6,2.9,8.4],target:[4.5,groundHeight(4.5,9.7)+.12,9.7],fov:43},
 sand:sandView(-.8,10.6),
 observatory:{title:'屋后的白羊座观星台',hint:'靠近目镜，看看属于白羊座的一小片星空。',eye:[-.2,3.6,-5.1],target:[-.65,3.25,-7.35],fov:48},
 starNote:{title:'留给星空的小纸条',hint:'木桌上留着一张 INFP 纸条。点开，看看绿色长袍的小老头。',eye:[1.65,3.75,-5.9],target:[1.57,2.82,-7.32],fov:43},
 swing:{title:'凉棚下的慢时光',hint:'让秋千轻轻摇动，也可以拖动视线看看周围。',eye:[-6.5,3.8,1.7],target:[-6.35,3.5,-1.9],fov:53},
 reading:{title:'猫咪救助日志',hint:'翻开秋千前的相册，看看和小猫们相遇的日常。',eye:[-4.85,3.25,.65],target:[ALBUM_TABLE[0],2.5,ALBUM_TABLE[2]],fov:48},
 easel:{title:'花园里的小画展',hint:'近距离看画，或换一幅继续欣赏。',eye:[4.9,3.5,5.7],target:[4.7,3.45,3.15],fov:45},
 projects:{title:'花园公告板上的作品手记',hint:'三件作品，三个从想法到实现的故事。',eye:PROJECT_BOARD.eye,target:PROJECT_BOARD.target,fov:57},
 dock:{title:'走到木栈道尽头',hint:'看看木板、绳结和海面，听一会儿潮声。',eye:[14.7,2.75,5.35],target:[17.6,1.05,6.2],fov:58},
 boat:{title:'靠岸的小木船',hint:'乘上小木船环岛一周，一边看海，一边读我的实习经历。',eye:[13.8,2.6,5.7],target:[15.2,-.2,9.4],fov:54},
 fire:{title:'篝火旁',hint:'坐一会儿，聊聊我的工具与技能。',eye:[-7.6,3.45,4.8],target:[CAMPFIRE[0],2.5,CAMPFIRE[2]],fov:52},
 mailbox:{title:'给小屋留一封信',hint:'这里可以找到我的联系方式。',eye:[4.6,3.2,7],target:[3.5,3.05,5],fov:44},
 seat:{title:'躺下来，看一场落日',hint:'太阳低垂在海平线上，粉紫的天光落在海面。拖动可以环顾。',eye:[-2.7,2.65,9.3],target:[-.9,3.4,32],fov:61},
 chime:{title:'门廊下的风铃',hint:'抬头看看风铃、门廊的木纹和吊灯。',eye:[3.3,3.4,5.2],target:[2.2,4.1,3.25],fov:46},
}
