import { performance } from 'node:perf_hooks';
function linear(data,target){let c=0;for(let i=0;i<data.length;i++){c++;if(data[i].toLowerCase()===target.toLowerCase())return c;}return c;}
function binary(data,target,lo=0,hi=data.length-1,c=0){if(lo>hi)return c;const mid=Math.floor((lo+hi)/2);c++;const a=data[mid].toLowerCase(),b=target.toLowerCase();if(a===b)return c;return b<a?binary(data,b,lo,mid-1,c):binary(data,b,mid+1,hi,c);}
function measure(fn,data,target,repeats){const t=performance.now();for(let i=0;i<repeats;i++)fn(data,target);return (performance.now()-t)/repeats;}
const sizes=[100,200,400,600,800,1000], rows=[];
for(const n of sizes){const data=Array.from({length:n},(_,i)=>`Book Title ${String(i).padStart(6,'0')}`);const target=data[Math.floor(n*.83)];const reps=Math.max(100,Math.floor(50000/n));rows.push({n,linear:measure(linear,data,target,reps),binary:measure(binary,data,target,reps)});}
console.log(JSON.stringify(rows,null,2));
