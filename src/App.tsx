import { useState } from "react";
import { Header, Hero, Footer } from "./components/Layout";
import { Models, Contracts, Reform, CaseStudy, References } from "./components/Content";
import { CurrentSimulator, FutureSimulator } from "./components/Simulators";
import { defaults26, defaults27, parse26 } from "./components/formState";
import { current } from "./lib/tax";
export default function App(){
 const [fields26,set26]=useState({...defaults26});
 const [fields27,set27]=useState({...defaults27});
 const [copyError,setCopyError]=useState("");
 const reset26=()=>set26({...defaults26});
 const reset27=()=>{set27({...defaults27});setCopyError("");};
 function copy26(){
  try{
   const x=parse26(fields26),annex=current(x).annex;
   set27(prev=>({...prev,gross:fields26.rev,cashcost:fields26.cost,rbt27:fields26.rbt,annex27:annex}));
   setCopyError("");
  }catch(error){setCopyError(error instanceof Error?error.message:"Revise a simulação de 2026.");}
 }
 function jump(year:26|27){if(year===26)reset26();else reset27();location.hash=year===26?"atual":"futuro";}
 return <><Header/><Hero/><main className="wrap"><Models/><Contracts/>
 <CurrentSimulator fields={fields26} onChange={(key,value)=>set26(prev=>({...prev,[key]:value}))} onReset={reset26}/>
 <Reform/><FutureSimulator fields={fields27} onChange={(key,value)=>{setCopyError("");set27(prev=>({...prev,[key]:value}));}} onReset={reset27} onCopy={copy26}/>
 {copyError&&<p role="alert" className="notice warning">Não foi possível importar os valores: {copyError}</p>}
 <CaseStudy onCurrent={()=>jump(26)} onFuture={()=>jump(27)}/><References/></main><Footer/></>;
}
