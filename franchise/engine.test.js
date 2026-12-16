const assert=require("node:assert/strict");const E=require("./engine.js");
for(const seed of [42,2027,999]){
 let s=E.newLeague(seed);assert.deepEqual(s,E.newLeague(seed));assert.equal(s.teams.length,30);assert.equal(new Set(s.teams.flatMap(t=>t.roster.map(p=>p.id))).size,450);
 for(let year=0;year<3;year++){
  assert(s.teams.every(t=>E.payroll(t)<=160.00001));
  let homes=Array(30).fill(0),aways=Array(30).fill(0);
  for(let day of s.schedule){assert.equal(new Set(day.flat()).size,30);for(let [a,b] of day){homes[a]++;aways[b]++}}
  assert(homes.every(n=>n===41)&&aways.every(n=>n===41));
  for(let i=0;i<82;i++)E.step(s);
  assert(s.teams.every(t=>t.w+t.l===82));assert.equal(s.teams.reduce((a,t)=>a+t.w,0),1230);assert.equal(s.results.length,1230);
  for(let g of s.results){assert.notEqual(g.h,g.v);assert.equal(g.homeBox.reduce((a,p)=>a+p.pts,0),g.h);assert.equal(g.awayBox.reduce((a,p)=>a+p.pts,0),g.v)}
  assert(E.trade(s,1,1,2));let n=0;while(s.phase==="playoffs"&&n++<106)E.step(s);
  assert.equal(s.phase,"offseason");assert.equal(s.series.length,15);assert(s.series.every(x=>Math.max(x.wa,x.wb)===4&&x.games.length>=4&&x.games.length<=7));
  assert.equal(s.history.length,year+1);
  s=JSON.parse(JSON.stringify(s));E.nextYear(s);assert(s.teams.every(t=>t.roster.length===15));assert.equal(new Set(s.teams.flatMap(t=>t.roster.map(p=>p.id))).size,450);
 }
}
console.log("Passed: nine seasons, deterministic generation, venues, standings, box scores, playoff progression, JSON round trip, roster integrity.");