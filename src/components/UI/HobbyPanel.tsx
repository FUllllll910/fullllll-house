import { useEffect } from 'react'
import { useHobbyPlay, GUITAR_NOTES, hushGuitar } from '@/hooks/useHobbyPlay'
import { useInterior } from '@/hooks/useInterior'
export function startRacketGame(){useHobbyPlay.getState().startTennis();useInterior.getState().go('tennis')}
export function HobbyPanel(){const s=useHobbyPlay()
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.closest('input,textarea,button,[role="dialog"]')||e.altKey||e.ctrlKey||e.metaKey||useInterior.getState().moving)return;if(/^[1-6]$/.test(e.key)){e.preventDefault();useHobbyPlay.getState().pluck(Number(e.key)-1)}if(e.code==='Space'&&useHobbyPlay.getState().tennis){e.preventDefault();useHobbyPlay.getState().hit()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 return <div className="hobby-play"><strong>拨一根琴弦</strong><p role="status">{s.note}</p><div className="indoor-actions">{GUITAR_NOTES.map((n,i)=><button key={n.name} aria-label={`拨弦 ${n.name}`} onClick={()=>s.pluck(i)}>{n.name}</button>)}<button aria-pressed={s.muted} onClick={()=>{hushGuitar();useHobbyPlay.setState({muted:!s.muted})}}>{s.muted?'打开琴声':'琴声静音'}</button></div><small>也可用数字键 1–6 弹奏。</small>
 <strong>球拍颠球</strong><p role="status">{s.feedback} · 最佳 {s.best} 次</p><div className="tennis-meter" role="meter" aria-label="网球下落进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(s.phase*100)}><i style={{left:`${s.phase*100}%`}}/></div><div className="indoor-actions"><button onClick={startRacketGame}>{s.tennis?'重新开始':'开始颠球'}</button><button disabled={!s.tennis} onClick={s.hit}>接球</button>{s.tennis&&<button onClick={s.stop}>放回球拍</button>}</div><small>标记进入绿色区域时点击接球，或按空格。</small></div>
}
