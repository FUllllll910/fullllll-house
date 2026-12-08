import { useKeepsakes } from '@/hooks/useKeepsakes'
import type { ThreeEvent } from '@react-three/fiber'
import { useStore } from '@/hooks/useStore'
import { useInterior } from '@/hooks/useInterior'
import { useArtModal } from '@/hooks/useArtModal'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useSceneDetails } from '@/hooks/useSceneDetails'
export function indoorAction(fn:()=>void){return {onClick:(e:ThreeEvent<MouseEvent>)=>{
 if(useKeepsakes.getState().dialog||useStore.getState().mode!=='interior'||useInterior.getState().moving||useArtModal.getState().current||useObjectStory.getState().selected||useSceneDetails.getState().resumeOpen||useInterior.getState().tvOpen||e.delta>5||(e.nativeEvent.target as HTMLElement)?.closest?.('button,a,[role="dialog"],.indoor-panel'))return
 e.stopPropagation();fn()
},onPointerOver:()=>{document.body.style.cursor='pointer'},onPointerOut:()=>{document.body.style.cursor=''}}}
