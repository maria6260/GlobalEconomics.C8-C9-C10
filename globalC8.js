const distributionSelect =
document.getElementById("distribution");

const parameterContainer =
document.getElementById("parameterContainer");

const resultText =
document.getElementById("result");

function loadParameters(){

let type = distributionSelect.value;

let html = "";

switch(type){

case "uniform":

html=`
<h3>Uniform Parameters</h3>

<input id="a" type="number" value="0" placeholder="Lower">

<input id="b" type="number" value="10" placeholder="Upper">
`;
break;

case "triangular":

html=`
<h3>Triangular Parameters</h3>

<input id="a" type="number" value="0">

<input id="b" type="number" value="10">

<input id="c" type="number" value="5">
`;
break;

case "linear":

html=`
<h3>Linear Parameters</h3>

<input id="a" type="number" value="0">

<input id="b" type="number" value="10">

<select id="direction">
<option value="increasing">
Increasing
</option>

<option value="decreasing">
Decreasing
</option>

</select>
`;
break;

case "piecewise":

html=`
<h3>Piecewise Example</h3>

<p>0.1 on [0,5], 0.3 on [5,7]</p>
`;
break;

case "normal":

html=`
<h3>Normal Parameters</h3>

<input id="mean" type="number" value="0">

<input id="sd" type="number" value="1">
`;
break;
}

parameterContainer.innerHTML = html;

attachEvents();

drawDistribution();
}

function attachEvents(){

document.querySelectorAll("input,select")
.forEach(el=>{

el.addEventListener("input",
drawDistribution);

});
}

function pdf(type,x){

if(type==="uniform"){

let a=Number(document.getElementById("a").value);
let b=Number(document.getElementById("b").value);

return (x>=a && x<=b)
?1/(b-a):0;
}

if(type==="triangular"){

let a=Number(document.getElementById("a").value);
let b=Number(document.getElementById("b").value);
let c=Number(document.getElementById("c").value);

if(x<a || x>b) return 0;

if(x<=c)
return 2*(x-a)/((b-a)*(c-a));

return 2*(b-x)/((b-a)*(b-c));
}

if(type==="linear"){

let a=Number(document.getElementById("a").value);
let b=Number(document.getElementById("b").value);

let dir=
document.getElementById("direction").value;

if(x<a || x>b) return 0;

let t=(x-a)/(b-a);

return dir==="increasing"
?2*t/(b-a)
:2*(1-t)/(b-a);
}

if(type==="piecewise"){

if(x>=0 && x<5) return 0.1;

if(x>=5 && x<=7) return 0.3;

return 0;
}

if(type==="normal"){

let m=
Number(document.getElementById("mean").value);

let s=
Number(document.getElementById("sd").value);

return jStat.normal.pdf(x,m,s);
}

return 0;
}

function integrate(type,start,end){

let n=1000;

let dx=(end-start)/n;

let area=0;

for(let i=0;i<n;i++){

let x=start+i*dx;

area+=pdf(type,x)*dx;
}

return area;
}

function drawDistribution(){

let type=distributionSelect.value;

let x=[];
let y=[];

let min=-10;
let max=10;

if(type==="uniform" ||
type==="triangular" ||
type==="linear"){

min=
Number(document.getElementById("a").value)-2;

max=
Number(document.getElementById("b").value)+2;
}

if(type==="piecewise"){

min=-1;
max=8;
}

if(type==="normal"){

let m=
Number(document.getElementById("mean").value);

let s=
Number(document.getElementById("sd").value);

min=m-5*s;
max=m+5*s;
}

for(let i=0;i<500;i++){

let val=min+
(max-min)*i/499;

x.push(val);
y.push(pdf(type,val));
}

let bound1=
Number(document.getElementById("bound1").value);

let bound2=
Number(document.getElementById("bound2").value);

let mode=
document.getElementById("probType").value;

let shadeX=[];
let shadeY=[];

if(mode==="below"){

for(let i=0;i<x.length;i++){

if(x[i]<=bound1){

shadeX.push(x[i]);
shadeY.push(y[i]);
}
}
}

if(mode==="above"){

for(let i=0;i<x.length;i++){

if(x[i]>=bound1){

shadeX.push(x[i]);
shadeY.push(y[i]);
}
}
}

if(mode==="between"){

for(let i=0;i<x.length;i++){

if(x[i]>=bound1 &&
x[i]<=bound2){

shadeX.push(x[i]);
shadeY.push(y[i]);
}
}
}

let probability=0;

if(mode==="below"){

probability=
integrate(type,min,bound1);
}

if(mode==="above"){

probability=
integrate(type,bound1,max);
}

if(mode==="between"){

probability=
integrate(type,bound1,bound2);
}

resultText.textContent=
probability.toFixed(6);

let data=[

{
x,
y,
mode:"lines",
line:{
color:"#2563eb",
width:4
},
name:"PDF"
},

{
x:shadeX,
y:shadeY,
fill:"tozeroy",
type:"scatter",
mode:"lines",
line:{
color:"#38bdf8"
},
name:"Probability"
}
];

Plotly.newPlot(
"graph",
data,
{
title:`${type.toUpperCase()} Distribution`,
paper_bgcolor:"white",
plot_bgcolor:"white",
xaxis:{
title:"x"
},
yaxis:{
title:"f(x)"
}
},
{
responsive:true
}
);
}

distributionSelect.addEventListener(
"change",
loadParameters
);

loadParameters();