import type { PlushId } from '@/data/keepsakes'
import { useKeepsakes } from './useKeepsakes'
import { useInterior } from './useInterior'
export function pickPlush(id:PlushId){
 const s=useKeepsakes.getState(),room=useInterior.getState()
 if(s.heldPlush===id){s.putDown();return}
 if(s.heldPlush||s.pendingPlush||s.returningPlush||room.moving)return
 // Approach from the clear aisle before lifting; never pull a toy through the coffee table.
 useKeepsakes.setState({pendingPlush:id,plushTurn:0});room.go('living')
}
