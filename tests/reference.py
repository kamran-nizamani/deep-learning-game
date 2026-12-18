"""An independent NumPy oracle for the JavaScript fixtures. Run from repo root."""
import json
import subprocess
import numpy as np

probe = """
import {experiment, chain, scan, edge, softmax, dot, act} from './src/math.js'
import {create, trace, tides} from './src/forge-core.js'
const g=create(), samples=[]
g.links=[0,1]
for(const level of [0,1])for(const mirror of [false,true]){
 g.level=level;g.mirror=mirror
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let b=-3;b<=3;b++){
   g.weights=[i,j,b]
   for(const [k,[a,c]] of tides(g).entries())samples.push([a,c,i,j,b,trace(g,k).y])
 }
}
const image=[[1,1,4,4,3],[0,1,8,4,2],[0,2,9,5,1],[2,1,7,3,0],[3,2,4,4,2]]
const query=[1,2], keys=[[2,0],[0,1],[1,0]],values=[2,4,5]
console.log(JSON.stringify({samples,image,edge,map:scan(image,edge).cells.map(c=>c.value),
 attention:dot(softmax(keys.map(k=>dot(query,k)/Math.sqrt(2))),values),
 gates:[-2,0,3].map(x=>['Sigmoid','Tanh','ReLU','Leaky'].map(n=>act(n,x)[0])),
 net:chain(.8,[.45,-.55],1),training:experiment(11,.1,24,3)}))
"""
data = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", probe]))
same = np.testing.assert_allclose
rows = np.array(data["samples"])
same(np.maximum(0, np.sum(rows[:,:2]*rows[:,2:4], axis=1)+rows[:,4]), rows[:,5])
patches = np.lib.stride_tricks.sliding_window_view(np.array(data["image"]), (3,3))
same((patches * data["edge"]).sum(axis=(-2,-1)).flatten(), data["map"])
q = np.array([1,2])
scores = np.array([[2,0],[0,1],[1,0]]) @ q / np.sqrt(2)
prob = np.exp(scores)/np.exp(scores).sum()
same(prob @ [2,4,5], data["attention"])

def sigmoid(x):
    return 1/(1+np.exp(-x))

for x, gates in zip([-2.,0.,3.], data["gates"]):
    same([sigmoid(x),np.tanh(x),max(0,x),max(x,.01*x)], gates)

def loss(w):
    return (sigmoid(w[1]*sigmoid(.8*w[0]))-1)**2

w = np.array([.45,-.55])
same(loss(w), data["net"]["loss"])
for direction, grad in zip(np.eye(2),data["net"]["grad"]):
    step = direction*1e-5
    same((loss(w+step)-loss(w-step))/2e-5, grad, atol=1e-9)

model=data["training"]
train=np.array(model["train"])
X=np.column_stack((train[:,:2],np.ones(len(train))))
y=train[:,2]
w=np.array(model["history"][0]["w"])
for entry in model["history"][1:]:
    w -= .1 * (X.T @ (sigmoid(X@w)-y))/len(y)
    same(w,entry["w"],atol=1e-12)
    same(np.mean(np.logaddexp(0,X@w)-y*(X@w)),entry["train"])
print("NumPy",np.__version__,len(rows),"neuron outputs, activation, loss, gradients, SGD, CNN and attention passed")
