"use client";

import { useMemo } from "react";
import { Activity, Dna, Info, Layers3 } from "lucide-react";
import MolecularStructureViewers from "@/components/molecular-structure-viewers";
import IntegratedAnalysis from "@/components/integrated-analysis";

type Props = { sequence: string; original: string; valid: boolean; selectedPosition: number; onSelectPosition: (position: number) => void };
const codons: Record<string,string> = {
 TTT:"F",TTC:"F",TTA:"L",TTG:"L",TCT:"S",TCC:"S",TCA:"S",TCG:"S",TAT:"Y",TAC:"Y",TAA:"*",TAG:"*",TGT:"C",TGC:"C",TGA:"*",TGG:"W",
 CTT:"L",CTC:"L",CTA:"L",CTG:"L",CCT:"P",CCC:"P",CCA:"P",CCG:"P",CAT:"H",CAC:"H",CAA:"Q",CAG:"Q",CGT:"R",CGC:"R",CGA:"R",CGG:"R",
 ATT:"I",ATC:"I",ATA:"I",ATG:"M",ACT:"T",ACC:"T",ACA:"T",ACG:"T",AAT:"N",AAC:"N",AAA:"K",AAG:"K",AGT:"S",AGC:"S",AGA:"R",AGG:"R",
 GTT:"V",GTC:"V",GTA:"V",GTG:"V",GCT:"A",GCC:"A",GCA:"A",GCG:"A",GAT:"D",GAC:"D",GAA:"E",GAG:"E",GGT:"G",GGC:"G",GGA:"G",GGG:"G"
};
const aaNames: Record<string,string> = {A:"Ala",R:"Arg",N:"Asn",D:"Asp",C:"Cys",Q:"Gln",E:"Glu",G:"Gly",H:"His",I:"Ile",L:"Leu",K:"Lys",M:"Met",F:"Phe",P:"Pro",S:"Ser",T:"Thr",W:"Trp",Y:"Tyr","*":"Stop"};
function translate(seq:string) {
 const out:string[]=[];
 for(let i=0;i+2<seq.length;i+=3){const aa=codons[seq.slice(i,i+3)];if(!aa)break;out.push(aa);if(aa==="*")break;}
 return out;
}
export default function MolecularPreview({sequence,original,valid,selectedPosition,onSelectPosition}:Props) {
 const aa=useMemo(()=>translate(sequence),[sequence]);
 const changed=sequence!==original;
 const points=useMemo(()=>aa.slice(0,34).map((v,i)=>({x:24+i*(492/Math.max(1,Math.min(aa.length,34)-1)),y:78+Math.sin(i*.72)*31+Math.cos(i*.31)*12,aa:v})),[aa]);
 const strandA=Array.from({length:18},(_,i)=>({y:18+i*15,x:112+Math.sin(i*.62)*47}));
 const strandB=Array.from({length:18},(_,i)=>({y:18+i*15,x:112-Math.sin(i*.62)*47}));
 const pairs=sequence.slice(0,18).split("");
 const pairChanged=sequence.split("").some((b,i)=>b!==original[i]);
 return <section className="molecular-lab">
  <div className="molecular-heading"><div><span className="panel-kicker">LIVE MOLECULAR VIEW</span><h3><Layers3 size={19}/> DNA · 단백질 구조 미리보기</h3></div><span className={valid?"molecule-status valid":"molecule-status invalid"}>{valid?"서열 형식 유효":"서열 형식 오류"}</span></div>
  <div className="molecular-grid">
   <article className="molecule-card">
    <div className="molecule-card-title"><Dna size={16}/> DNA 이중나선 <span>LIVE</span></div>
    <div className="helix-stage">
     <svg viewBox="0 0 224 310" role="img" aria-label="입력 서열을 반영한 교육용 DNA 이중나선 시각화">
      {strandA.map((p,i)=><g key={i} onClick={()=>onSelectPosition(i)} style={{cursor:"pointer"}}><line x1={p.x} y1={p.y} x2={strandB[i].x} y2={p.y} stroke={!valid?"#dc5555":changed&&i<Math.ceil(Math.abs(sequence.length-original.length)+sequence.split("").filter((b,j)=>b!==original[j]).length)?"#2686d9":"#a6b8ae"} strokeWidth="2.4" opacity=".9"/><circle cx={p.x} cy={p.y} r={selectedPosition===i?8:5} fill={!valid?"#dc5555":selectedPosition===i?"#f0a43a":"#23845e"}/><circle cx={strandB[i].x} cy={p.y} r={selectedPosition===i?8:5} fill={!valid?"#dc5555":selectedPosition===i?"#f0a43a":"#4b91cf"}/></g>)}
      <polyline points={strandA.map(p=>p.x+","+p.y).join(" ")} fill="none" stroke={!valid?"#dc5555":"#23845e"} strokeWidth="4" strokeLinecap="round"/>
      <polyline points={strandB.map(p=>p.x+","+p.y).join(" ")} fill="none" stroke={!valid?"#dc5555":"#4b91cf"} strokeWidth="4" strokeLinecap="round"/>
      {pairs.map((b,i)=><text key={i} x="112" y={strandA[i].y+3} textAnchor="middle" fontSize="7" fill="#fff" fontWeight="700">{b}</text>)}
     </svg>
     <div className="helix-caption">교육용 이중나선 모델 · 염기 변경 즉시 반영</div>
    </div>
    <div className="molecule-legend"><span><i className="legend-blue"/>유효한 입력</span><span><i className="legend-red"/>검증 오류</span></div>
   </article>
   <article className="molecule-card">
    <div className="molecule-card-title"><Activity size={16}/> 번역된 아미노산 사슬 <span>LIVE</span></div>
    <div className="protein-stage">
     {points.length>0?<svg viewBox="0 0 540 170" role="img" aria-label="코돈 번역 결과로 생성한 아미노산 사슬 개념도">
      <polyline points={points.map(p=>p.x+","+p.y).join(" ")} fill="none" stroke={!valid?"#dc5555":"#3e8bca"} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      {points.map((p,i)=><g key={i} onClick={()=>onSelectPosition(i*3)} style={{cursor:"pointer"}}><circle cx={p.x} cy={p.y} r="7" fill={!valid?"#dc5555":Math.floor(selectedPosition/3)===i?"#f0a43a":i%3===0?"#23845e":"#4b91cf"}/><text x={p.x} y={p.y-12} textAnchor="middle" fontSize="9" fill="#31473b">{p.aa}</text></g>)}
     </svg>:<div className="protein-empty">3개 이상의 염기를 입력하면 코돈 번역 결과가 표시됩니다.</div>}
     <div className="helix-caption">첫 번째 염기부터 3개씩 읽은 번역 프레임 · 최대 34개 잔기 표시</div>
    </div>
    <div className="protein-summary"><strong>{aa.length} aa</strong><span>{aa.filter(x=>x==="*").length?"종결 코돈 포함":"종결 코돈 미확인"}</span><span>{aa.length?"아미노산 서열 생성":"번역 결과 없음"}</span></div>
   </article>
  </div>
  <MolecularStructureViewers sequence={sequence} original={original} valid={valid} onSelectPosition={onSelectPosition} />
  <div className="molecular-note"><Info size={15}/><p><b>과학적 해석 범위:</b> DNA 3D는 입력 서열 기반의 교육용 좌표 모델입니다. 단백질 3D는 ESMFold 예측 결과이며 실험으로 확인된 구조가 아닙니다. 예측 신뢰도와 실제 생물학적 기능은 구분해서 해석해야 합니다.</p></div>
  <IntegratedAnalysis sequence={sequence} />
  <div className="molecular-result"><strong>실시간 변화 요약</strong><span>{changed? "기준 서열과 다른 부분이 있습니다.": "기준 서열과 동일합니다."}</span><span>{sequence.length} nt · {aa.length} aa · {pairChanged?"변경 감지":"변경 없음"}</span></div>
 </section>;
}
