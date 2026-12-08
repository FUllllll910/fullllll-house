import { useExploration } from '@/hooks/useExploration'
import { useEffect, useRef } from 'react'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { profile } from '@/data/profile'
import { internship } from '@/data/projects'
export function PersonalPaper(){
 const focusSpot=useExploration(s=>s.spot)
 const open=useSceneDetails(s=>s.resumeOpen),sand=useSceneDetails(s=>s.sandMode);const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(!open&&(!sand||focusSpot))return;const previous=document.activeElement as HTMLElement;ref.current?.querySelector<HTMLButtonElement>('button')?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();useSceneDetails.setState({resumeOpen:false,sandMode:false})}if(open&&e.key==='Tab'){const a=Array.from(ref.current?.querySelectorAll<HTMLElement>('button,a[href]')??[]);if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0]?.focus()}}};window.addEventListener('keydown',key,true);return()=>{window.removeEventListener('keydown',key,true);previous?.focus()}},[open,sand,focusSpot])
 if(sand&&!focusSpot)return <div className="sand-note" role="region" aria-label="沙滩写字"><span>拖动留下一笔，Esc 回到游览</span><button onClick={()=>useSceneDetails.setState(s=>({clearSand:s.clearSand+1}))}>抚平</button><button onClick={()=>useSceneDetails.setState({sandMode:false})}>写好了</button></div>
 if(!open)return null
 return <div className="cv-backdrop" onClick={()=>useSceneDetails.setState({resumeOpen:false})}><div ref={ref} className="cv-paper" role="dialog" aria-modal="true" aria-label="付晨露的简历" onClick={e=>e.stopPropagation()}><button className="cv-close" onClick={()=>useSceneDetails.setState({resumeOpen:false})}>放回桌面 ×</button><small>CHENLU FU / CURRICULUM VITAE</small><h2>{profile.name}</h2><p>{profile.role} · {profile.location}</p><a href={`mailto:${profile.email}`}>{profile.email}</a><h3>关于我</h3>{profile.bio.map(t=><p key={t}>{t}</p>)}<h3>实习经历</h3><p>{internship.company}<br/>{internship.role} · {internship.period}</p><h3>荣誉与奖项</h3><ul>{profile.achievements.map(t=><li key={t}>{t}</li>)}</ul><a className="cv-download" href="./fuchenlu-resume.pdf" target="_blank" rel="noreferrer">查看完整简历 PDF</a></div></div>
}
