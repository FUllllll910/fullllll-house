/** Rear garden, clear of the house, flower beds and the four palm crowns. */
export const OBSERVATORY={center:[.25,2.02,-7.05] as [number,number,number],width:4.8,depth:3.2,telescope:[-.65,2.02,-7.35] as [number,number,number],table:[1.65,2.02,-7.35] as [number,number,number]}
export const INFP_NOTE={src:'./images/infp-green-sage.png',title:'INFP · 留给星空的一张小纸条'}
/** Approximate J2000 positions in degrees; north up, east left. This is not a live sky calculation. */
export const ARIES_STARS=[
 {id:'hamal',name:'Hamal',symbol:'α Ari',ra:31.7934,dec:23.4624,magnitude:2.0,note:'白羊座中最明亮的星，在星图中呈暖金色。',color:'#ffe0ac'},
 {id:'sheratan',name:'Sheratan',symbol:'β Ari',ra:28.6600,dec:20.8080,magnitude:2.64,note:'与 Hamal、Mesarthim 一起组成白羊座醒目的弯折线。',color:'#e4eeff'},
 {id:'mesarthim',name:'Mesarthim',symbol:'γ Ari',ra:28.3826,dec:19.2939,magnitude:3.88,note:'白羊座西侧的双星，位于这条弯折线的末端。',color:'#d8e6ff'},
 {id:'bharani',name:'41 Arietis',symbol:'41 Ari',ra:42.4960,dec:27.2605,magnitude:3.61,note:'沿着星座连线向东看，这颗星延伸出白羊座的轮廓。',color:'#dae6ff'},
 {id:'botein',name:'Botein',symbol:'δ Ari',ra:47.9074,dec:19.7267,magnitude:4.35,note:'在画面左下方，试着关闭连线，自己找到它。',color:'#ffdfbb'},
] as const
export const ARIES_LINES=[['bharani','hamal'],['hamal','sheratan'],['sheratan','mesarthim']] as const
export function starPosition(star:{ra:number;dec:number}){return {x:500-(star.ra-36)*Math.cos(24*Math.PI/180)*24,y:470-(star.dec-24)*24}}
