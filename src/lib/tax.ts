export type Annex = "I" | "II" | "III" | "IV" | "V";
export type Activity = "trade" | "industry" | "service3" | "service4" | "service5" | "factor";
export type Mode = "mei" | "das" | "hybrid" | "pres" | "real";
export interface CurrentInput {
  rev: number; rbt: number; cost: number; fs: number; yearrev: number;
  localp: number; localr: number; payroll: number; exclude: number;
  creditp: number; creditc: number; adjust: number; extraS: number; activity: Activity;
}
export interface FutureInput {
  mode: Mode; gross: number; cashcost: number; minw: number; meitype: number; other: number;
  cbs: number; ibs: number; ccbs: number; cibs: number; split: number; rbt27: number; annex27: Annex;
}
interface TaxRow { name: string; ok: boolean; detail: string; parts: Record<string, number> }

// Tax models are kept separate from the presentation. Monetary values are BRL.
// Educational scope: established businesses, one activity, uniform quarter, RBT12 <= 3.6m.
const LIMITS=[180000,360000,720000,1800000,3600000];
const ANNEX: Record<Annex, [number, number][]>={
 I:[[4,0],[7.3,5940],[9.5,13860],[10.7,22500],[14.3,87300]],
 II:[[4.5,0],[7.8,5940],[10,13860],[11.2,22500],[14.7,85500]],
 III:[[6,0],[11.2,9360],[13.5,17640],[16,35640],[21,125640]],
 IV:[[4.5,0],[9,8100],[10.2,12420],[14,39780],[22,183780]],
 V:[[15.5,0],[18,4500],[19.5,9900],[20.5,17100],[23,62100]]
};
export const brl=(n: number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n);
export const pct=(n: number)=>new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+"%";
const positive=(n: number)=>Math.max(0,n);
export function simple(rbt: number,rev: number,annex: Annex){
 const idx=LIMITS.findIndex(limit=>rbt<=limit);
 if(idx<0||rbt<=0||!ANNEX[annex])throw Error("Receita ou anexo fora do escopo.");
 const [nominal,deduction]=ANNEX[annex][idx];
 const effective=(rbt*nominal/100-deduction)/rbt;
 return {amount:rev*effective,effective:effective*100,nominal,deduction,band:idx+1};
}
// Combined CBS + IBS shares of the full DAS in 2027–28 (LC 214/2025, Annexes XVIII–XXII).
const SHARE27: Record<Annex, number[]>={I:[15.5,15.5,15.5,15.5,15.5],II:[14,14,14,14,14],III:[15.6,17.1,16.61,16.61,15.6],IV:[21.5,25,24,23,22],V:[17.15,17.15,18.15,19.15,17.15]};
export function simple27(rbt: number,rev: number,annex: Annex,hybrid=false){
 const s=simple(rbt,rev,annex);
 let consumption=s.amount*SHARE27[annex][s.band-1]/100;
 // ISS effective ceiling: fifth band special redistribution in annexes III and IV.
 if(s.band===5&&annex==="III"&&s.effective>5/.335)consumption=rev*(s.effective-5)/100*.2346;
 if(s.band===5&&annex==="IV"&&s.effective>12.5)consumption=rev*(s.effective-5)/100*.3667;
 return {...s,consumption,das:hybrid?s.amount-consumption:s.amount};
}
export function incomeTax(base: number){
 // Uniform quarter: equivalent monthly amount; threshold R$60,000 / quarter.
 const taxable=positive(base);
 return taxable*.15+positive(taxable-20000)*.10;
}
export function csll(base: number){return positive(base)*.09}
export function current(x: CurrentInput){
 const {rev,rbt,cost,fs,yearrev,localp,localr,payroll,exclude,creditp,creditc,adjust,extraS,activity}=x;
 if(![rev,rbt,cost,fs,yearrev,localp,localr,payroll,exclude,creditp,creditc,adjust,extraS].every(Number.isFinite))throw Error("Preencha todos os valores.");
 if(rev<=0||rev>300000||rbt<=0||rbt>3600000||yearrev<=0||yearrev>3600000)throw Error("Receitas fora do escopo da simulação.");
 if([cost,fs,localp,localr,payroll,exclude,creditp,creditc,extraS].some(v=>v<0)||exclude>rev)throw Error("Valores negativos ou exclusões superiores à receita não são permitidos.");
 const service=activity.startsWith("service")||activity==="factor";
 const factor=fs/rbt;
 const annex=({trade:"I",industry:"II",service3:"III",service4:"IV",service5:"V",factor:factor>=.28?"III":"V"} satisfies Record<Activity, Annex>)[activity];
 const s=simple(rbt,rev,annex);
 const mei=yearrev<=81000&&rbt<=81000;
 const base=rev-exclude;
 const pp=base*.0065,pc=base*.03;
 const rp=positive(base*.0165-creditp),rc=positive(base*.076-creditc);
 const ip=incomeTax(rev*(service?.32:.08)),cp=csll(rev*(service?.32:.12));
 const taxable=rev-cost-localr-payroll-rp-rc+adjust;
 const ir=incomeTax(taxable),cr=csll(taxable);
 const rows: TaxRow[]=[
 {name:"MEI / SIMEI",ok:mei,detail:mei?"Sujeito aos demais requisitos":"Acima do teto de receita no cenário",parts:{"DAS":81.05+(service?5:1)}},
 {name:"Simples Nacional",ok:true,detail:"Anexo "+annex+" · faixa "+s.band+" · DAS "+pct(s.effective),parts:{"DAS":s.amount,"CPP externa":annex==="IV"?payroll:0,"Outros":extraS}},
 {name:"Lucro Presumido",ok:true,detail:"Presunção "+(service?"32% / 32%":"8% / 12%"),parts:{"IRPJ":ip,"CSLL":cp,"PIS":pp,"Cofins":pc,"ICMS/ISS/IPI":localp,"Encargos":payroll}},
 {name:"Lucro Real",ok:true,detail:"Base fiscal estimada: "+brl(taxable),parts:{"IRPJ":ir,"CSLL":cr,"PIS":rp,"Cofins":rc,"ICMS/ISS/IPI":localr,"Encargos":payroll}}
 ];
 return {factor,annex,s,rows:rows.map(row=>{const tax=Object.values(row.parts).reduce((a,b)=>a+b,0);return {...row,tax,rate:tax/rev*100,net:rev-cost-tax}})};
}
export function future(x: FutureInput){
 const {mode,gross,cashcost,minw,meitype,other,cbs,ibs,ccbs,cibs,split}=x;
 const regular=["hybrid","pres","real"].includes(mode);
 if(![gross,cashcost,minw,meitype,other,cbs,ibs,ccbs,cibs,split].every(Number.isFinite)||gross<=0||[cashcost,other,cbs,ibs,ccbs,cibs,split].some(v=>v<0)||split>100||cbs>100||ibs>100||minw<=0)throw Error("Revise os valores do cenário.");
 const base=regular?gross/(1+(cbs+ibs)/100):gross;
 const debitCBS=regular?base*cbs/100:0,debitIBS=regular?base*ibs/100:0;
 const dueCBS=regular?positive(debitCBS-ccbs):0,dueIBS=regular?positive(debitIBS-cibs):0;
 const excessCBS=regular?positive(ccbs-debitCBS):0,excessIBS=regular?positive(cibs-debitIBS):0;
 const due=dueCBS+dueIBS;
 const simpleMode=mode==="das"||mode==="hybrid";
 const dasInfo=simpleMode?simple27(x.rbt27,base,x.annex27,mode==="hybrid"):null;
 const otherTax=mode==="mei"?minw*.05+meitype:other+(dasInfo?dasInfo.das:0);
 const withheld=regular?due*split/100:0;
 const immediate=gross-withheld;
 const residual=due-withheld;
 const net=immediate-residual-otherTax-cashcost;
 return {regular,base,dasInfo,debitCBS,debitIBS,dueCBS,dueIBS,excessCBS,excessIBS,due,otherTax,withheld,immediate,residual,net,total:due+otherTax,rate:(due+otherTax)/gross*100};
}
