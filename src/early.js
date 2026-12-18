import {seq,round,stop} from './stop.js'

export function early(v,option) {
  const patience=option('patience','Patience',[1,2,3],2)
  const val=[.93,.73,.61,...[[.48,.42,.45,.49,.52,.55,.64],[.64,.49,.38,.41,.42,.51,.55],[.52,.47,.48,.37,.41,.46,.51]][v%3]]
  const train=seq(10,i=>round(.88*Math.pow(.79,i)))
  const {epoch,end,trace}=stop(val,patience)
  return {
    kind:'chart', data:{train,val}, prompt:'A beacon is memorizing its training data. Mark the last epoch to run and the checkpoint to restore.',
    labels:['Stop after epoch','Restore epoch'], answers:[end,epoch],
    hints:['Watch validation loss, even when training loss keeps falling.','A lower value resets the wait. Epoch 3 has a validation loss of 0.61.','Start at the lowest value so far. Count consecutive misses up to patience, then restore the best checkpoint seen.'],
    steps:trace.map(x=>`Epoch ${x.t} · validation ${x.loss} · best ${x.best} at epoch ${x.epoch} · wait ${x.wait}/${patience}`),
    code:'EarlyStopping(monitor="val_loss", patience='+patience+', restore_best_weights=True)',
    why:'Training can keep improving while unseen predictions get worse. Restore the lowest validation loss reached before stopping. These curves are a teaching example.'
  }
}
