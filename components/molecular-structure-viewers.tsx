"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Box, Dna, ExternalLink, Info, LoaderCircle, RotateCcw } from "lucide-react";

declare global { interface Window { $3Dmol?: any } }
type Mode="stick"|"sphere"|"cartoon";
const SCRIPT="https://3dmol.org/build/3Dmol-min.js";
const codon:Record<string,string>={TTT:"F",TTC:"F",TTA:"L",TTG:"L",TCT:"S",TCC:"S",TCA:"S",TCG:"S",TAT:"Y",TAC:"Y",TAA:"*",TAG:"*",TGT:"C",TGC:"C",TGA:"*",TGG:"W",CTT:"L",CTC:"L",CTA:"L",CTG:"L",CCT:"P",CCC:"P",CCA:"P",CCG:"P",CAT:"H",CAC:"H",CAA:"Q",CAG:"Q",CGT:"R",CGC:"R",CGA:"R",CGG:"R",ATT:"I",ATC:"I",ATA:"I",ATG:"M",ACT:"T",ACC:"T",ACA:"T",ACG:"T",AAT:"N",AAC:"N",AAA:"K",AAG:"K",AGT:"S",AGC:"S",AGA:"R",AGG:"R",GTT:"V",GTC:"V",GTA:"V",GTG:"V",GCT:"A",GCC:"A",GCA:"A",GCG:"A",GAT:"D",GAC:"D",GAA:"E",GAG:"E",GGT:"G",GGC:"G",GGA:"G",GGG:"G"};
const complement:Record<string,string>={A:"T",T:"A",G:"C",C:"G"};
function translate(s:string){const out:string[]=[];for(let i=0;i+2<s.length;i+=3){const a=codon[s.slice(i,i+3)];if(!a)break;if(a==="*")break;out.push(a);}return out.join("");}
function atomLine(serial:number,atom:string,res:string,chain:string,resi:number,x:number,y:number,z:number,element:string){return "ATOM  "+String(serial).padStart(5)+" "+atom.padStart(4)+" "+res.padStart(3)+" "+chain+String(resi).padStart(4)+"    "+x.toFixed(3).padStart(8)+y.toFixed(3).padStart(8)+z.toFixed(3).padStart(8)+"  1.00  0.00          "+element.padStart(2)+"  ";}
function makeDnaPdb(sequence:string,original:string){
 const lines:string[]=[];let serial=1;
 sequence.slice(0,80).split("").forEach((base,i)=>{
  const angle=i* Math.PI*2/10.5, z=i*3.4, r=10;
  const other=complement[base]||"N";
  const changed=base!==original[i];
  for(const [chain,b,resi,offset] of [["A",base,i+1,0],["B",other,i+1,Math.PI]] as [string,string,number,number][]){
   const a=angle+offset, x=r*Math.cos(a), y=r*Math.sin(a);
   const res=({A:"DA",T:"DT",G:"DG",C:"DC"} as Record<string,string>)[b]||"DN";
   const pX=(r+3)*Math.cos(a-.35),pY=(r+3)*Math.sin(a-.35);
   lines.push(atomLine(serial++,"P",res,chain,resi,pX,pY,z,"P"));
   lines.push(atomLine(serial++,"C1'",res,chain,resi,x,y,z+0.8,"C"));
   const baseR=({A:4.3,T:4.3,G:4.8,C:4.8} as Record<string,number>)[b]||4.5;
   lines.push(atomLine(serial++,b==="A"||b==="G"?"N9":"N1",res,chain,resi,(r-baseR)*Math.cos(a),(r-baseR)*Math.sin(a),z+1.1,b==="A"||b==="G"?"N":"N"));
   lines.push(atomLine(serial++,b==="A"||b==="G"?"C8":"C6",res,chain,resi,(r-baseR-1.3)*Math.cos(a+.12),(r-baseR-1.3)*Math.sin(a+.12),z+1.7,"C"));
  }
 });
 return lines.join("\n")+"\nEND\n";
}
function loadScript(){return new Promise<void>((resolve,reject)=>{if(window.$3Dmol){resolve();return;}const s=document.createElement("script");s.src=SCRIPT;s.async=true;s.onload=()=>resolve();s.onerror=()=>reject(new Error("3D 라이브러리 로드 실패"));document.head.appendChild(s);});}
export default function MolecularStructureViewers({sequence,original,valid,onSelectPosition}:{sequence:string;original:string;valid:boolean;onSelectPosition:(position:number)=>void}){
 const dnaEl=useRef<HTMLDivElement>(null),proteinEl=useRef<HTMLDivElement>(null),dnaViewer=useRef<any>(null),proteinViewer=useRef<any>(null);
 const [ready,setReady]=useState(false),[mode,setMode]=useState<Mode>("stick"),[folding,setFolding]=useState(false),[pdb,setPdb]=useState(""),[error,setError]=useState(""),[proteinSeq,setProteinSeq]=useState("");
 const aa=translate(sequence),changed=sequence.split("").reduce<number[]>((a,b,i)=>{if(b!==original[i])a.push(i+1);return a;},[]);
 useEffect(()=>{let gone=false;(async()=>{try{await loadScript();if(gone||!dnaEl.current||!proteinEl.current)return;dnaViewer.current=window.$3Dmol.createViewer(dnaEl.current,{backgroundColor:"#f8fbf8",antialias:true});proteinViewer.current=window.$3Dmol.createViewer(proteinEl.current,{backgroundColor:"#f8fbf8",antialias:true});setReady(true);}catch(e:any){setError(e.message);}})();return()=>{gone=true;dnaViewer.current?.clear();proteinViewer.current?.clear();};},[]);
 useEffect(()=>{if(!ready||!dnaViewer.current)return;const v=dnaViewer.current;v.removeAllModels();if(sequence.length){const safe=sequence.replace(/[^ATGC]/g,"N");v.addModel(makeDnaPdb(safe,original),"pdb");v.setStyle({},{stick:{radius:0.24,colorscheme:valid?"Jmol":"#dc4545"}});if(valid)changed.forEach(i=>v.setStyle({resi:i,chain:"A"},{stick:{radius:0.34,color:"#2589e8"}}));else v.setStyle({}, {stick:{color:"#dc4545"}});v.setClickable({chain:"A"},true,(atom:any)=>onSelectPosition(Math.max(0,Number(atom.resi)-1)));v.setClickable({chain:"B"},true,(atom:any)=>onSelectPosition(Math.max(0,Number(atom.resi)-1)));v.zoomTo();v.render();}},[ready,sequence,original,valid,onSelectPosition]);
 useEffect(()=>{if(!ready||!proteinViewer.current)return;const v=proteinViewer.current;v.removeAllModels();if(pdb){v.addModel(pdb,"pdb");v.setStyle({},{cartoon:{color:"spectrum"}});v.setClickable({},true,(atom:any)=>onSelectPosition(Math.max(0,(Number(atom.resi)-1)*3)));v.zoomTo();}v.render();},[ready,pdb,onSelectPosition]);
 useEffect(()=>{setPdb("");setProteinSeq("");},[sequence]);
 async function predict(){if(!valid||aa.length<10){setError("번역 가능한 아미노산이 10개 이상 필요합니다.");return;}setFolding(true);setError("");try{const response=await fetch("/api/fold",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sequence:aa})});if(!response.ok){const data=await response.json();throw new Error(data.error||"구조 예측 실패");}const data=await response.text();setPdb(data);setProteinSeq(aa);}catch(e:any){setError(e.message||"구조 예측에 실패했습니다.");}finally{setFolding(false);}}
 return <section className="structure-viewer-section">
  <div className="structure-viewer-head"><div><span className="panel-kicker">SEQUENCE-DRIVEN MOLECULAR MODEL</span><h4><Box size={17}/> 서열 연동 3D 분자 뷰어</h4></div><span className={ready?"structure-live":"structure-loading"}>{ready?"3D 엔진 준비 완료":"3D 엔진 로딩 중"}</span></div>
  <div className="structure-viewer-grid">
   <article className="structure-viewer-card"><div className="structure-card-head"><div><span><Dna size={15}/> DNA 이중나선</span><strong>현재 입력 서열 기반 모델</strong></div></div><div className="structure-canvas" ref={dnaEl}/><div className="structure-card-foot"><span>{sequence.length} nt · 최대 80 nt 표시</span><span>{changed.length}개 변경 위치</span></div></article>
   <article className="structure-viewer-card"><div className="structure-card-head"><div><span><Activity size={15}/> 단백질 구조</span><strong>{pdb?"ESMFold 예측 구조":"서열 번역 및 구조 예측"}</strong></div></div><div className="structure-canvas" ref={proteinEl}>{!pdb&&<div className="protein-overlay">{aa.length} aa{aa.length?" · ":""}{aa.length?"구조 예측을 실행하세요":"유효한 번역 서열 없음"}</div>}</div><div className="structure-card-foot"><span>{pdb?proteinSeq.length+" aa · 예측 구조":"예측 전에는 3D 구조 없음"}</span><span>ESMFold</span></div></article>
  </div>
  <div className="structure-style-controls"><span>DNA 표현</span>{(["stick","sphere"] as Mode[]).map(v=><button key={v} className={mode===v?"selected":""} onClick={()=>{setMode(v);if(dnaViewer.current){dnaViewer.current.setStyle({},v==="sphere"?{sphere:{scale:.35}}:{stick:{radius:.24,colorscheme:"Jmol"}});changed.forEach(i=>dnaViewer.current.setStyle({resi:i,chain:"A"},v==="sphere"?{sphere:{scale:.42,color:"#2589e8"}}:{stick:{radius:.34,color:"#2589e8"}}));dnaViewer.current.render();}}}>{v==="stick"?"스틱":"구형"}</button>)}<button className="structure-reset" onClick={()=>[dnaViewer.current,proteinViewer.current].forEach(v=>{v?.zoomTo();v?.render();})}><RotateCcw size={13}/> 초기 시점</button></div>
  <div className="fold-controls"><div><strong>단백질 3D 구조 예측</strong><p>번역 결과 {aa.length} aa · 10~400 aa일 때 실행할 수 있습니다. 현재 서열을 ESMFold에 전달해 실제 예측 PDB 구조를 불러옵니다.</p></div><button onClick={predict} disabled={folding||!valid||aa.length<10||aa.length>400}>{folding?<><LoaderCircle className="spin" size={15}/> 예측 중</>:<><Activity size={15}/> 구조 예측 실행</>}</button></div>
  {pdb&&<div className="fold-result"><strong>예측 완료</strong><span>{proteinSeq.length} aa · ESMFold PDB</span><button onClick={()=>{const blob=new Blob([pdb],{type:"chemical/x-pdb"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="open-dna-lab-predicted-protein.pdb";a.click();URL.revokeObjectURL(url);}}>PDB 저장</button></div>}
  {error&&<div className="fold-error">{error}</div>}
  <div className="structure-edit-status"><Info size={15}/><p><b>모델 해석:</b> DNA는 현재 입력 서열의 A-T/G-C 상보 규칙을 적용한 이상화된 이중나선 좌표 모델이며 실험 구조 또는 분자역학 시뮬레이션이 아닙니다. 단백질은 번역된 아미노산 서열에 대한 ESMFold 예측이며 실험 검증 결과가 아닙니다. 파란색은 기준 서열 대비 변경 위치를 뜻하며 생물학적 안전성 판정이 아닙니다.</p></div>
  <div className="structure-source"><a href="https://3dmol.csb.pitt.edu/doc/" target="_blank" rel="noreferrer">3Dmol.js <ExternalLink size={12}/></a><a href="https://esmatlas.com/about#api" target="_blank" rel="noreferrer">ESMFold API <ExternalLink size={12}/></a></div>
 </section>;
}
