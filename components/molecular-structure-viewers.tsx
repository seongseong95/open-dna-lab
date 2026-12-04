"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Dna, ExternalLink, Info, RotateCcw } from "lucide-react";

declare global { interface Window { $3Dmol?: any } }

type ViewerMode = "cartoon" | "stick" | "sphere";
const SCRIPT_URL = "https://3dmol.org/build/3Dmol-min.js";
const STRUCTURES = [
  { id:"1BNA", title:"B-DNA dodecamer", kind:"DNA", url:"https://files.rcsb.org/download/1BNA.pdb", source:"RCSB Protein Data Bank", method:"X-ray diffraction · 1.90 Å", citation:"Drew et al., 1981" },
  { id:"1UBQ", title:"Ubiquitin", kind:"Protein", url:"https://files.rcsb.org/download/1UBQ.pdb", source:"RCSB Protein Data Bank", method:"X-ray diffraction · 1.80 Å", citation:"Vijay-Kumar et al., 1987" }
];

function loadScript() {
  return new Promise<void>((resolve,reject)=>{
    if(window.$3Dmol){resolve();return;}
    const existing=document.querySelector<HTMLScriptElement>('script[data-3dmol="true"]');
    if(existing){existing.addEventListener("load",()=>resolve(),{once:true});existing.addEventListener("error",()=>reject(new Error("3D 라이브러리를 불러오지 못했습니다.")),{once:true});return;}
    const script=document.createElement("script");script.src=SCRIPT_URL;script.async=true;script.dataset["3dmol"]="true";
    script.onload=()=>resolve();script.onerror=()=>reject(new Error("3D 라이브러리를 불러오지 못했습니다."));
    document.head.appendChild(script);
  });
}

export default function MolecularStructureViewers({sequence,original,valid}:{sequence:string;original:string;valid:boolean}) {
 const dnaRef=useRef<HTMLDivElement>(null);
 const proteinRef=useRef<HTMLDivElement>(null);
 const viewers=useRef<any[]>([]);
 const [status,setStatus]=useState("3D 분자 데이터를 불러오는 중입니다.");
 const [mode,setMode]=useState<ViewerMode>("cartoon");
 const [ready,setReady]=useState(false);
 const edits=sequence.split("").reduce<number[]>((acc,b,i)=>{if(b!==original[i])acc.push(i+1);return acc;},[]);
 useEffect(()=>{
  let cancelled=false;
  async function init(){
   try{
    await loadScript();
    if(cancelled||!window.$3Dmol||!dnaRef.current||!proteinRef.current)return;
    const configs=[{el:dnaRef.current,pdb:STRUCTURES[0],style:{stick:{radius:0.18,colorscheme:"greenCarbon"}}},{el:proteinRef.current,pdb:STRUCTURES[1],style:{cartoon:{color:"spectrum"}}}];
    for(const item of configs){
     const viewer=window.$3Dmol.createViewer(item.el,{backgroundColor:"#f8fbf8",antialias:true});
     const response=await fetch(item.pdb.url);
     if(!response.ok)throw new Error(item.pdb.id+" 구조 파일을 가져오지 못했습니다.");
     const pdb=await response.text();
     if(cancelled)return;
     viewer.addModel(pdb,"pdb");
     viewer.setStyle({},item.style);
     viewer.zoomTo();viewer.zoom(1.15);viewer.render();
     viewers.current.push(viewer);
    }
    if(!cancelled){setReady(true);setStatus("실험 구조 로드 완료");}
   }catch(e:any){if(!cancelled)setStatus(e?.message||"3D 구조를 불러오지 못했습니다.");}
  }
  void init();
  return ()=>{cancelled=true;viewers.current.forEach(v=>{try{v.clear();}catch{}});viewers.current=[];};
 },[]);
 useEffect(()=>{
  if(!ready)return;
  const dna=viewers.current[0],protein=viewers.current[1];
  if(!dna||!protein)return;
  dna.setStyle({},mode==="stick"?{stick:{radius:0.18}}:mode==="sphere"?{sphere:{scale:0.28}}:{stick:{radius:0.18,colorscheme:"greenCarbon"}});
  protein.setStyle({},mode==="stick"?{stick:{radius:0.22}}:mode==="sphere"?{sphere:{scale:0.32}}:{cartoon:{color:"spectrum"}});
  dna.render();protein.render();
 },[mode,ready]);
 return <section className="structure-viewer-section">
  <div className="structure-viewer-head"><div><span className="panel-kicker">EXPERIMENTAL ATOMIC COORDINATES</span><h4><Box size={17}/> 실제 분자 3D 구조 뷰어</h4></div><span className={ready?"structure-live":"structure-loading"}>{status}</span></div>
  <div className="structure-style-controls"><span>표시 방식</span>{(["cartoon","stick","sphere"] as ViewerMode[]).map(v=><button key={v} className={mode===v?"selected":""} onClick={()=>setMode(v)}>{v==="cartoon"?"리본":v==="stick"?"스틱":"구형"}</button>)}<button className="structure-reset" onClick={()=>viewers.current.forEach(v=>{v.zoomTo();v.render();})}><RotateCcw size={13}/> 초기 시점</button></div>
  <div className="structure-viewer-grid">
   {STRUCTURES.map((s,i)=><article className="structure-viewer-card" key={s.id}>
    <div className="structure-card-head"><div><span>{s.kind==="DNA"?<Dna size={15}/>:<Box size={15}/>} {s.kind}</span><strong>{s.id} · {s.title}</strong></div><a href={"https://www.rcsb.org/structure/"+s.id} target="_blank" rel="noreferrer" aria-label={s.id+" 원문 열기"}><ExternalLink size={15}/></a></div>
    <div className="structure-canvas" ref={i===0?dnaRef:proteinRef}/>
    <div className="structure-card-foot"><span>{s.method}</span><span>{s.citation}</span></div>
   </article>)}
  </div>
  <div className="structure-edit-status"><Info size={15}/><p><b>현재 구조와 편집 결과의 관계:</b> 위 DNA·단백질 모델은 RCSB에 등록된 별도의 실험 구조를 3D로 표시합니다. 현재 편집 서열의 {edits.length}개 변경 위치({edits.slice(0,12).join(", ")||"없음"})를 실제 원자 좌표에 적용하거나 단백질 접힘을 다시 계산한 결과는 아닙니다. 임의 서열에 대한 구조 변형은 별도의 모델링·예측 엔진 연결 후 제공할 수 있습니다. {valid?"현재 입력은 A/T/G/C 문자 형식 검사를 통과했습니다.":"현재 입력에 A/T/G/C 이외의 문자가 있어 형식 검증에 실패했습니다."}</p></div>
 </section>;
}
