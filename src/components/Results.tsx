import { brl,pct,current,future } from "../lib/tax";
import { parse26,parse27 } from "./formState";
import type { Fields } from "./formState";

function Metric({label,value}:{label:string;value:string}) {
 return <div className="metric"><span>{label}</span><strong>{value}</strong></div>;
}
function Bar({label,value,max}:{label:string;value:number;max:number}) {
 return <div className="barrow"><span>{label}</span><div className="track"><div className="fill" style={{width:Math.min(100,Math.max(0,value)/Math.max(1,max)*100)+"%"}} /></div><strong>{brl(value)}</strong></div>;
}
function ErrorPanel({id,error}:{id:string;error:unknown}) {
 return <div className="panel" id={id} role="status"><p className="error">{error instanceof Error?error.message:"Não foi possível calcular com esses dados."}</p></div>;
}
export function CurrentResults({fields}:{fields:Fields}){
 try{
  const x=parse26(fields),result=current(x),valid=result.rows.filter(row=>row.ok),max=Math.max(...valid.map(row=>row.tax),1),lowest=valid.reduce((a,b)=>a.tax<=b.tax?a:b);
  return <div id="out26" className="panel" aria-live="polite">
   <span className="eyebrow">Resultado mensal estimado</span><h3>Comparativo de regimes</h3>
   <div className="results"><Metric label="Receita" value={brl(x.rev)} /><Metric label="Resultado antes dos tributos" value={brl(x.rev-x.cost)} /><Metric label="Fator R (informativo)" value={pct(result.factor*100)} /><Metric label="Menor valor simulado" value={brl(lowest.tax)} /></div>
   <div className="table-scroll"><table><thead><tr><th>Regime</th><th>Tributos / mês</th><th>Carga estimada</th><th>Resultado / mês</th><th>Tributos anualizados*</th></tr></thead><tbody>{result.rows.map(r=><tr key={r.name}><td><strong>{r.name}</strong><br/><small>{r.detail}</small></td>{r.ok?<><td>{brl(r.tax)}</td><td>{pct(r.rate)}</td><td className={r.net<0?"negative":undefined}>{brl(r.net)}</td><td>{brl(r.tax*12)}</td></>:<td colSpan={4}>Fora do teto no cenário</td>}</tr>)}</tbody></table></div>
   <p className="note">* Multiplicação do mês por 12, não apuração anual. Menor valor não significa melhor regime nem elegibilidade automática.</p>
   <h3>Tributos estimados por regime</h3>{valid.map(r=><Bar key={r.name} label={r.name} value={r.tax} max={max}/>)}
   <details><summary>Ver memória de cálculo</summary><p>Simples: faixa {result.s.band}, nominal {pct(result.s.nominal)}, dedução {brl(result.s.deduction)}, efetiva {pct(result.s.effective)}.</p>{valid.map(r=><p key={r.name}><strong>{r.name}</strong><br/>{Object.entries(r.parts).map(([k,v])=>k+": "+brl(v)).join(" · ")}</p>)}</details>
   <p className="notice warning">Estimativa condicionada às premissas. Verifique CNAE, elegibilidade, tributos externos, créditos e custos. Campos zerados de tributos locais ou encargos não comprovam isenção.</p>
  </div>;
 }catch(error){return <ErrorPanel id="out26" error={error}/>;}
}
export function FutureResults({fields}:{fields:Fields}){
 try{
  const x=parse27(fields),r=future(x);
  const warning=x.mode==="mei"?(x.gross*12>110000?"Receita anualizada acima do teto de R$ 110 mil previsto para 2027. O DAS abaixo é apenas ilustrativo; avalie desenquadramento.":"Teto previsto de R$ 110 mil em 2027, condicionado à LOA. Confirme elegibilidade e salário mínimo."):x.mode==="das"?"DAS integral calculado pela tabela de 2027–2028; nenhuma segregação regular simulada.":"A CBS é uma hipótese editável; o percentual de split não representa cronograma oficial.";
  const steps:[string,number,number][]=[["Pagamento do cliente",x.gross,x.gross],["Retenção imediata",0,r.withheld],["Caixa recebido",x.gross,r.immediate],["CBS/IBS a recolher depois",r.due,r.residual],["DAS / outros tributos",r.otherTax,r.otherTax],["Custos pagos",x.cashcost,x.cashcost],["Saldo final",r.net,r.net]];
  return <div id="out27" className="panel" aria-live="polite">
   <span className="eyebrow">Cenário mensal · 2027</span><h3>Fluxo financeiro simulado</h3>
   <div className="results"><Metric label="Pago pelos clientes" value={brl(x.gross)}/><Metric label="Segregado na liquidação" value={brl(r.withheld)}/><Metric label="Recebimento imediato" value={brl(r.immediate)}/><Metric label="Saldo após custos e tributos" value={brl(r.net)}/></div>
   <div className="table-scroll"><table><thead><tr><th>Etapa</th><th>Sem split</th><th>Com split simulado</th></tr></thead><tbody>{steps.map(([name,a,b])=><tr key={name}><td>{name}</td><td>{brl(a)}</td><td>{brl(b)}</td></tr>)}</tbody></table></div>
   <div className="results"><Metric label="Tributos líquidos informados" value={brl(r.total)}/><Metric label="Carga sobre pagamento bruto" value={pct(r.rate)}/><Metric label="Impacto imediato no caixa" value={brl(r.withheld)}/><Metric label="Créditos excedentes" value={brl(r.excessCBS+r.excessIBS)}/></div>
   {r.dasInfo&&<p className="notice">Anexo {x.annex27} · faixa {r.dasInfo.band} · DAS integral de referência {brl(r.dasInfo.amount)} · parcelas de CBS/IBS no DAS de referência {brl(r.dasInfo.consumption)} · DAS no cenário {brl(r.dasInfo.das)}. Tributos externos informados: {brl(x.other)}.</p>}
   <Bar label="Sem split" value={x.gross} max={x.gross}/><Bar label="Com split" value={r.immediate} max={x.gross}/>
   {r.regular&&<details open><summary>Memória de cálculo IBS/CBS</summary><p>Base sem IBS/CBS: {brl(r.base)}</p><div className="table-scroll"><table><thead><tr><th>Tributo</th><th>Débito</th><th>Crédito disponível</th><th>Saldo a pagar</th><th>Excedente</th></tr></thead><tbody><tr><td>CBS</td><td>{brl(r.debitCBS)}</td><td>{brl(x.ccbs)}</td><td>{brl(r.dueCBS)}</td><td>{brl(r.excessCBS)}</td></tr><tr><td>IBS</td><td>{brl(r.debitIBS)}</td><td>{brl(x.cibs)}</td><td>{brl(r.dueIBS)}</td><td>{brl(r.excessIBS)}</td></tr></tbody></table></div></details>}
   <p className="notice warning">{warning} O saldo final é igual nos dois fluxos quando a carga total é igual: muda o momento do recolhimento. Não inclui tributos omitidos nem efeitos de preço, prazo ou estoque.</p>
  </div>;
 }catch(error){return <ErrorPanel id="out27" error={error}/>;}
}
