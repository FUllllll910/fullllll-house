import { FOCUS_SPOTS, type FocusId, type FocusSpot } from '../../data/focusSpots.ts'
import { boxPoints, type Point3 } from './interactionFraming.ts'
import { SUN_DIR } from './palette.ts'
/** Bounds include moving envelopes: lifted shells, swing travel and boat bobbing. */
export function outdoorActionPoints(id:FocusId,spec:FocusSpot=FOCUS_SPOTS[id]):Point3[]{
 const sizes:Partial<Record<FocusId,Point3>>={observatory:[1.65,2.1,1.65],starNote:[1.4,.55,1],sand:[2.5,.15,2.5],swing:[2.25,2.8,1.8],reading:[1.25,.5,1.2],easel:[1.35,1.8,.3],projects:[3.85,1.45,.45],dock:[2.4,1.2,2],boat:[4.5,1.3,3.4],fire:[2.4,1.8,2.4],mailbox:[.85,1.1,.7],chime:[.6,1.3,.4],seat:[1,1,1]}
 const center:Point3=[...spec.target]
 if(id.startsWith('shell')){center[1]+=.25;return boxPoints(center,[.7,1.05,.7])}
 if(id==='swing')center[1]=3.5
 if(id==='dock'){center[0]=17.5;center[1]=1;center[2]=6.2}
 if(id==='chime')center[1]=4.25
 if(id==='seat')return [SUN_DIR.clone().multiplyScalar(100).add({x:spec.eye[0],y:spec.eye[1],z:spec.eye[2]}).toArray() as Point3]
 return boxPoints(center,sizes[id]??[1,1,1])
}
