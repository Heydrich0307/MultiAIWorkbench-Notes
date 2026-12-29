// Run in the browser console on a local test page with synthetic data.
console.log(JSON.stringify((()=>{
 const row=document.createElement('div'),m={sender:'Grok',source:'auto',at:'2025-02-08T05:40:12Z'};
 const runs=[];
 for(let i=0;i<6;i++){
 const start=performance.now();
 for(let n=0;n<1000;n++)window.groupMessageMeta(row,m,false);
 if(i)runs.push(Math.round((performance.now()-start)*10)/10)
 }
 const d=new Date(m.at);
 return {runs,correct:row.querySelector('time').textContent===d.toLocaleDateString()+' '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
})()));
