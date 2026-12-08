import { useKeepsakes } from './useKeepsakes'
import { useEffect } from 'react'
import { useHomeActivities } from './useHomeActivities'
import { useInterior } from './useInterior'
import { useStore } from './useStore'
import { useArtModal } from './useArtModal'
import { useObjectStory } from './useObjectStory'
import { useSceneDetails } from './useSceneDetails'
export function useHomeActivityClock(){useEffect(()=>{
 let last=performance.now()
 const timer=window.setInterval(()=>{const now=performance.now(),dt=(now-last)/1000;last=now;const r=useInterior.getState()
  if(useKeepsakes.getState().dialog||r.nearby!==r.place||document.hidden||useStore.getState().mode!=='interior'||r.moving||r.tvOpen||useArtModal.getState().current||useObjectStory.getState().selected||useSceneDetails.getState().resumeOpen)return
  const before=useHomeActivities.getState().brew
  if(before==='transferring'&&useStore.getState().reduceMotion&&(r.place==='brewer'||r.place==='coffee'))useHomeActivities.setState({brew:'latte',cupProgress:1})
  else useHomeActivities.getState().tick(dt,r.place==='kitchen',r.place==='brewer'||r.place==='coffee')
  if(before==='transferring'&&useHomeActivities.getState().brew==='latte')r.go('coffee')
 },100)
 return()=>window.clearInterval(timer)
},[])}
