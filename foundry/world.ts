import {type Build} from './engine.ts'
import {neuron} from './neuron.ts'
import {routes,audit,tensor,pixel,logicGate,hidden,chambers,compass,losses} from './circuits.ts'
export const missions:Build[]=[
 neuron,
 routes,audit,tensor,pixel,logicGate,hidden,chambers,compass,losses
]
