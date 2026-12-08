import { create } from 'zustand'
export const indoorPosition={x:0,y:3.76,z:.3}
export type IndoorPlace='entry'|'living'|'kitchen'|'coffee'|'bedroom'|'desk'|'balcony'|'tv'|'brewer'|'sofa'|'closet'|'cabinet'|'records'|'tennis'|'photos'
export const useInterior=create<{
 seated:boolean;place:IndoorPlace;nearby:IndoorPlace;request:number;exitAfter:boolean;message:string;moving:boolean;coffee:boolean;pouring:boolean;latte:'free'|'heart'|'leaf';latteRevision:number;
 windows:Record<string,boolean>;balconyOpen:boolean;tvOpen:boolean;
 go:(p:IndoorPlace)=>void;toggleBalcony:()=>void;toggleWindow:(id:string)=>void;
}>((set,get)=>({
 seated:false,place:'entry',nearby:'entry',request:0,exitAfter:false,message:'',moving:false,coffee:false,pouring:false,latte:'free',latteRevision:0,windows:{},balconyOpen:false,tvOpen:false,
 go:place=>set(s=>({place,request:s.request+1,message:'',seated:false,coffee:false,pouring:false,tvOpen:false,moving:true,...(place==='balcony'?{balconyOpen:true}:{})})),
 toggleBalcony:()=>{
  const s=get();if(s.balconyOpen&&(s.moving||(Math.abs(indoorPosition.x)<.85&&indoorPosition.y>6&&indoorPosition.z>.42&&indoorPosition.z<1.42))){set({message:'先走出门扇范围，再关上阳台门。'});return}
  set({balconyOpen:!s.balconyOpen,message:''})
 },
 toggleWindow:id=>set(s=>({windows:{...s.windows,[id]:!s.windows[id]}})),
}))
