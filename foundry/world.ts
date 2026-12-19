import {type Build} from './engine.ts'
import {neuron} from './neuron.ts'
import {routes,audit,tensor,pixel,logicGate,hidden,chambers,compass,losses} from './circuits.ts'
import {descent,reverse,fade,split,dense,review,decisions,regularize,stopping} from './gradients.ts'
import {vision,stride,heat,tower} from './vision.ts'
import {tokens,echo,budget,gateLab,keepWrite,engine} from './memory.ts'
import {train,attention,xorTrain,decoder} from './learning.ts'
export const missions:Build[]=[
 neuron,
 routes,audit,tensor,pixel,logicGate,hidden,chambers,compass,losses,
 descent,reverse,fade,split,dense,review,decisions,regularize,stopping,
 vision,stride,heat,tower,
 tokens,echo,budget,gateLab,keepWrite,engine,
 train,attention,xorTrain,decoder
]
