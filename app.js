
const $=id=>document.getElementById(id);
const FED={single:{adj:8600,th:[8000,20800,60025,117125,216325,272550,669375]},mfj:{adj:12900,th:[20300,45900,124350,238550,436950,549400,813950]},hoh:{adj:8600,th:[16325,34575,85975,125425,224625,280875,677675]}};
const RATES=[0,.10,.12,.22,.24,.32,.35,.37];
function bracketTax(income,th){let tax=0;for(let i=0;i<th.length;i++){const lo=th[i],hi=(i+1<th.length?th[i+1]:Infinity);if(income>lo)tax+=(Math.min(income,hi)-lo)*RATES[i+1];}return tax;}
const ST={
 VA:{ded:8750,br:[[3000,.02],[5000,.03],[17000,.05],[1e12,.0575]]},
 IL:{ded:2925,br:[[1e12,.0495]]},
 PA:{ded:0,br:[[1e12,.0307]]},
 MI:{ded:5900,br:[[1e12,.0425]]},
 IN:{ded:1000,br:[[1e12,.0295]]},
 NC:{ded:12750,br:[[1e12,.0349]]},
 GA:{ded:15000,br:[[1e12,.0519]]},
 CA:{ded:5540,br:[[10412,.01],[24684,.02],[38959,.04],[54081,.06],[68350,.08],[349137,.093],[418961,.103],[698271,.113],[1e12,.123]],extra:.012},
 NY:{ded:8000,br:[[8500,.04],[11700,.045],[13900,.0525],[80650,.055],[215400,.06],[1077550,.0685],[5e6,.0965],[25e6,.103],[1e12,.109]]},
 TX:{ded:0,br:[[1e12,0]]},
 FL:{ded:0,br:[[1e12,0]]},
 NJ:{ded:1000,br:[[20000,.014],[35000,.0175],[40000,.035],[75000,.05525],[500000,.0637],[1e12,.0897]],extra:.011},
};
function stateTax(code,gross,status){const s=ST[code];if(!s)return 0;let ded=s.ded*(status==='mfj'?2:1);let inc=Math.max(0,gross-ded),tax=0,prev=0;for(const[cap,r]of s.br){if(inc>prev)tax+=(Math.min(inc,cap)-prev)*r;prev=cap;}return tax+(s.extra?gross*s.extra:0);}
let mode='salary';
function setMode(m){mode=m;$('bSalary').className=m==='salary'?'on':'';$('bHourly').className=m==='hourly'?'on':'';$('salaryBox').style.display=m==='salary'?'block':'none';$('hourlyBox').style.display=m==='hourly'?'block':'none';calc();}
const fmt=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmt0=n=>'$'+Math.round(n).toLocaleString('en-US');
function calc(){
 const periods=+$('freq').value,status=$('status').value,state=$('state').value;
 let gross;
 if(mode==='salary'){gross=+$('salary').value||0;}
 else{const rate=+$('rate').value||0,hrs=+$('hours').value||0,ot=+$('overtime').value||0;gross=(rate*hrs+rate*1.5*ot)*52;}
 const k401=gross*(+$('k401').value||0)/100;
 const health=(+$('health').value||0)*periods;
 const credits=+$('credits').value||0,extra=(+$('extra').value||0)*periods;
 const local=gross*(+$('local').value||0)/100;
 const fedWage=Math.max(0,gross-k401-health);
 const f=FED[status];
 let fed=Math.max(0,bracketTax(Math.max(0,fedWage-f.adj),f.th)-credits)+extra;
 const ficaWage=Math.max(0,gross-health);
 const ss=Math.min(ficaWage,192300)*.062;
 const med=ficaWage*.0145+Math.max(0,ficaWage-200000)*.009;
 const st=stateTax(state,Math.max(0,gross-k401-health),status);
 const net=gross-k401-health-fed-ss-med-st-local;
 $('netCheck').textContent=fmt(net/periods);
 $('netYear').textContent=fmt0(net)+' a year  ·  '+fmt(net/12)+' a month  ·  you keep '+(gross?Math.round(net/gross*100):0)+'% of gross pay';
 const rows=[['Gross pay',gross],['401(k) contribution',-k401],['Health insurance (pre-tax)',-health],['Federal income tax',-fed],['Social Security (6.2%)',-ss],['Medicare (1.45%)',-med],['State tax',-st],['Local tax',-local],['Take-home pay',net]];
 $('rows').innerHTML=rows.map(r=>'<tr'+(r[0]==='Take-home pay'?' style="font-weight:800"':'')+'><td>'+r[0]+'</td><td>'+fmt(r[1]/periods)+'</td><td>'+fmt0(r[1])+'</td></tr>').join('');
 const parts=[['Take-home',net,'#0a7c5c'],['Federal tax',fed,'#0b5fa5'],['Social Security + Medicare',ss+med,'#e08a00'],['State + local tax',st+local,'#7c4dbd'],['401(k) + health',k401+health,'#c0392b']];
 $('bars').innerHTML=parts.filter(p=>p[1]>0).map(p=>'<div class="sub">'+p[0]+' — '+fmt0(p[1])+' ('+(gross?Math.round(p[1]/gross*100):0)+'%)</div><div class="bar"><i style="width:'+(gross?p[1]/gross*100:0)+'%;background:'+p[2]+'"></i></div>').join('');
 let c=0,seg='';parts.filter(p=>p[1]>0).forEach(p=>{const a=gross?p[1]/gross*360:0;seg+='<circle r="70" cx="90" cy="90" fill="none" stroke="'+p[2]+'" stroke-width="34" stroke-dasharray="'+(a/360*439.8)+' 439.8" transform="rotate('+(c-90)+' 90 90)"/>';c+=a;});
 $('donut').innerHTML=seg+'<text x="90" y="86" text-anchor="middle" font-size="15" font-weight="800" fill="#0f1e2e">'+(gross?Math.round(net/gross*100):0)+'%</text><text x="90" y="106" text-anchor="middle" font-size="11" fill="#5a6b7c">take-home</text>';
 window._result='Take-home pay: '+fmt(net/periods)+' per paycheck ('+fmt0(net)+'/year) on '+fmt0(gross)+' gross. Federal '+fmt0(fed)+', Social Security '+fmt0(ss)+', Medicare '+fmt0(med)+', state '+fmt0(st)+'. Calculated at '+location.href;
 const q=new URLSearchParams({m:mode,s:$('salary').value,r:$('rate').value,h:$('hours').value,st:state,f:status,p:periods,k:$('k401').value});
 history.replaceState(null,'','?'+q.toString());
}
function copyResult(){navigator.clipboard&&navigator.clipboard.writeText(window._result||'');$('copyBtn').textContent='Copied ✓';setTimeout(()=>$('copyBtn').textContent='Copy result',1600);}
function shareLink(){navigator.clipboard&&navigator.clipboard.writeText(location.href);$('shareBtn').textContent='Link copied ✓';setTimeout(()=>$('shareBtn').textContent='Share link',1600);}
window.addEventListener('DOMContentLoaded',()=>{
 const q=new URLSearchParams(location.search);
 const defState=document.body.dataset.state; if(defState)$('state').value=defState;
 if(q.get('s'))$('salary').value=q.get('s'); if(q.get('r'))$('rate').value=q.get('r'); if(q.get('h'))$('hours').value=q.get('h');
 if(q.get('st'))$('state').value=q.get('st'); if(q.get('f'))$('status').value=q.get('f'); if(q.get('p'))$('freq').value=q.get('p'); if(q.get('k'))$('k401').value=q.get('k');
 document.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',calc));
 setMode(q.get('m')==='hourly'?'hourly':'salary');
});
