import {seq,total,round} from './stop.js'
import {dot,softmax,sigmoid,bce,act,chain,scan,edge,pool,lstm,experiment,width} from './math.js'
import {early} from './early.js'
const fmt=n=>Number(n.toFixed(6))
const vec=a=>'['+a.map(fmt).join(', ')+']'
const mult=(x,w)=>x.map((a,i)=>a+' × '+w[i]).join(' + ')
const pair=(k,x)=>[k,String(x)]
export function problem(id,v=0,params={}){
 const options=[]
 function choice(key,label,values,initial=values[0]){
   const value=values.includes(params[key])?params[key]:initial
   options.push({key,label,values,value})
   return value
 }
 const k=v%3,j=v%2, plus=v%5
 const select=(label,x,init)=>choice('mode',label,x,init)
 function task(prompt,items,rows,steps,why,code,h1,h3,extra={}){
   const labels=Object.keys(items), answers=Object.values(items)
   const result=labels.map((s,i)=>s+' = '+fmt(answers[i])).join(' · ')
   return {options,prompt,labels,answers,rows,steps:[...steps,result],why,code,hints:[h1,steps[0],h3],...extra}
 }
 switch(id){
 case 0:{
   const tasks=[['Predict delays from labeled voyages','Supervised'],['Group similar unlabeled logs','Unsupervised'],['Steer a ship using reward points','Reinforcement'],['Learn prices from past sales','Supervised'],['Cluster unknown bird calls','Unsupervised'],['Learn turns from a reward signal','Reinforcement']]
   const names=['Supervised','Unsupervised','Reinforcement']
   const set=seq(3,i=>tasks[(i+v)%tasks.length])
   const picks=set.map(([label],i)=>choice('route'+i,'Route '+(i+1),['Choose',...names]))
   const wrong=set.findIndex((a,i)=>picks[i]!==a[1])
   return task('Route each message by how it learns. Then count how many routes use labeled examples.',{'Labeled routes':set.filter(x=>x[1]===names[0]).length},set.map(([s],i)=>pair('Signal '+(i+1),s)),set.map(([s,t])=>s+' → '+t),'AI includes machine learning. Deep learning uses many learned layers. Classification predicts categories and regression predicts quantities.','X, y = features, labels','Look for labels, hidden groups, or rewards.','Use supervised for target labels, unsupervised for groups and reinforcement for rewards.',{issue:wrong<0?'':'Recheck route '+(wrong+1)+'. Look at the feedback the learner gets.'})
 }
 case 1:{
   const t=select('Threshold',[.4,.5,.65],.5)
   const scores=[.92,.84,.69,.59,.47,.35,.22,.13],actual=[1,j,1,0,1,j,0,k===2?1:0]
   const cnt=[0,0,0,0]
   scores.forEach((p,i)=>cnt[2*actual[i]+Number(p>=t)]++)
   const [tn,fp,fn,tp]=cnt
   return task('A score at or above the threshold triggers an alarm. Reconstruct the confusion matrix and give ratios from 0 to 1.',{TP:tp,FP:fp,FN:fn,TN:tn,Accuracy:(tp+tn)/8,Precision:tp/(tp+fp),Recall:tp/(tp+fn)},scores.map((p,i)=>pair('p = '+p,'Actual '+actual[i])),[`${scores[0]} ≥ ${t} and label 1 → TP`,`TP ${tp}, FP ${fp}, FN ${fn}, TN ${tn}`,`Precision uses ${tp+fp} alarms. Recall uses ${tp+fn} actual events.`],'Precision measures how often alarms are right. Recall measures how many real events you catch. Accuracy can hide a rare class.','pred = scores >= threshold','Start with the true label. A false positive is an alarm on a negative case.','Accuracy = (TP+TN)/N. Precision = TP/(TP+FP). Recall = TP/(TP+FN).',{kind:'scores'})
 }
 case 2:{
   const n=6+k,h=4+j,w=5+k,b=select('Slice start',[0,1,2],1),end=n-1
   const crop=choice('crop','Crop border',[0,1],1)
   const shape=[end-b,h-2*crop,w-2*crop]
   return task('Slice a batch of grayscale images. The stop index is excluded. Find the result shape and number of stored values.',{Images:shape[0],Height:shape[1],Width:shape[2],Rank:3,Values:shape.reduce((x,y)=>x*y)},[['uint8 · shape',vec([n,h,w])],['Slice',`X[${b}:${end}, ${crop}:${h-crop}, ${crop}:${w-crop}]`]],[`Images = ${end} − ${b}`,`Remove ${crop} pixel(s) from each side. Shape = ${vec(shape)}`],'A scalar has rank 0, a vector 1, a matrix 2. A sequence batch has three axes. Adding channels to a batch of images gives rank 4, adding time gives rank 5. dtype describes each value.',`X[${b}:${end}, ${crop}:${h-crop}, ${crop}:${w-crop}]`,'Count axes separately from their lengths.','Multiply the lengths of the three surviving axes.',{kind:'stack',shape})
 }
 case 3:{
   const x=[102,153,204][k],n=[60000,10000,1200][k],b=select('Batch size',[32,64,128],128)
   return task('Prepare a digit for a Dense layer. Scale its selected pixel and count the batches needed for one complete epoch, including a partial last batch.',{'Scaled pixel':x/255,'Flat width':784,Batches:Math.ceil(n/b)},[['Images',n],['Each','28 × 28 grayscale'],['Selected pixel',x],['Scale','0 … 255 → 0 … 1']],[`One image has 28 × 28 entries.`,`Pixel = ${x} / 255. Batches = ceil(${n} / ${b}).`],'MNIST has 60,000 train and 10,000 test images. Reshaping preserves pixel count. A 10-way softmax can score digits 0 through 9.','X = images.reshape(-1, 784).astype("float32") / 255','Flatten one sample at a time.','For batches divide by batch size and round up.',{kind:'digit',x})
 }
 case 4:{
   const x=[1+k,2,-1],w=[select('First weight',[-1,.5,1,2],.5),1,-2],b=choice('bias','Bias',[-5,-1,0,2],-1),z=dot(x,w)+b
   return task('Send three inputs through a neuron. Compute its signal before and after ReLU.',{'Weighted sum + bias':z,ReLU:Math.max(0,z)},[['Inputs',vec(x)],['Weights',vec(w)],['Bias',b]],[mult(x,w)+' = '+dot(x,w),`Add ${b} once. z = ${z}. Apply max(0,z).`],'A weight scales one input. Bias shifts the whole decision boundary. ReLU clips negative signals.','z = x @ w + b\na = max(0, z)','Multiply pairs before adding the bias.','ReLU passes positive z unchanged.',{kind:'net',nodes:[x,['Σ'],['ReLU']],weights:w})
 }
 case 5:{
   const target=j?'OR':'AND'
   const w=select('Shared weight',[.5,1,1.5,2],1),b=choice('bias','Bias',[-3,-2,-1.5,-1,-.5,0],0)
   const rows=[[0,0],[0,1],[1,0],[1,1]]
   const want=rows.map(x=>+(total(x)>=(j?1:2)))
   const got=rows.map(x=>+(total(x)*w+b>=0))
   const bad=got.findIndex((x,i)=>x!==want[i])
   return task(`Build an ${target} gate. Tune weight and bias until all four lamps match, then count the lit outputs. A lamp lights when z ≥ 0.`,{'Lit lamps':total(want)},rows.map((x,i)=>[vec(x),`${got[i]} → target ${want[i]}`]),[`For [0,0] the score is the bias. It must be negative.`,`With weight 1, bias ${j?-.5:-1.5} works. Other boundaries are possible.`],'One perceptron separates two groups with one linear boundary. XOR needs a more complex decision rule.','y = int(w * (x1 + x2) + b >= 0)','Check the first mismatched row.','For OR one active input should pass. For AND it must take two.',{issue:bad<0?'':`Input ${vec(rows[bad])} gives ${got[bad]}. Adjust the threshold.`})
 }
 case 6:{
   const x=[1+k,2],W=[[.5,1],[-1,1]],b=select('Hidden bias',[-1,0,.5],0)
   const h=W.map(w=>Math.max(0,dot(x,w)+b)),z=dot(h,[.6,-.4])+.1
   return task('Compute both ReLU units, then feed them to a linear output. Rows contain the weights of one unit each.',{h1:h[0],h2:h[1],Output:z},[['x',vec(x)],['Hidden rows','[0.5, 1] and [−1, 1]'],['Output','[0.6, −0.4] · bias 0.1']], [...W.map((w,i)=>`h${i+1} = ReLU(${mult(x,w)} + ${b}) = ${h[i]}`),`Output = ${mult(h,[.6,-.4])} + 0.1`],'The shared scalar bias is broadcast to both hidden units. Each layer receives the preceding activations.','h = np.maximum(W @ x + b, 0)\ny = h @ out_w + 0.1','Use a separate dot product per row.','Multiply the activated hidden values by the output weights.',{kind:'net',nodes:[x,['h1','h2'],['ŷ']]})
 }
 case 7:{
   const f=select('Activation',['Sigmoid','Tanh','ReLU','Leaky'],['Sigmoid','Tanh','Leaky'][k]),x=choice('x','Input',[-3,-2,-1,1,2,3],j?2:-1)
   const [y,d]=act(f,x)
   return task('Read the response and compute its local derivative. Leaky ReLU uses α = 0.01.',{Output:y,Slope:d},[['Input',x],['Rule',{Sigmoid:'1 / (1 + exp(−x))',Tanh:'tanh(x)',ReLU:'max(x, 0)',Leaky:'max(x, 0.01x)'}[f]]],[`At ${x}, ${f} gives ${fmt(y)}.`,{Sigmoid:'Multiply output by 1 minus itself.',Tanh:'Subtract the squared output from 1.',ReLU:'Use slope 1 above zero and 0 below.',Leaky:'Use slope 1 above zero and 0.01 below.'}[f]],'Nonlinearities let stacked layers bend a boundary. Sigmoid saturates near 0 and 1. A leaky slope keeps a small gradient for negative inputs.','a = activation(z)','Use the derivative of the selected function.','Sigmoid slope = a(1−a). Tanh slope = 1−a². For a straight segment use rise/run.',{kind:'curve',fn:t=>act(f,t)[0],x})
 }
 case 8:{
   const z=[2+k,-1,1+j],t=select('True class',[0,1,2],k),p=softmax(z)
   return task('Normalize three logits. Find the probability of the true class and its categorical cross-entropy.',{Probability:p[t],Loss:-Math.log(p[t])},z.map((x,i)=>['Class '+i,x]),[`Subtract max = ${Math.max(...z)} before exponentiating.`,`Softmax = ${vec(p)}. Take −ln of entry ${t}.`],'Softmax divides each exponential by the sum. Subtracting a common offset preserves probabilities and avoids overflow.','p = softmax(z)\nloss = -np.log(p[target])','Class IDs start at 0. Use natural logarithms.','Divide the selected exponential by the sum of all three.',{kind:'bars'})
 }
 case 9:{
   const f=select('Loss',['MSE','MAE','Huber','BCE'],['Huber','BCE','MSE'][k])
   const y=[1,0,1],p=f==='BCE'?[.8,.1+plus*.1,.65]:[2,-2-k,1.5]
   const a=y.map((t,i)=>{let e=Math.abs(p[i]-t);return {MSE:e*e,MAE:e,Huber:e<=1?.5*e*e:e-.5}[f]??bce(t,p[i])})
   return task('Measure the first error cost and the mean cost across all samples. Huber uses δ = 1.',{'First cost':a[0],Mean:total(a)/3},p.map((x,i)=>['Target '+y[i],fmt(x)]),[`Sample 1 costs ${fmt(a[0])}.`,`Costs = ${vec(a)}. Sum and divide by 3.`],'MSE squares errors, MAE uses magnitudes. Huber softens the influence of outliers. Binary cross-entropy prices the probability of the observed class.', 'loss = np.mean(costs)',{MSE:'Square each residual.',MAE:'Take absolute residuals.',Huber:'Use 0.5e² up to |e| = 1, then |e| − 0.5.',BCE:'Use −ln(p) for 1 and −ln(1−p) for 0.'}[f],'Average the individual costs after applying the rule.',{kind:'bars'})
 }
 case 10:{
   const x=select('Weight',[-2,0,1,3,4,5],j?5:0),rate=choice('rate','Learning rate',[.1,.25,.5,.8,1.1],.1)
   const t=3-k,fn=a=>(a-t)**2,g=2*(x-t),w=x-rate*g
   return task(`Follow L(w) = (w − ${t})². Predict the next weight and the loss there.`,{Gradient:g,'New weight':w,'New loss':fn(w)},[['Current w',x],['Current loss',fn(x)]],[`Slope = 2 × (${x} − ${t}) = ${g}`,`w′ = ${x} − ${rate} × ${g} = ${fmt(w)}`,`L(w′) = ${fmt(fn(w))}`],'Move opposite the derivative. For this quadratic, rates above 1 amplify the distance from the minimum unless already there.','w -= lr * 2 * (w - target)','Differentiate first. Keep the sign.','Subtract rate × slope and evaluate the loss again.',{kind:'curve',fn,x,w})
 }
 case 11:{
   const x=2+k,w=select('Weight',[1,2,3,4],3),b=1,y=5+j,z=w*x+b,g=2*(z-y)
   return task('Reverse a linear neuron with squared loss. Update both parameters at rate 0.1.',{Loss:(z-y)**2,'∂L/∂w':g*x,'∂L/∂b':g,'Next w':w-.1*g*x,'Next b':b-.1*g},[['Input',x],['Bias',b],['Target',y],['Loss','(z − y)²']],[`z = ${w} × ${x} + 1 = ${z}`,`∂L/∂z = 2 × (${z} − ${y}) = ${g}`,`Weight path × ${x}. Bias path × 1. Subtract both scaled gradients.`],'Backpropagation multiplies local derivatives along a path. If paths rejoin, their gradient contributions add.','dz = 2 * (w*x + b - y)\ndw, db = dz*x, dz','Start at z = wx + b. This loss has no factor of one half.','The local derivative of z with respect to w is x.',{kind:'net',nodes:[[x],['z'],['L']],weights:[w]})
 }
 case 12:{
   const n=select('Depth',[2,3,4],4),w=choice('w','Shared initial value',[.5,.8,1],.5)
   const {a,grad}=chain(1+k,seq(n,()=>w),1)
   return task('All layers use sigmoid, distinct weights initially equal, zero bias and target 1. Compute the first gradient under squared loss.',{'Final output':a.at(-1),'∂L/∂w₁':grad[0]},[['Input',1+k],['Depth',n],['Loss','(a − 1)²']],[...a.slice(1).map((y,i)=>`a${i+1} = σ(${fmt(a[i])} × ${w}) = ${fmt(y)}`),...grad.map((g,i)=>`∂L/∂w${i+1} = ${fmt(g)}`).reverse()],'Repeated small derivatives shrink the early signal. The sigmoid derivative is at most 0.25.','d = 2 * (a[-1] - 1)\n# reverse each layer\nd *= h * (1 - h)','Start with the output derivative 2(a−1).','Multiply each sigmoid derivative, all later weights and the initial input.',{kind:'net',nodes:a.map((x,i)=>[i?'a'+i:x]),tol:.0000051,precision:'Use at least 5 decimal places'})
 }

 case 13:{
   const n=[25000,12000,8000][k],test=select('Test fraction',[0,.2,.25],.2),val=choice('val','Validation fraction of total',[.1,.2,.4],.2)
   const used=choice('use','Select epochs on',['Training','Validation','Test'])
   return task('Divide the records into disjoint groups. Choose which group guides epoch selection.',{Training:n*(1-test-val),Validation:n*val,Test:n*test},[['All samples',n],['Features',3],['Label','Binary']],[`Reserve ${n} × ${test} = ${n*test} for final testing.`,`Reserve ${n*val} for validation. Subtract both reserves.`],'Fit preprocessing and weights on training data only. Use validation for choices. Keep test records unseen for final evaluation. A zero fraction assumes an external test set.','X_train, X_val, X_test = split_by_id(X)','Both fractions use the original sample count.','Use validation for model selection and leave the test set alone.',{issue:used==='Validation'?'':'Which set can guide decisions without leaking the final result?',kind:'split',test,val})
 }
 case 14:{
   const input=select('Input width',[3,784,10000],k===2?3:10000),h=choice('units','Hidden units',[8,16,32],[16,32,8][k]),depth=choice('depth','Hidden layers',[1,2,3],2)
   const shape=[input,...seq(depth,()=>h),1],costs=shape.slice(1).map((n,i)=>(shape[i]+1)*n)
   return task('Assemble a binary classifier. Count weights and biases for each Dense layer, then sum them.',{...Object.fromEntries(costs.map((_,i)=>pair('Layer '+(i+1),0)).map(([s],i)=>[s,costs[i]])),Total:total(costs)},[['Hidden','ReLU'],['Output','Sigmoid · binary cross-entropy']],costs.map((c,i)=>`Layer ${i+1} = (${shape[i]} + 1) × ${shape[i+1]} = ${c}`),'Each output unit learns a weight per input plus one bias. Build the layers, compile with optimizer and loss, then fit and inspect history.','params = (input_dim + 1) * units','Bias count equals output width.','Repeat (previous width + 1) × new width for each layer.',{kind:'net',nodes:shape.map(n=>[n])})
 }
 case 15:{
   const ids=[[2,4,2,1],[0,3,3,5],[4,1,4,0]][k]
   const bits=seq(6,i=>Number(ids.includes(i)))
   const input=seq(6,i=>Number(params['bit'+i]===1))
   const bad=bits.findIndex((b,i)=>b!==input[i])
   return task('Light each token ID that occurs in the review. Then enter the vector width and how many positions are active.',{Width:6,Active:total(bits)},[['Token IDs',vec(ids)],['Vocabulary','0 to 5']],ids.map(i=>'Set column '+i+' to 1. Repeats keep the same bit.').concat('Vector '+vec(bits)),'A multi-hot review loses order and frequency. A vocabulary cap bounds memory. IMDB uses 25,000 training reviews. A width of 10,000 allows indices 0–9,999, even if some never appear.','X = np.zeros((N, vocab))\nX[i, ids] = 1','Each column represents a unique word ID.','Mark each unique ID once. Count ones separately from width.',{kind:'bits',input,issue:bad<0?'':'Check column '+bad+' against the original IDs.'})
 }
 case 16:{
   const p=[[.84,.28,.56],[.11,.68,.92],[.43,.18,.77]][k],t=select('Positive at',[.5,.6,.7])
   const d=p.map(x=>Math.abs(x-t)),pred=p.map(x=>+(x>=t))
   return task('Classify the three reviews as 1 or 0. Identify the review nearest the chosen decision boundary.',{'Review 1':pred[0],'Review 2':pred[1],'Review 3':pred[2],'Closest ID':d.indexOf(Math.min(...d))+1},p.map((x,i)=>['Review '+(i+1),x]),p.map((x,i)=>`${x} → ${pred[i]} · distance ${fmt(d[i])}`),'One sigmoid output estimates the positive class. The complement gives the negative probability. Changing a threshold changes decisions without retraining.','labels = (p >= threshold).astype(int)','Label 1 starts at the threshold.','Calculate the absolute distance to the threshold for each review.',{kind:'bars'})
 }
 case 17:{
   const w=[-2,1+k,.5],lam=select('λ',[.01,.1,.2],.1),f=choice('penalty','Method',['L1','L2'],j?'L2':'L1')
   const terms=w.map(x=>f==='L1'?Math.abs(x):x*x),cost=total(terms)*lam
   return task('Regularize the weights. The original loss is 0.35. Exclude bias from the penalty.',{Penalty:cost,'Total loss':.35+cost},w.map((x,i)=>['Weight '+(i+1),x]),[`${f} terms = ${vec(terms)}`,`${lam} × ${total(terms)} = ${fmt(cost)}`],'L1 encourages sparsity. L2 adds λΣw². With plain SGD its penalty gradient 2λw shrinks each weight before the data update.','total_loss = data_loss + strength * penalty','Use magnitudes for L1 and squares for L2.','Multiply the sum by λ once. Add the original loss.',{kind:'bars'})
 }
 case 18:{
   const q=early(v,choice)
   return {...q,options,steps:[...q.steps,`Stop ${q.answers[0]} · restore ${q.answers[1]}`]}
 }
 case 19:case 21:{
   const conv=id===19,ks=conv?3:2
   const s=conv?select('Stride',[1,2],j?2:1):2
   const mode=conv?'conv':select('Reduce',['max','mean'],j?'mean':'max')
   const n=conv?5:4,im=seq(n,r=>seq(n,c=>conv&&k===0?Number(c>=3)*(4+plus):((r*5+c*3+r*c+plus+1)%9)))
   const kernel=conv?edge:pool, out=scan(im,kernel,s,0,mode)
   const index=Number.isInteger(params.cell)&&params.cell>=0&&params.cell<out.cells.length?params.cell:0
   const items=Object.fromEntries(out.output.map((x,i)=>['Y['+Math.floor(i/out.m)+','+i%out.m+']',x]))
   const lines=out.cells.map(({r,c,products,patch,value},i)=>`Y[${Math.floor(i/out.m)},${i%out.m}] · start (${r},${c}) · ${conv?products.join(' + '):mode+' '+vec(patch)} = ${value}`)
   return task(conv?'Tap a landing to position the filter. Complete the whole feature map. Use cross-correlation with no flip or bias.':'Scan each 2 × 2 window with stride 2. Fill the reduced map in row order.',items,[['Input',n+' × '+n],['Window',ks+' × '+ks],['Output',out.m+' × '+out.m]],lines,conv?'An edge filter responds to differences between neighboring regions. Each output is one sum of products.':'Max pooling preserves the strongest local response. Mean pooling preserves the local average.',conv?'Y[r,c] = (patch * kernel).sum()':'Y[r,c] = patch.'+mode+'()',conv?'Multiply matching cells in the highlighted region.':'Reduce only the four highlighted cells.',conv?'Subtract the left column sum from the right column sum.':'For a mean divide by 4. For a maximum keep one largest value.',{kind:'grid',im,kernel,out,index,conv})
 }
 case 20:{
   const n=[6,7,8][k],s=select('Stride',[1,2],2),p=choice('p','Zero border',[0,1],1),c=choice('c','Channels',[1,3],3),f=choice('f','Filters',[4,8,16],8)
   const m=width(n,3,s,p)
   return task('Slide a bank of 3 × 3 filters over a square image. Include one bias per filter. Padding is symmetric.',{'Output side':m,Depth:f,Parameters:(9*c+1)*f},[['Input',`${n} × ${n} × ${c}`],['Filter count',f]],[`Padded side = ${n} + 2 × ${p} = ${n+2*p}`,`Side = floor((${n+2*p} − 3)/${s}) + 1`,`Each filter sees ${c} channels and uses ${9*c+1} parameters.`],'One filter spans every input channel and produces one map. Parameters are reused at every spatial position. With stride 1 a one-pixel border preserves the side here.','m = (n + 2*p - 3) // stride + 1','Padding grows both sides. Stride moves the origin.','Use (9C + 1)F for parameters.',{kind:'pads',n,s,p,c,f})
 }
 case 22:{
   const n=6,im=seq(n,r=>seq(n,c=>+(c>=2+k)*2+(r+j)%3))
   const direction=select('Filter',['Vertical','Horizontal'],j?'Horizontal':'Vertical')
   const filter=direction==='Vertical'?edge:edge[0].map((_,i)=>edge.map(row=>row[i]))
   const a=scan(im,filter).output.map(x=>Math.max(0,x)),map=seq(4,i=>a.slice(4*i,4*i+4))
   const flat=scan(map,pool,2,0,'max').output
   const logits=[total(flat)*.1,1],probs=softmax(logits)
   return task('Pass the image through valid convolution, ReLU and 2 × 2 max pooling at stride 2. Flatten. Score class 0 with 0.1 × sum, class 1 with 1.',{'Flat width':flat.length,'Logit 0':logits[0],'P(class 0)':probs[0]},[['Input','6 × 6'],['Conv','3 × 3 · stride 1'],['Classes',2]],['After ReLU '+vec(a),'Max pool → '+vec(flat),'Logits '+vec(logits)+' → '+vec(probs)],'Flattening changes the shape without changing the count. The dense head turns local features into logits and softmax probabilities.','flat = max_pool(relu(conv(X))).flatten()\np = softmax([0.1*flat.sum(), 1])','Shrink 6 to 4 with the valid kernel, then halve each side.','Use exp(logit 0) divided by the sum of both exponentials.',{kind:'vision',im,filter,map,flat})
 }
 case 23:{
   const set=[['wind','near','port'],['storm','near','port','now'],['wind','near','port','now','now']][k]
   const vocab=['wind','near','port','storm','now']
   const n=select('N-gram',[1,2,3],2),dim=choice('dim','Vector width',[2,4,8],2),freeze=choice('freeze','Vectors',['Frozen','Trainable'])
   const ids=set.map(x=>vocab.indexOf(x)+1)
   return task('Tokenize the message using the dictionary. Row 0 is reserved for padding. Count contiguous n-grams and trainable embedding entries.',{'First ID':ids[0],'N-grams':set.length-n+1,'Trainable entries':freeze==='Frozen'?0:6*dim},[['Message',set.join(' ')],['IDs 1–5',vocab.join(' · ')]],['Token IDs '+vec(ids),seq(set.length-n+1,i=>set.slice(i,i+n).join(' ')).join(' / '),`6 × ${dim} stored entries. Frozen rows get no updates.`],'One-hot uses a vocabulary-wide vector. Embeddings look up a smaller dense row per token. GloVe uses co-occurrence information and can be frozen.','X = embedding[token_ids]','Shift the window one word at a time.','Include the padding row when counting entries. Frozen vectors contribute zero trainable entries.',{kind:'tokens',set,n})
 }
 case 24:{
   const x=[[.2,.5,-1],[-1,.5,.2],[.2,-1,.5]][k]
   if(select('Order',['Forward','Reverse'])==='Reverse')x.reverse()
   const u=choice('u','Recurrent weight',[.25,.5,1],.5)
   let last=0
   const h=x.map(t=>last=Math.tanh(t+u*last))
   return task('Unroll three inputs. Start with h₀ = 0, input weight 1, bias 0. Output probability is σ(2h₃). Keep full precision.',{h1:h[0],h2:h[1],h3:h[2],Probability:sigmoid(2*last)},[['Inputs',vec(x)],['State','tanh(xₜ + U hₜ₋₁)']],h.map((v,i)=>`h${i+1} = tanh(${x[i]} + ${u} × ${fmt(h[i-1]||0)}) = ${fmt(v)}`),'The same weights act at every time step. Reversing tokens changes the history even when the bag of words is identical.','h = np.tanh(x_t + U*h)\np = sigmoid(2*h)','Pass each new state into the next step.','Apply the sigmoid only after doubling the third state.',{kind:'net',nodes:x.map((_,i)=>['h'+(i+1)])})
 }
 case 25:{
   const d=select('Input width',[2,3,5,8],[5,3,2][k]),h=choice('h','Units',[2,3,4],j?3:4),g=choice('g','Cell',['RNN','LSTM'],j?'LSTM':'RNN')==='RNN'?1:4
   const frozen=6*d,cost=g*h*(h+d+1)
   return task('Budget a frozen six-row embedding table, one recurrent layer and a one-neuron sigmoid head. Assume one bias per unit per gate.',{Frozen:frozen,Recurrent:cost,Trainable:cost+h+1,Total:frozen+cost+h+1},[['Embedding rows',6],['Gate factor',g],['Head','H → 1']],[`Each gate has ${h} × (${d} + ${h} + 1) parameters.`,`Multiply by ${g}. Head adds ${h+1}. Embedding stores ${frozen}.`],'A SimpleRNN uses one transform. An LSTM uses four. The time dimension adds no new weights. Some frameworks store two bias vectors per gate.','params = gates * H * (D + H + 1)','Include both input and previous hidden connections.','Add the frozen table only to the overall total.',{kind:'net',nodes:[[d],[h],[1]]})
 }

 case 26:case 27:{
   const h=[.2+.1*k,.5],x=select('New input',[.5,1,1.5,2],[1,1.5,2][k]),c=[.8,.4]
   const W=[[[0,1,1,1],[.2,1,-1,-1]],[[0,0,0,-1],[0,0,0,1]],[[0,.5,0,.5],[0,1,1,0]],[[0,0,0,1],[0,0,0,-.5]]]
   const {joined,gates,slots}=lstm(h,x,c,W),names=['Forget','Input','Candidate','Output']
   const common={kind:'gates',gates,slots,names}
   if(id===26){
     const g=names.indexOf(choice('gate','Path',names,names[v%4])),rows=gates[g]
     const [a,b]=rows
     return task('Stack the old hidden vector and the new input. Score both rows. Apply tanh for the candidate, sigmoid for other gates.',{'Score 1':a.z,'Score 2':b.z,'Value 1':a.out,'Value 2':b.out},[['[h, x]',vec(joined)],...rows.map((r,i)=>['Row '+(i+1),vec(r.w)+' · bias '+r.bias])],rows.flatMap((r,i)=>[`Slot ${i+1} · ${mult(joined,r.w)} + ${r.bias} = ${r.z}`,`${g===2?'tanh':'σ'}(${r.z}) = ${r.out}`]),'Each row is a dot product. Sigmoid scales the amount flowing through. The candidate can also write negative information.','z = W @ np.r_[h, x] + b','Multiply in the order h₁, h₂, x.','Add the bias before the nonlinear activation.',{...common,g})
   }
   const [a,b]=slots
   return task('Update both slots. Round each product, sum, tanh and output to two decimal places. Report the slot keeping more old content.',{c1:a.cell,c2:b.cell,h1:a.hidden,h2:b.hidden,'Kept more (ID)':a.keep>b.keep?1:2},[['Previous c',vec(c)],...gates.map((g,i)=>[names[i],vec(g.map(r=>r.out))])],slots.flatMap((r,i)=>[`Slot ${i+1} · kept ${r.keep} + written ${r.write} = ${r.cell}`,`tanh(${r.cell}) ≈ ${r.t}. Multiply by ${gates[3][i].out} → ${r.hidden}`]),'Cell state carries memory forward. The hidden state exposes only the output-gated tanh of that memory.','c = f * c_old + i * g\nh = o * np.tanh(c)','Multiply element by element. Keep and write are separate paths.','Compare f × previous memory for the two slots. The output gate affects h, not c.',{...common,g:-1,tol:.00001})
 }
 case 28:{
   const t=60+10*k,w=select('Window',[10,25,50],50),end=210+10*k
   const cut=choice('cut','Split by',['Window','Engine ID'])
   const e=[2,-3,1+k]
   return task('Build stride-one windows for one engine. Its last observed cycle is T. Cap remaining useful life at 125. Compute RMSE for three independent predictions.',{Windows:t-w+1,'Capped RUL':Math.min(125,end-t),RMSE:Math.sqrt(dot(e,e)/3)},[['T',t],['Failure cycle',end],['Errors',vec(e)]],[`The first window ends at cycle ${w}. Count through ${t} inclusive.`,`RUL = min(125, ${end} − ${t})`,`Mean squared error = ${dot(e,e)} / 3. Take its square root.`],'Split engine IDs first. Fit scaling on training engines only. Compare a recurrent model against a simple baseline using unseen engines. These are synthetic cycles.','windows = T - W + 1\nrmse = np.sqrt(np.mean(errors**2))','Overlapping windows from one engine share data.','Count the first valid window too. Use the square root after averaging squared errors.',{kind:'timeline',w,t,issue:cut==='Engine ID'?'':'Windows may share the same engine. Choose a leakage-safe split.'})
 }
 case 29:{
   const seed=select('Seed',[17,31,53],[17,31,53][k]),rate=choice('lr','Learning rate',[.05,.25,.8],.25),batch=choice('batch','Batch',[4,8,24],4),epochs=choice('epochs','Epochs',[6,10,12],10)
   const penalty=choice('l2','L2',[0,.05,.2])
   const head=choice('head','Output',['Linear','Sigmoid'])
   const cost=choice('loss','Objective',['MAE','BCE'])
   const report=choice('report','Select using',['Training','Validation','Test'])
   const r=experiment(seed,rate,batch,epochs,penalty)
   const correct=r.results.filter(row=>Number(row[3]>=.5)===row[2]).length
   const best=r.history[r.epoch-1]
   const ready=head==='Sigmoid'&&cost==='BCE'&&report==='Validation'
   return task('Wire two sensors to one binary output using log loss. Choose a safe checkpoint criterion. Read the best epoch and evaluate eight held-out alarms at threshold 0.5.',{'Restore epoch':r.epoch,'Correct alarms':correct,'Test accuracy':correct/8},[['Synthetic samples','24 train · 8 validation · 8 test'],['Model','2 weights + bias · SGD']],r.history.map((e,i)=>`Epoch ${i+1} · [w₁,w₂,b] ${vec(e.w)} · val ${fmt(e.val)}`).concat(`Use epoch ${r.epoch} with validation BCE ${fmt(best.val)}. Compare each p ≥ 0.5 with its label.`),'A sigmoid and binary cross-entropy fit binary alarms. Validation selects the weights. A held-out accuracy estimates generalization only if you do not tune against it. This small live run uses seeded synthetic data.','p = sigmoid(X @ w + b)\nw -= lr * (X.T @ (p-y) / len(y) + 2*l2*w)','Select the minimum validation loss. Ignore training loss when selecting.','Count both correct positives and correct negatives. Divide by 8.',{kind:'train',ready,r,issue:ready?'':'Use a probability output, binary log loss and the validation split.'})
 }
 default:throw new RangeError('Unknown mission')
 }
}
