import type { ParkingSpace, Vehicle } from './types';
export interface AllocationResult { space:ParkingSpace; score:number; reasons:string[] }
export function allocateSpace(spaces:ParkingSpace[],vehicle:Vehicle):AllocationResult|null {
 const candidates=spaces.filter(s=>s.lotId==='lot-a'&&s.status==='available'&&s.width>=vehicle.width+0.2&&s.length>=vehicle.length+0.3&&s.height>=vehicle.height+0.1&&(!vehicle.electric||s.ev)&&(!vehicle.accessible||s.accessible));
 if(!candidates.length)return null;
 const scored=candidates.map(space=>{
  const nearLift=['01','02','03'].some(n=>space.number.endsWith(n));
  const distance=100-(Number(space.number.slice(1))-1)*2.5;
  const navigation=space.floor==='B1'?100:space.floor==='B2'?75:55;
  const preference=vehicle.preferNearLift?(nearLift?100:55):75;
  const convenience=space.ev&&vehicle.electric?100:80;
  const score=.4*distance+.25*navigation+.2*preference+.15*convenience;
  const reasons=[`車高限制 ${space.height.toFixed(1)} m 符合`,'車寬與車長符合'];
  if(vehicle.electric)reasons.push('符合電動車充電需求');
  if(vehicle.accessible)reasons.push('符合無障礙車位需求');
  if(vehicle.preferNearLift&&nearLift)reasons.push('靠近電梯');
  return {space,score,reasons};
 });
 scored.sort((a,b)=>b.score-a.score); return scored[0];
}
export interface Node {id:string;x:number;y:number;label:string}
interface Edge {from:string;to:string;cost:number}
const nodes:Node[]=[
 {id:'entry',x:36,y:170,label:'入口'},{id:'cross1',x:150,y:170,label:'主車道'},
 {id:'cross2',x:270,y:170,label:'分流點'},{id:'lift',x:390,y:80,label:'電梯'},
 {id:'cross3',x:390,y:170,label:'轉彎處'},{id:'cross4',x:500,y:170,label:'車道末端'}
];
export function buildRoute(target:ParkingSpace):{nodes:Node[];path:Node[]} {
 const goal:Node={id:'goal',x:target.x+30,y:target.y+220,label:`${target.floor} ${target.number}`};
 const all=[...nodes,goal];
 const edges:Edge[]=[
  {from:'entry',to:'cross1',cost:1},{from:'cross1',to:'cross2',cost:1},
  {from:'cross2',to:'cross3',cost:1},{from:'cross3',to:'cross4',cost:1},
  {from:'cross2',to:'lift',cost:1.3},{from:'lift',to:'cross3',cost:1.3},
  {from:'cross4',to:'goal',cost:Math.hypot(goal.x-500,goal.y-170)/100},
  {from:'cross3',to:'goal',cost:Math.hypot(goal.x-390,goal.y-170)/100}
 ];
 const dist:Record<string,number>={entry:0},prev:Record<string,string>={},unvisited=new Set(all.map(n=>n.id));
 while(unvisited.size){
  let current:string|undefined;
  for(const id of unvisited)if(current===undefined||(dist[id]??Infinity)<(dist[current]??Infinity))current=id;
  if(!current||!Number.isFinite(dist[current]??Infinity))break;
  if(current==='goal')break;
  unvisited.delete(current);
  for(const edge of edges.filter(e=>e.from===current||e.to===current)){
   const next=edge.from===current?edge.to:edge.from;
   if(!unvisited.has(next))continue;
   const alt=(dist[current]??Infinity)+edge.cost;
   if(alt<(dist[next]??Infinity)){dist[next]=alt;prev[next]=current;}
  }
 }
 const ids=['goal'];
 while(ids[0]!=='entry'&&prev[ids[0]])ids.unshift(prev[ids[0]]);
 return {nodes:all,path:ids.map(id=>all.find(n=>n.id===id)!).filter(Boolean)};
}