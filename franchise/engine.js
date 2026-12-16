/* Dependency-free franchise engine; shared by browser and Node tests. */
(function(root){
"use strict";
const cities="Boston Brooklyn New York Philadelphia Toronto Chicago Cleveland Detroit Indiana Milwaukee Atlanta Charlotte Miami Orlando Washington Denver Minnesota Oklahoma Portland Utah Golden-State LA-Clippers LA-Lakers Phoenix Sacramento Dallas Houston Memphis New-Orleans San-Antonio".split(" ");
const mascots="Owls Comets Knights Pilots Foxes Bulls Forge Motors Racers Stags Hawks Hornets Heat Magic Sentinels Peaks Wolves Thunder Pines Jazz Waves Stars Gold Suns Kings Mustangs Rockets Bears Pelicans Spurs".split(" ");
const first="Aaron Adrian Alex Andre Caleb Cameron Chris Darius Devin Elijah Evan Isaiah Jalen James Jordan Kai Leo Luca Marcus Miles Noah Owen Rafael Sam Theo Victor Xavier Zach".split(" ");
const last="Adams Allen Banks Brooks Carter Chen Clark Davis Ellis Foster Garcia Grant Hall Hayes Hill Jackson James Kim Lee Lewis Martin Miller Moore Nguyen Parker Reed Rivera Ross Scott Smith Taylor Walker Wang White Young".split(" ");
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function int(s,a,b){return a+Math.floor(random(s)*(b-a+1))}
function normal(s){return (random(s)+random(s)+random(s)+random(s)-2)*1.73}
function player(s,rookie=false,pos=int(s,0,4)){
 const base=clamp(Math.round((rookie?64:72)+normal(s)*9),48,96), age=rookie?int(s,19,22):int(s,19,35);
 const p={id:s.nextId++,name:first[int(s,0,first.length-1)]+" "+last[int(s,0,last.length-1)],pos:["PG","SG","SF","PF","C"][pos],age,ovr:base,pot:clamp(base+int(s,0,Math.max(2,30-age))*2,base,99),salary:0,years:int(s,1,4),gp:0,pts:0,reb:0,ast:0};
 for(const key of ["shoot","def","pass","board"])p[key]=clamp(base+int(s,-12,12)+(key==="board"?pos*3-6:key==="pass"?6-pos*3:0),40,99);
 p.salary=salary(p);return p;
}
function salary(p){return Math.round(clamp(1.5+(p.ovr-55)**2/42,1.5,45)*10)/10}
function payroll(t){return Math.round(t.roster.reduce((a,p)=>a+p.salary,0)*10)/10}
function rotation(t){return [...t.roster].sort((a,b)=>b.ovr-a.ovr).slice(0,10)}
function rating(t){const r=rotation(t);return r.reduce((a,p,i)=>a+p.ovr*(10-i),0)/55}
function makeSchedule(s){
 let ring=Array.from({length:30},(_,i)=>i), rounds=[];
 for(let r=0;r<29;r++){let pairs=[];for(let i=0;i<15;i++){let a=ring[i],b=ring[29-i];pairs.push((r+i)%2?[b,a]:[a,b])}rounds.push(pairs);ring.splice(1,0,ring.pop())}
 let out=[...rounds,...rounds.map(r=>r.map(([a,b])=>[b,a]))];
 // Twenty-four more rounds, paired with alternating venues to ensure 41 home games.
 for(let i=0;i<12;i++){let r=rounds[i];out.push(r,r.map(([a,b])=>[b,a]))}
 for(let i=out.length-1;i>0;i--){let j=int(s,0,i);[out[i],out[j]]=[out[j],out[i]]}return out;
}
function newLeague(seed=Date.now(),user=0){
 let s={version:1,seed:seed>>>0,nextId:1,year:2027,user,day:0,phase:"season",teams:[],schedule:[],results:[],series:[],history:[],news:[],market:[],prospects:[]};
 for(let i=0;i<30;i++){let quality=int(s,-5,5);let t={id:i,name:cities[i].replaceAll("-"," ")+" "+mascots[i],w:0,l:0,pf:0,pa:0,titles:0,roster:[],pace:"balanced",focus:"balanced"};for(let j=0;j<15;j++){let p=player(s,false,j%5);p.ovr=clamp(p.ovr+quality,48,97);p.pot=Math.max(p.pot,p.ovr);for(let k of ["shoot","def","pass","board"])p[k]=clamp(p[k]+quality,40,99);p.salary=salary(p);t.roster.push(p)}let total=payroll(t);if(total>150)for(let p of t.roster)p.salary=Math.max(1.5,Math.floor(p.salary*145/total*10)/10);s.teams.push(t)}
 s.schedule=makeSchedule(s);return s;
}
function standings(s,conf){return s.teams.filter(t=>conf===undefined||Math.floor(t.id/15)===conf).sort((a,b)=>b.w-a.w||(b.pf-b.pa)-(a.pf-a.pa)||a.id-b.id)}
function allocate(s,total,weights){let sum=weights.reduce((a,b)=>a+b,0);let raw=weights.map(w=>total*w/sum),out=raw.map(Math.floor);let remain=total-out.reduce((a,b)=>a+b,0);let order=raw.map((v,i)=>i).sort((a,b)=>(raw[b]-out[b])-(raw[a]-out[a]));for(let i=0;i<remain;i++)out[order[i]]++;return out}
function game(s,home,away,regular=true){
 let a=s.teams[home],b=s.teams[away],ra=rotation(a),rb=rotation(b);
 const avg=(r,k)=>r.reduce((sum,p)=>sum+p[k],0)/r.length;
 let pace=(a.pace==="fast"?4:a.pace==="slow"?-4:0)+(b.pace==="fast"?4:b.pace==="slow"?-4:0);
 const score=(t,o,r,q,bonus)=>clamp(Math.round(109+pace+(rating(t)-rating(o))*0.75+(avg(r,"shoot")-avg(q,"def"))*.23+(t.focus==="offense"?2:0)-(o.focus==="defense"?2:0)+bonus+normal(s)*11),75,158);
 let h=score(a,b,ra,rb,2.5),v=score(b,a,rb,ra,0);if(h===v){if(random(s)<.5)h++;else v++}
 function box(r,points){let weights=r.map((p,i)=>Math.pow(Math.max(1,p.shoot+p.ovr-85),1.7)*(i<5?34:13)*(0.65+random(s)*.7));let pts=allocate(s,points,weights),reb=allocate(s,int(s,36,52),r.map((p,i)=>p.board*(i<5?2:1)*(0.5+random(s)))),ast=allocate(s,int(s,18,31),r.map((p,i)=>p.pass*(i<5?2:1)*(0.5+random(s))));return r.map((p,i)=>{if(regular){p.gp++;p.pts+=pts[i];p.reb+=reb[i];p.ast+=ast[i]}return {id:p.id,name:p.name,pts:pts[i],reb:reb[i],ast:ast[i]}})}
 let result={day:s.day+1,home,away,h,v,homeBox:box(ra,h),awayBox:box(rb,v)};
 if(regular){a.pf+=h;a.pa+=v;b.pf+=v;b.pa+=h;if(h>v){a.w++;b.l++}else{b.w++;a.l++}s.results.push(result)}return result;
}
function startPlayoffs(s){s.phase="playoffs";s.series=[];for(let c=0;c<2;c++){let ids=standings(s,c).slice(0,8).map(t=>t.id);for(let [a,b] of [[0,7],[3,4],[1,6],[2,5]])s.series.push({round:1,a:ids[a],b:ids[b],wa:0,wb:0,games:[]})}}
function step(s){if(s.phase==="season"){for(let [a,b] of s.schedule[s.day])game(s,a,b);s.day++;if(s.day===82)startPlayoffs(s);return}
 if(s.phase!=="playoffs")return;
 let round=Math.max(...s.series.map(x=>x.round)), active=s.series.filter(x=>x.round===round),x=active.find(x=>Math.max(x.wa,x.wb)<4);
 if(!x)return;let n=x.wa+x.wb,home=[0,1,4,6].includes(n)?x.a:x.b,away=home===x.a?x.b:x.a,g=game(s,home,away,false);x.games.push(g);let winner=g.h>g.v?home:away;if(winner===x.a)x.wa++;else x.wb++;
 if(active.every(x=>Math.max(x.wa,x.wb)===4)){let winners=active.map(x=>x.wa===4?x.a:x.b);if(round===4){let champ=s.teams[winners[0]];champ.titles++;s.history.push({year:s.year,champ:champ.name,record:champ.w+"-"+champ.l});offseason(s)}else{for(let i=0;i<winners.length;i+=2){let [a,b]=winners.slice(i,i+2);if(s.teams[b].w>s.teams[a].w)[a,b]=[b,a];s.series.push({round:round+1,a,b,wa:0,wb:0,games:[]})}}}
}
function offseason(s){s.phase="offseason";s.market=[];s.prospects=Array.from({length:60},()=>player(s,true)).sort((a,b)=>b.pot-a.pot);for(let t of s.teams){let keep=[];for(let p of t.roster){p.age++;p.years--;let change=p.age<=25?int(s,-1,4):p.age>=32?int(s,-5,0):int(s,-2,2);p.ovr=clamp(p.ovr+change,45,p.pot);for(let k of ["shoot","def","pass","board"])p[k]=clamp(p[k]+change,40,99);if(p.age>=38&&random(s)<.5)continue;if(p.years<=0){p.salary=salary(p);p.years=0;s.market.push(p)}else keep.push(p)}t.roster=keep} s.market.sort((a,b)=>b.ovr-a.ovr)}
function sign(s,id,years=2){if(s.phase!=="offseason")return "Free agency is closed.";let t=s.teams[s.user],p=s.market.find(p=>p.id===id);if(!p)return "Player unavailable.";if(t.roster.length>=15)return "Roster full.";if(payroll(t)+p.salary+(14-t.roster.length)*1.5>160.00001)return "Insufficient cap space.";p.years=clamp(Math.floor(years)||2,1,4);t.roster.push(p);s.market=s.market.filter(q=>q.id!==id);return ""}
function draft(s,id){if(s.phase!=="offseason"||s.drafted)return "Draft pick unavailable.";let p=s.prospects.find(p=>p.id===id),t=s.teams[s.user];if(!p||t.roster.length>=15)return "No roster slot or prospect.";p.salary=2;p.years=3;if(payroll(t)+2+(14-t.roster.length)*1.5>160.00001)return "Insufficient cap space.";t.roster.push(p);s.prospects=s.prospects.filter(q=>q.id!==id);s.drafted=true;return ""}
function trade(s,otherId,giveId,takeId){if(s.phase!=="season"||s.day>=41)return "Trade deadline has passed.";let a=s.teams[s.user],b=s.teams[otherId];if(!b||a===b)return "Choose another team.";let p=a.roster.find(p=>p.id===giveId),q=b.roster.find(p=>p.id===takeId);if(!p||!q)return "Select two players.";let value=p=>p.ovr+(p.pot-p.ovr)*.45-Math.max(0,p.age-27)*.7-p.salary*.12;if(value(p)<value(q)-1.5)return "Rejected: rival wants more value.";if(payroll(a)-p.salary+q.salary>160.00001||payroll(b)-q.salary+p.salary>160.00001)return "Trade exceeds salary cap.";a.roster=a.roster.map(x=>x===p?q:x);b.roster=b.roster.map(x=>x===q?p:x);return ""}
function nextYear(s){if(s.phase!=="offseason")return;for(let t of standings(s).reverse()){if(t.id!==s.user&&t.roster.length<15&&s.prospects.length&&payroll(t)+2+(14-t.roster.length)*1.5<=160.00001){let p=s.prospects.shift();p.salary=2;p.years=3;t.roster.push(p)}while(t.roster.length<15){let i=s.market.findIndex(p=>payroll(t)+p.salary+(14-t.roster.length)*1.5<=160.00001);let p;if(i>=0){p=s.market.splice(i,1)[0];p.years=2}else{p=player(s);p.ovr=Math.min(p.ovr,62);p.pot=Math.max(p.ovr,65);p.salary=1.5;p.years=1}t.roster.push(p)}t.w=t.l=t.pf=t.pa=0;for(let p of t.roster)p.gp=p.pts=p.reb=p.ast=0} s.year++;s.day=0;s.phase="season";s.results=[];s.series=[];s.schedule=makeSchedule(s);s.market=[];s.prospects=[];s.drafted=false}
const api={newLeague,step,nextYear,standings,rating,payroll,sign,draft,trade,cities,mascots};if(typeof module!=="undefined")module.exports=api;else root.Franchise=api;
})(globalThis);