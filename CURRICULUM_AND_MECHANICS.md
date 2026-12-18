# Curriculum and mechanics

This is a prerequisite graph in topological order. Read a row left to right. Each repair is both the physical analogy and the purpose. The trace is a worked input, operation and output. The expression doubles as executable Python or NumPy notation, assuming named helpers and imports. A failed trace suggests the check in the last column. The last column is an unseen application challenge, not a self-reported score. Proposed extensions do not imply the existing lectures teach them. Each future scene should bind its terms to the trace, offer step, rewind and zoom, and expose runnable examples before release.

|ID and prerequisite IDs|Problem, purpose and object|Input → mechanism → output|Equation or code|Misconception → failure|Independent application|
|---|---|---|---|---|---|
|01 Scalar • entry|Calibrate one depth gauge|5 down by 7 gives −2|`5-7`|Unsigned readings hide low tide|Repair a negative temperature|
|02 Vector • 01|Bundle simultaneous sensor readings|A=2 B=3 become ordered pair|`x=np.array([2,3])`|Swapped channels misroute readings|Reconnect a reordered weather feed|
|03 Matrix • 02|Stack stations by row|Two pairs make a 2×2 array|`X=np.stack([x,x+1])`|Axis mix reads one feature as one site|Extract column 2 of a new station bank|
|04 Tensor • 03|Pack frames without losing channels|4 RGB frames 8×8 give 768 scalars|`np.prod((4,8,8,3))`|Off-by-one slice leaks a frame|Slice a held-out camera batch|
|05 Function • 01|Transform a reading|3 doubles then shifts to 7|`f=lambda x:2*x+1`|Changing order yields 8|Rebuild a shifted sensor law|
|06 Derivative • 05|Read local slope on a terrain|x² at 3 has slope 6|`df=lambda x:2*x`|Height 9 mistaken for slope|Predict sign at −3 on a new surface|
|07 Probability • 01|Route uncertain events|3 hits in 4 gives .75|`p=3/4`|Frequency taken as certainty|Estimate error from new counts|
|08 Data • 02,04,07|Sort labels, groups and reward streams|Pixel 128 becomes .502 approximately|`128/255`|Using labels as inputs leaks target|Repack unseen grayscale samples|
|09 Split • 08|Keep evaluation independent|10 machines split 6/2/2 by ID|`6+2+2==10`|Windows from same engine leak across splits|Partition a new fleet before slicing|
|10 Input • 02,05|Sample the tide|Two readings produce x=(2,1)|`x=(2,1)`|Feature confused with parameter|Identify changing readings on a second tide|
|11 Connections • 10|Route each sensor once|Closed A passes 2, open B blocks|`p=x[0] if linked else 0`|Open wire confused with a valid zero|Repair swapped ports without shorting|
|12 Weight • 11|Select gain and sign|2 through −2 gives −4|`p=x[0]*-2`|Negative weight always negative fails at negative x|Invert an interference signal|
|13 Summation • 12|Merge contributions|−4 and 3 give −1|`s=sum([-4,3])`|Averaging changes scale|Combine three new channels|
|14 Bias • 13|Shift the baseline once|−1 plus 2 gives 1|`z=s+2`|Multiplying bias by input loses zero-input response|Set a night baseline|
|15 Threshold • 14|Open a binary switch|z=0 passes an inclusive gate|`int(z>=0)`|Strict comparison misses equality|Implement OR on unseen input order|
|16 Activation • 14|Protect lamp from reverse flow|−2 stops, +3 stays 3|`a=max(0,z)`|Binary switch would shrink 3 to 1|Pass two powers and suppress a third|
|17 Smooth gates • 05,06,16|Route graded confidence|σ(0)=.5, tanh(0)=0|`1/(1+np.exp(-z))`|Saturation shrinks gradients|Choose a bounded controller and show its slope|
|18 Output • 16|Drive lamp from the actual result|A=2 B=1 weights 2,−1 bias −1 → 2|`max(0,2*2-1-1)`|Preactivation displayed as brightness when negative|Light a fresh shipping lane over three inputs|
|19 Layers • 03,18|Connect a bank of hidden units|2→3 needs 6 weights and 3 biases|`h=np.maximum(0,x@W+b)`|Missing bias undercounts parameters|Wire a new fan-out and count parameters|
|20 Forward • 19|Assemble a complete path|x→hidden fan→two scores|`scores=h@V+c`|Pure affine stacks cannot bend boundary|Build an XOR separator with nonlinear hidden units|
|21 Softmax • 07,20|Share a fixed signal budget|Equal logits split equally|`p=softmax(scores-max(scores))`|Raw exponentials overflow|Stabilize scores 1000,1001|
|22 Loss • 07,18,21|Choose the cost of a miss|Target 1 prediction .8 gives BCE .223|`loss=-np.log(.8)`|Accuracy ignores confidence|Compare BCE, MAE, squared and Huber penalties for new errors|
|23 Descent • 06,22|Steer downhill|w=3, gradient 4 and η=.25 yield 2|`w-=eta*g`|Wrong sign ascends, large step overshoots|Recover a diverging descent|
|24 Chain rule • 06,20,22|Send error backward|Squared residual 2 with x=3 gives 12|`dw=2*(z-y)*x`|Dropping local derivative gives 4|Repair an extra gain stage|
|25 Backprop • 24,17|Accumulate branch contributions|Two returning gradients 3 and −2 give 1|`dh=sum(branch_grads)`|Last path overwrites earlier gradients|Check branched gradient with central differences|
|26 SGD • 09,23,25|Train on sampled batches|Two gradients 2,4 give mean 3|`w-=eta*np.mean(gs)`|Summed step depends on batch size|Reproduce one mini-batch update|
|27 Momentum • 26|Reduce zigzag with memory|v=2, μ=.5 and g=1 give 2|`v=mu*v+g; w-=eta*v`|Stale velocity after reset overshoots|Reset and navigate a new ravine|
|28 Adam • 27|Scale coordinates adaptively|First moment and squared gradient corrected at t=1|`w-=eta*(m/(1-b1**t))/(np.sqrt(v/(1-b2**t))+eps)`|Uncorrected early moments distort steps|Derive two unequal-coordinate updates|
|29 Generalization • 09,26|Choose unseen performance|Validation .4,.2,.3 restores epoch 2|`1+np.argmin(val)`|Tuning on test contaminates results|Detect overfit in fresh curves|
|30 Regularization • 22,29|Limit large gains|w=−2 adds 4λ for L2|`loss+=lam*np.sum(w*w)`|Confusing L1 and L2 alters gradients|Choose a penalty using held-out error|
|31 Dropout • 07,19,29|Train through missing units|Keep .5 makes retained 2 become 4|`h=h*mask/q if training else h`|Dropping at inference breaks repeatability|Verify the expected signal and evaluation path|
|32 Convolution • 04,13|Find a spatial edge|Patch right sum 12 left 4 yields 8|`np.sum(patch*K)`|Kernel flip changes sign under CNN convention|Anchor new extrema in Prism Reef|
|33 Stride • 32|Move sensing window by s|n=7 k=3 s=2 gives 3 positions|`(7-3)//2+1`|Using ceil invents an incomplete patch|Fit a different frame width|
|34 Padding • 33|Protect border coverage|n=5 k=3 p=1 s=1 keeps 5|`(n+2*p-k)//s+1`|Adding padding once shrinks output|Design boundary coverage for a new map|
|35 Pooling • 32|Compress local evidence|0,2,4,6 max 6 mean 3|`np.max(tile),np.mean(tile)`|Average erases peak|Preserve a sparse alarm across a tile|
|36 CNN • 19,34,35|Assemble a vision tower|3×3×2 times 4 filters gives 4 output channels|`(3*3*2+1)*4`|Treating shared weights as per-pixel inflates cost|Meet an unseen memory limit|
|37 Tokens • 08|Build sequence windows|5 tokens, width 3 give 3 windows|`len(ids)-3+1`|Bag features discard order|Separate reversed instructions|
|38 Embeddings • 03,37|Fetch a dense representation|ID 2 selects row 2|`e=E[2]`|ID distance need not encode similarity|Route a new word and count table parameters|
|39 RNN • 17,20,38|Retain sequential context|Zero state and input with zero bias yield zero|`h=np.tanh(W@x+U@h+b)`|Reset each step loses the past|Separate streams with identical endings|
|40 LSTM • 39|Retain and expose memory selectively|f=.5 c=2 i=0 gives cell 1|`c=f*c+i*g; h=o*np.tanh(c)`|Output gate confused with erasure|Trace forget, write, candidate and read on a fresh sensor|
|41 GRU • 39|Merge old and candidate state|Retention .75 on 4 with candidate 0 gives 3|`g=np.tanh(W@x+U@(r*h)); h=z*h+(1-z)*g`|Reversing update convention changes memory|Rebuild a reset event under this convention|
|42 Position • 38|Distinguish order in parallel|Same token plus distinct positions differs|`H=E[ids]+P`|Token identity alone hides location|Separate a reversed route|
|43 Query/key/value • 20,42|Address content by comparison|One row produces query, key and payload|`Q,K,V=H@Wq,H@Wk,H@Wv`|Routing keys as payload corrupts result|Repair a miswired retrieval|
|44 Attention • 21,43|Blend relevant payloads|Equal scores on 2 and 4 yield 3|`softmax_rows(Q@K.T/np.sqrt(d))@V`|Wrong axis or future leakage|Mask future logits before row softmax|
|45 Residual • 19|Keep identity path|Zero branch returns input|`y=x+F(x)`|Incompatible dimensions break addition|Insert a projection for new widths|
|46 Normalization • 03|Control feature scale|Equal features centre to zero|`y=gamma*(x-x.mean())/np.sqrt(x.var()+eps)+beta`|Pooling across examples changes layer norm|Choose per-token axes on a new batch|
|47 Transformer • 44,45,46|Stack attention and feedforward|Two pre-norm residual steps preserve width|`h=x+attn(norm(x)); y=h+ff(norm(h))`|Missing mask lets decoder cheat|Build a masked two-token predictor|
|48 Autoencoder • 19,22|Compress and reconstruct|Four readings shrink to two then expand|`err=np.mean((x-dec(enc(x)))**2)`|Identity shortcut defeats bottleneck|Spot anomalies on held-out engines|
|49 Generative model • 07,48|Sample plausible new signals|A noise draw maps to an observation|`sample=dec(mu+sigma*eps)`|Plain reconstruction does not ensure a usable prior|Test diversity from a trained latent prior|
|50 Transfer • 29,36|Reuse learned features|Frozen encoder feeds new head|`y=head(frozen(x))`|Updating frozen layers destroys baseline|Fit a small held-out task|
|51 Fine-tuning • 26,50|Adapt upper blocks|Unfreeze last block at small rate|`w-=small_eta*g`|Forgetting hurts earlier task|Compare both validation sets|
|52 Independent build • 28,31,41,47,49,51|Detect failures on unseen equipment|Group split, train, validate, lock then evaluate|`rmse=np.sqrt(np.mean((y-pred)**2))`|Leakage produces deceptive scores|Defend architecture, memory budget and error analysis on a new fleet|

