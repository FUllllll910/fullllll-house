import assert from 'node:assert/strict'
import {build} from 'esbuild'
import path from 'node:path'
const result=await build({stdin:{contents:`export {useKeepsakes} from './src/hooks/useKeepsakes';export {useInterior} from './src/hooks/useInterior';export {pickPlush} from './src/hooks/plushActions'`,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,platform:'node',format:'esm',alias:{'@':path.resolve('src')}})
const {useKeepsakes:k,useInterior:r,pickPlush}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'))
pickPlush('kuromi');assert.equal(k.getState().pendingPlush,'kuromi');assert.equal(r.getState().moving,true);assert.equal(r.getState().place,'living')
pickPlush('kirby');assert.equal(k.getState().pendingPlush,'kuromi','Only one approach at a time')
k.getState().putDown();assert.equal(k.getState().pendingPlush,null);assert.equal(k.getState().returningPlush,null,'Cancelled approach does not leave a phantom return')
r.setState({moving:false});k.setState({heldPlush:'kuromi',plushTurn:Math.PI})
pickPlush('kuromi');assert.equal(k.getState().heldPlush,null);assert.equal(k.getState().returningPlush,'kuromi')
k.getState().putDown();assert.equal(k.getState().returningPlush,'kuromi','Repeated put-down must retain return lock')
pickPlush('kirby');assert.equal(k.getState().pendingPlush,null,'Cannot grab another toy mid-return')
k.getState().finishReturn('kirby');assert.equal(k.getState().returningPlush,'kuromi','Only the returning toy can release lock')
k.getState().finishReturn('kuromi');pickPlush('kirby');assert.equal(k.getState().pendingPlush,'kirby');assert.equal(k.getState().plushTurn,0)
k.getState().toggleLamp(1);assert.equal(k.getState().lamps[1],false);assert.equal(k.getState().lamps[2]??true,true);k.getState().toggleLamp(1);assert.equal(k.getState().lamps[1],true)
k.getState().open('album');assert.equal(k.getState().dialog,'album');k.getState().close();assert.equal(k.getState().dialog,null)
console.log('PASS: approach serialization, cancellation, repeated put-down, return lock ownership/release, next pickup, independent lamp state and dialog close.')
