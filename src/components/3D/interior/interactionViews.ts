import { NODES, COFFEE_ANCHOR, coffeeCupPosition } from './roomLayout.ts'
import { recordPath } from './recordMotion.ts'
import { boxPoints, type Point3 } from '../interactionFraming.ts'
export type IndoorView={eye:Point3;target:Point3;points:Point3[];fov:number;arrival?:Point3[];up?:Point3}
const bounds:Record<string,[Point3,Point3]>={
 entry:[[0,3.6,-3],[3.5,1.8,.5]],living:[[-1.75,3.1,0],[2.05,1,.95]],
 kitchen:[[-2.94,3.62,-2.22],[.65,.4,1.35]],brewer:[[-1.95,3.54,-1.78],[.85,.58,.9]],
 coffee:[[COFFEE_ANCHOR[0],3.42,COFFEE_ANCHOR[2]],[.4,.2,.4]],
 sofa:[[0,3.8,-3.8],[1.45,.92,.1]],tv:[[0,3.8,-3.8],[1.45,.92,.1]],
 photos:[[1.3,4.885,-3.99],[1.43,.89,.05]],
 closet:[[2.4,3.25,-1.94],[.4,1.4,1.1]],tennis:[[1.2,3.4,-.94],[.6,.9,.62]],
 cabinet:[[2.85,3.58,-3.4],[.25,2,.9]],bedroom:[[-1.8,6.5,-2.35],[1.8,1.6,2.3]],
 records:[[-1.5,6.95,-3],[2.45,1.25,1.3]],desk:[[-1.8,6.45,.15],[1.4,.7,.7]],
 balcony:[[0,7,18],[8,3,2]],
}
const views=new Map<string,IndoorView>()
export function indoorView(place:string):IndoorView{
 const cached=views.get(place);if(cached)return cached
 const n=NODES[place],b=bounds[place]??[n.look,[.5,.5,.5]]
 const v:IndoorView={eye:n.p,target:n.look,points:boxPoints(...b),fov:45}
 if(place==='kitchen'){v.eye=[-2.48,4.72,-2.75];v.target=[-2.94,3.57,-2.25];v.arrival=[[-1.9,4.7,-3.3],v.eye];v.fov=40}
 if(place==='coffee'){v.eye=[-1.5,4.45,-2.12];v.target=[-1.58,3.42,-1.4];v.arrival=[v.eye];v.fov=28}
 if(place==='brewer'){v.target=[-1.92,3.5,-1.75];for(let i=0;i<=40;i++)v.points.push(...boxPoints(coffeeCupPosition(i/40).toArray() as Point3,[.32,.33,.32]))}
 if(place==='records'){v.eye=[.3,7.3,-1.1];v.target=[-1.45,6.9,-3];v.arrival=[v.eye];for(let i=0;i<4;i++)for(let j=0;j<=80;j++)v.points.push(...boxPoints(recordPath(i,j/80).toArray() as Point3,[.3,.3,.3]))}
 if(place==='sofa'){v.eye=[-1.7,3.57,-.08];v.arrival=[[-1.7,3.76,-.08],v.eye]}
 views.set(place,v);return v
}
