const fitBtn =
document.getElementById("fitButton");

const distribution =
document.getElementById("distribution");

const graph =
document.getElementById("graph");

function parseData(){

let text =
document.getElementById("dataInput").value;

return text
.split(/[\s,]+/)
.map(Number)
.filter(v=>!isNaN(v));
}

document
.getElementById("fileInput")
.addEventListener("change",e=>{

const file=e.target.files[0];

if(!file) return;

const reader=new FileReader();

reader.onload=function(event){

document.getElementById("dataInput")
.value=event.target.result;

};

reader.readAsText(file);

});

fitBtn.addEventListener(
"click",
fitDistribution
);

function fitDistribution(){

const data=parseData();

if(data.length<2){

alert("Please enter data.");

return;
}

const type=
distribution.value;

switch(type){

case "uniform":
fitUniform(data);
break;

case "triangular":
fitTriangular(data);
break;

case "linear":
fitLinear(data);
break;

case "piecewise":
fitPiecewise(data);
break;

case "normal":
fitNormal(data);
break;
}
}

function histogramTrace(data){

return {

x:data,

type:"histogram",

histnorm:"probability density",

marker:{
color:"#38bdf8"
},

opacity:.65,

name:"Histogram"
};
}

function fitUniform(data){

const a=Math.min(...data);
const b=Math.max(...data);

document.getElementById("parameters")
.innerHTML=
`
<b>a:</b> ${a.toFixed(4)}<br>
<b>b:</b> ${b.toFixed(4)}
`;

let x=[];
let y=[];

for(let i=a-1;i<=b+1;i+=0.05){

x.push(i);

y.push(
(i>=a && i<=b)
?1/(b-a)
:0
);
}

drawGraph(data,x,y);

document.getElementById("interpretation")
.innerHTML=
"Uniform fit assumes all values inside the interval are equally likely.";
}

function fitNormal(data){

const mean=
jStat.mean(data);

const sd=
jStat.stdev(data,true);

document.getElementById("parameters")
.innerHTML=
`
<b>Mean:</b> ${mean.toFixed(4)}<br>
<b>Std Dev:</b> ${sd.toFixed(4)}
`;

let x=[];
let y=[];

for(
let i=mean-4*sd;
i<=mean+4*sd;
i+=0.05
){

x.push(i);

y.push(
jStat.normal.pdf(
i,
mean,
sd
)
);
}

drawGraph(data,x,y);

document.getElementById("interpretation")
.innerHTML=
"Normal distribution fit based on sample mean and standard deviation.";
}

function fitTriangular(data){

const a=Math.min(...data);

const b=Math.max(...data);

const c=jStat.mean(data);

document.getElementById("parameters")
.innerHTML=
`
<b>Lower:</b> ${a.toFixed(4)}<br>
<b>Mode:</b> ${c.toFixed(4)}<br>
<b>Upper:</b> ${b.toFixed(4)}
`;

let x=[];
let y=[];

for(let i=a;i<=b;i+=0.05){

x.push(i);

if(i<=c){

y.push(
2*(i-a)/
((b-a)*(c-a))
);

}else{

y.push(
2*(b-i)/
((b-a)*(b-c))
);

}
}

drawGraph(data,x,y);

document.getElementById("interpretation")
.innerHTML=
"Triangular fit estimated using min, mean and max.";
}

function fitLinear(data){

const a=Math.min(...data);

const b=Math.max(...data);

document.getElementById("parameters")
.innerHTML=
`
<b>Lower:</b> ${a.toFixed(4)}<br>
<b>Upper:</b> ${b.toFixed(4)}
`;

let x=[];
let y=[];

for(let i=a;i<=b;i+=0.05){

x.push(i);

y.push(
2*(i-a)/
Math.pow(b-a,2)
);
}

drawGraph(data,x,y);

document.getElementById("interpretation")
.innerHTML=
"Linear increasing PDF estimated over observed interval.";
}

function fitPiecewise(data){

const min=Math.min(...data);
const max=Math.max(...data);

const mid=(min+max)/2;

document.getElementById("parameters")
.innerHTML=
`
<b>Interval 1:</b>
[${min.toFixed(2)},${mid.toFixed(2)}]
<br>

<b>Interval 2:</b>
[${mid.toFixed(2)},${max.toFixed(2)}]
`;

let x=[
min,
mid,
mid,
max
];

let y=[
0.5/(mid-min),
0.5/(mid-min),
0.5/(max-mid),
0.5/(max-mid)
];

drawGraph(data,x,y);

document.getElementById("interpretation")
.innerHTML=
"Piecewise uniform model using two equal-probability regions.";
}

function drawGraph(data,x,y){

const pdf={

x:x,

y:y,

type:"scatter",

mode:"lines",

line:{
width:4,
color:"#f97316"
},

name:"Fitted PDF"
};

Plotly.newPlot(
graph,

[
histogramTrace(data),
pdf
],

{

paper_bgcolor:"rgba(0,0,0,0)",

plot_bgcolor:"white",

font:{
color:"white"
},

title:
"Histogram and Fitted PDF",

xaxis:{
title:"Value"
},

yaxis:{
title:"Density"
}
}
);
}