import type { ChangeEvent, FormEvent } from "react";
import type { Activity, Annex, Mode, CurrentInput, FutureInput } from "../lib/tax";
export type Fields = Record<string,string>;
export const defaults26: Fields = {activity:"trade",rev:"6500",rbt:"78000",cost:"2630",fs:"0",yearrev:"78000",localp:"0",localr:"0",payroll:"0",exclude:"0",creditp:"0",creditc:"0",adjust:"0",extraS:"0"};
export const defaults27: Fields = {mode:"mei",gross:"6500",cashcost:"2630",minw:"1621",meitype:"1",other:"0",cbs:"8.7",ibs:"0.1",ccbs:"0",cibs:"0",split:"100",rbt27:"78000",annex27:"I"};
export const regularMode = (mode:string) => ["hybrid","pres","real"].includes(mode);
export const simpleMode = (mode:string) => ["das","hybrid"].includes(mode);
function num(fields:Fields,key:string){return fields[key]?.trim() ? Number(fields[key]) : NaN;}
export function parse26(f:Fields):CurrentInput {
  return {activity:f.activity as Activity,rev:num(f,"rev"),rbt:num(f,"rbt"),cost:num(f,"cost"),fs:num(f,"fs"),yearrev:num(f,"yearrev"),localp:num(f,"localp"),localr:num(f,"localr"),payroll:num(f,"payroll"),exclude:num(f,"exclude"),creditp:num(f,"creditp"),creditc:num(f,"creditc"),adjust:num(f,"adjust"),extraS:num(f,"extraS")};
}
export function parse27(f:Fields):FutureInput {
  const mei=f.mode==="mei", regular=regularMode(f.mode);
  return {mode:f.mode as Mode,gross:num(f,"gross"),cashcost:num(f,"cashcost"),minw:mei?num(f,"minw"):1621,meitype:mei?num(f,"meitype"):1,other:mei?0:num(f,"other"),cbs:regular?num(f,"cbs"):0,ibs:regular?num(f,"ibs"):0,ccbs:regular?num(f,"ccbs"):0,cibs:regular?num(f,"cibs"):0,split:regular?num(f,"split"):0,rbt27:num(f,"rbt27"),annex27:f.annex27 as Annex};
}
export type FormProps={fields:Fields; onChange:(key:string,value:string)=>void; onReset:()=>void};
export function bindField(fields:Fields,change:FormProps["onChange"],key:string,disabled=false){
  return {value:fields[key]??"",disabled,onChange:(event:ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>change(key,event.target.value)};
}
export function showResult(event:FormEvent<HTMLFormElement>,id:string){
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"});
}
