"use strict";
// Tax models are kept separate from the presentation. Monetary values are BRL.
// Educational scope: established businesses, one activity, uniform quarter, RBT12 <= 3.6m.
const LIMITS=[180000,360000,720000,1800000,3600000];
const ANNEX={
 I:[[4,0],[7.3,5940],[9.5,13860],[10.7,22500],[14.3,87300]],
 II:[[4.5,0],[7.8,5940],[10,13860],[11.2,22500],[14.7,85500]],
 III:[[6,0],[11.2,9360],[13.5,17640],[16,35640],[21,125640]],
 IV:[[4.5,0],[9,8100],[10.2,12420],[14,39780],[22,183780]],
 V:[[15.5,0],[18,4500],[19.5,9900],[20.5,17100],[23,62100]]
};
const brl=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n);
const pct=n=>new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+"%";
const positive=n=>Math.max(0,n);
function simple(rbt,rev,annex){
 const idx=LIMITS.findIndex(limit=>rbt<=limit);
 if(idx<0||rbt<=0||!ANNEX[annex])throw Error("Receita ou anexo fora do escopo.");
 const [nominal,deduction]=ANNEX[annex][idx];
 const effective=(rbt*nominal/100-deduction)/rbt;
 return {amount:rev*effective,effective:effective*100,nominal,deduction,band:idx+1};
}
// Combined CBS + IBS shares of the full DAS in 2027–28 (LC 214/2025, Annexes XVIII–XXII).
const SHARE27={I:[15.5,15.5,15.5,15.5,15.5],II:[14,14,14,14,14],III:[15.6,17.1,16.61,16.61,15.6],IV:[21.5,25,24,23,22],V:[17.15,17.15,18.15,19.15,17.15]};
function simple27(rbt,rev,annex,hybrid=false){
 const s=simple(rbt,rev,annex);
 let consumption=s.amount*SHARE27[annex][s.band-1]/100;
 // ISS effective ceiling: fifth band special redistribution in annexes III and IV.
 if(s.band===5&&annex==="III"&&s.effective>5/.335)consumption=rev*(s.effective-5)/100*.2346;
 if(s.band===5&&annex==="IV"&&s.effective>12.5)consumption=rev*(s.effective-5)/100*.3667;
 return {...s,consumption,das:hybrid?s.amount-consumption:s.amount};
}
function incomeTax(base){
 // Uniform quarter: equivalent monthly amount; threshold R$60,000 / quarter.
 const taxable=positive(base);
 return taxable*.15+positive(taxable-20000)*.10;
}
function csll(base){return positive(base)*.09}
function current(x){
 const {rev,rbt,cost,fs,yearrev,localp,localr,payroll,exclude,creditp,creditc,adjust,extraS,activity}=x;
 if(![rev,rbt,cost,fs,yearrev,localp,localr,payroll,exclude,creditp,creditc,adjust,extraS].every(Number.isFinite))throw Error("Preencha todos os valores.");
 if(rev<=0||rev>300000||rbt<=0||rbt>3600000||yearrev<=0||yearrev>3600000)throw Error("Receitas fora do escopo da simulação.");
 if([cost,fs,localp,localr,payroll,exclude,creditp,creditc,extraS].some(v=>v<0)||exclude>rev)throw Error("Valores negativos ou exclusões superiores à receita não são permitidos.");
 const service=activity.startsWith("service")||activity==="factor";
 const factor=fs/rbt;
 const annex=({trade:"I",industry:"II",service3:"III",service4:"IV",service5:"V",factor:factor>=.28?"III":"V"})[activity];
 const s=simple(rbt,rev,annex);
 const mei=yearrev<=81000&&rbt<=81000;
 const base=rev-exclude;
 const pp=base*.0065,pc=base*.03;
 const rp=positive(base*.0165-creditp),rc=positive(base*.076-creditc);
 const ip=incomeTax(rev*(service?.32:.08)),cp=csll(rev*(service?.32:.12));
 const taxable=rev-cost-localr-payroll-rp-rc+adjust;
 const ir=incomeTax(taxable),cr=csll(taxable);
 const rows=[
 {name:"MEI / SIMEI",ok:mei,detail:mei?"Sujeito aos demais requisitos":"Acima do teto de receita no cenário",parts:{"DAS":81.05+(service?5:1)}},
 {name:"Simples Nacional",ok:true,detail:"Anexo "+annex+" · faixa "+s.band+" · DAS "+pct(s.effective),parts:{"DAS":s.amount,"CPP externa":annex==="IV"?payroll:0,"Outros":extraS}},
 {name:"Lucro Presumido",ok:true,detail:"Presunção "+(service?"32% / 32%":"8% / 12%"),parts:{"IRPJ":ip,"CSLL":cp,"PIS":pp,"Cofins":pc,"ICMS/ISS/IPI":localp,"Encargos":payroll}},
 {name:"Lucro Real",ok:true,detail:"Base fiscal estimada: "+brl(taxable),parts:{"IRPJ":ir,"CSLL":cr,"PIS":rp,"Cofins":rc,"ICMS/ISS/IPI":localr,"Encargos":payroll}}
 ];
 return {factor,annex,s,rows:rows.map(row=>{const tax=Object.values(row.parts).reduce((a,b)=>a+b,0);return {...row,tax,rate:tax/rev*100,net:rev-cost-tax}})};
}
function future(x){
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
// Browser UI. All HTML fragments use only numeric values and fixed labels.
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id);
 const read=id=>$(id).value.trim()===""?NaN:Number($(id).value);
 const inputs26=["rev","rbt","cost","fs","yearrev","localp","localr","payroll","exclude","creditp","creditc","adjust","extraS"];
 const inputs27=["gross","cashcost","minw","meitype","other","cbs","ibs","ccbs","cibs","split"];
 const data=ids=>Object.fromEntries(ids.map(id=>[id,read(id)]));
 const metric=(label,value)=>'<div class="metric"><span>'+label+'</span><strong>'+value+'</strong></div>';
 const bar=(label,value,max)=>'<div class="barrow"><span>'+label+'</span><div class="track"><div class="fill" style="width:'+Math.min(100,positive(value)/Math.max(1,max)*100)+'%"></div></div><strong>'+brl(value)+'</strong></div>';
 function render26(){
  try{
   const x={...data(inputs26),activity:$("activity").value};
   const result=current(x);
   const rows=result.rows;
   const valid=rows.filter(r=>r.ok);
   const max=Math.max(...valid.map(r=>r.tax),1);
   const lowest=valid.reduce((a,b)=>a.tax<=b.tax?a:b);
   $("error26").textContent="";
   $("out26").innerHTML='<span class="eyebrow">Resultado mensal estimado</span><h3>Comparativo de regimes</h3><div class="results">'+metric("Receita",brl(x.rev))+metric("Resultado antes dos tributos",brl(x.rev-x.cost))+metric("Fator R (informativo)",pct(result.factor*100))+metric("Menor valor simulado",brl(lowest.tax))+'</div><div class="table-scroll"><table><thead><tr><th>Regime</th><th>Tributos / mês</th><th>Carga estimada</th><th>Resultado / mês</th><th>Tributos anualizados*</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><strong>'+r.name+'</strong><br><small>'+r.detail+'</small></td>'+ (r.ok?'<td>'+brl(r.tax)+'</td><td>'+pct(r.rate)+'</td><td class="'+(r.net<0?"negative":"")+'">'+brl(r.net)+'</td><td>'+brl(r.tax*12)+'</td>':'<td colspan="4">Fora do teto no cenário</td>')+'</tr>').join("")+'</tbody></table></div><p class="note">* Multiplicação do mês por 12, não apuração anual. Menor valor não significa melhor regime nem elegibilidade automática.</p><h3>Tributos estimados por regime</h3>'+valid.map(r=>bar(r.name,r.tax,max)).join("")+'<details><summary>Ver memória de cálculo</summary><p>Simples: faixa '+result.s.band+', nominal '+pct(result.s.nominal)+', dedução '+brl(result.s.deduction)+', efetiva '+pct(result.s.effective)+'.</p>'+valid.map(r=>'<p><strong>'+r.name+'</strong><br>'+Object.entries(r.parts).map(([k,v])=>k+': '+brl(v)).join(' · ')+'</p>').join("")+'</details><p class="notice warning">Estimativa condicionada às premissas. Verifique CNAE, elegibilidade, tributos externos, créditos e custos. Campos zerados de tributos locais ou encargos não comprovam isenção.</p>';
  }catch(e){$("error26").textContent=e.message;$("out26").textContent="Não foi possível calcular com esses dados.";}
 }
 function update27(){
  const mode=$("mode").value,mei=mode==="mei",regular=["hybrid","pres","real"].includes(mode);
  $("regular").hidden=!regular;
  const simpleMode=mode==="das"||mode==="hybrid";$("simple27fields").hidden=!simpleMode;$("rbt27").disabled=!simpleMode;$("annex27").disabled=!simpleMode;
  $("minlabel").hidden=!mei;$("meitypelabel").hidden=!mei;$("otherlabel").hidden=mei;
  // Hidden inputs remain numeric but cannot prevent valid form submission.
  for(const id of ["cbs","ibs","ccbs","cibs","split"])$(id).disabled=!regular;
  for(const id of ["minw","meitype"])$(id).disabled=!mei;
  $("other").disabled=mei;
 }
 function render27(){
  try{
   update27();
   const mode=$("mode").value;
   const x={...data(inputs27),mode,rbt27:read("rbt27"),annex27:$("annex27").value};
   if(mode==="mei")x.other=0;
   else {x.minw=1621;x.meitype=1;}
   if(!["hybrid","pres","real"].includes(mode)){x.cbs=0;x.ibs=0;x.ccbs=0;x.cibs=0;x.split=0;}
   const r=future(x);
   $("error27").textContent="";
   const warning=mode==="mei"?(x.gross*12>110000?"Receita anualizada acima do teto de R$ 110 mil previsto para 2027. O DAS abaixo é apenas ilustrativo; avalie desenquadramento.":"Teto previsto de R$ 110 mil em 2027, condicionado à LOA. Confirme elegibilidade e salário mínimo."):(mode==="das"?"DAS integral calculado pela tabela de 2027–2028; nenhuma segregação regular simulada.": "A CBS é uma hipótese editável; o percentual de split não representa cronograma oficial.");
   $("out27").innerHTML='<span class="eyebrow">Cenário mensal · 2027</span><h3>Fluxo financeiro simulado</h3><div class="results">'+metric("Pago pelos clientes",brl(x.gross))+metric("Segregado na liquidação",brl(r.withheld))+metric("Recebimento imediato",brl(r.immediate))+metric("Saldo após custos e tributos",brl(r.net))+'</div><div class="table-scroll"><table><thead><tr><th>Etapa</th><th>Sem split</th><th>Com split simulado</th></tr></thead><tbody>'+[
    ["Pagamento do cliente",x.gross,x.gross],["Retenção imediata",0,r.withheld],["Caixa recebido",x.gross,r.immediate],["CBS/IBS a recolher depois",r.due,r.residual],["DAS / outros tributos",r.otherTax,r.otherTax],["Custos pagos",x.cashcost,x.cashcost],["Saldo final",r.net,r.net]
   ].map(([k,a,b])=>'<tr><td>'+k+'</td><td>'+brl(a)+'</td><td>'+brl(b)+'</td></tr>').join("")+'</tbody></table></div><div class="results">'+metric("Tributos líquidos informados",brl(r.total))+metric("Carga sobre pagamento bruto",pct(r.rate))+metric("Impacto imediato no caixa",brl(r.withheld))+metric("Créditos excedentes",brl(r.excessCBS+r.excessIBS))+'</div>'+(r.dasInfo?'<p class="notice">Anexo '+x.annex27+' · faixa '+r.dasInfo.band+' · DAS integral de referência '+brl(r.dasInfo.amount)+' · parcelas de CBS/IBS no DAS de referência '+brl(r.dasInfo.consumption)+' · DAS no cenário '+brl(r.dasInfo.das)+'. Tributos externos informados: '+brl(x.other)+'.</p>':'')+bar("Sem split",x.gross,x.gross)+bar("Com split",r.immediate,x.gross)+(r.regular?'<details open><summary>Memória de cálculo IBS/CBS</summary><p>Base sem IBS/CBS: '+brl(r.base)+'</p><div class="table-scroll"><table><thead><tr><th>Tributo</th><th>Débito</th><th>Crédito disponível</th><th>Saldo a pagar</th><th>Excedente</th></tr></thead><tbody><tr><td>CBS</td><td>'+brl(r.debitCBS)+'</td><td>'+brl(x.ccbs)+'</td><td>'+brl(r.dueCBS)+'</td><td>'+brl(r.excessCBS)+'</td></tr><tr><td>IBS</td><td>'+brl(r.debitIBS)+'</td><td>'+brl(x.cibs)+'</td><td>'+brl(r.dueIBS)+'</td><td>'+brl(r.excessIBS)+'</td></tr></tbody></table></div></details>':'')+'<p class="notice warning">'+warning+' O saldo final é igual nos dois fluxos quando a carga total é igual: muda o momento do recolhimento. Não inclui tributos omitidos nem efeitos de preço, prazo ou estoque.</p>';
  }catch(e){$("error27").textContent=e.message;$("out27").textContent="Não foi possível calcular com esses dados.";}
 }
 function case26(){const defaults={rev:6500,rbt:78000,cost:2630,fs:0,yearrev:78000,localp:0,localr:0,payroll:0,exclude:0,creditp:0,creditc:0,adjust:0,extraS:0};for(const [k,v] of Object.entries(defaults))$(k).value=v;$("activity").value="trade";render26();}
 function case27(){const defaults={gross:6500,cashcost:2630,minw:1621,meitype:1,other:0,cbs:8.7,ibs:.1,ccbs:0,cibs:0,split:100};for(const [k,v] of Object.entries(defaults))$(k).value=v;$("mode").value="mei";$("rbt27").value=78000;$("annex27").value="I";render27();}
 $("form26").addEventListener("submit",e=>{e.preventDefault();render26()});
 $("form27").addEventListener("submit",e=>{e.preventDefault();render27()});
 $("mode").addEventListener("change",()=>{update27();render27()});
 $("case26").addEventListener("click",case26);
 $("case27").addEventListener("click",case27);
 $("jump26").addEventListener("click",()=>{case26();location.hash="atual"});
 $("jump27").addEventListener("click",()=>{case27();location.hash="futuro"});
 $("copy26").addEventListener("click",()=>{if($("form26").reportValidity()){$("gross").value=$("rev").value;$("cashcost").value=$("cost").value;$("rbt27").value=$("rbt").value;$("annex27").value=current({...data(inputs26),activity:$("activity").value}).annex;render27()}});
 render26();render27();
}
if(typeof module!=="undefined")module.exports={simple,simple27,incomeTax,csll,current,future};