## Existing mission crosswalk

Numbers on the right refer to the graph above. The mapping identifies related skills, including proposed extensions. Coverage of a full node requires its independent task.

1. Learning routes → 08
2. Signal audit → 07
3. Tensor ferry → 04
4. Digit dock → 08
5. Weighted wires → 10–14
6. Logic lights → 15
7. Hidden bridge → 19–20
8. Activation lab → 16–17
9. Class compass → 21
10. Loss gauge → 22
11. Downhill → 23
12. Reverse current → 24–25
13. Fading signal → 17,25
14. Split cargo → 09
15. Dense workshop → 19
16. Review loom → 37
17. Decision buoy → 07,29
18. Weight anchors → 30
19. Early stopping → 29
20. Edge finder → 32
21. Stride crossing → 33–34
22. Pooling tide → 35
23. Vision tower → 36
24. Word trails → 37–38
25. Echo loop → 39
26. Memory budget → 39–41
27. Gate station → 40
28. Memory beacon → 40
29. Engine watch → 09,52
30. Final transmission → 26,29,52

Momentum and GRU signs follow the listed convention. Adam updates m=b1*m+(1-b1)*g and v=b2*v+(1-b2)*g² before correction. Sigmoid gates shown as 0 or 1 are limiting or manually set examples. Use 0<q≤1 for inverted dropout. Generative sampling assumes an appropriate trained prior, such as a VAE with a standard normal prior and a KL term. In the test use zero mean and unit variance for prior draws. Until a scene has actual implementation and evidence, its row is a specification only.
