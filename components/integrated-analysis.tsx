"use client";
import { useEffect, useMemo, useState } from "react";
import { Activity, Atom, BookOpen, Brain, Dna, FlaskConical, Info, LoaderCircle, Microscope, Sparkles } from "lucide-react";

const codons:Record<string,string>={TTT:"F",TTC:"F",TTA:"L",TTG:"L",TCT:"S",TCC:"S",TCA:"S",TCG:"S",TAT:"Y",TAC:"Y",TAA:"*",TAG:"*",TGT:"C",TGC:"C",TGA:"*",TGG:"W",CTT:"L",CTC:"L",CTA:"L",CTG:"L",CCT:"P",CCC:"P",CCA:"P",CCG:"P",CAT:"H",CAC:"H",CAA:"Q",CAG:"Q",CGT:"R",CGC:"R",CGA:"R",CGG:"R",ATT:"I",ATC:"I",ATA:"I",ATG:"M",ACT:"T",ACC:"T",ACA:"T",ACG:"T",AAT:"N",AAC:"N",AAA:"K",AAG:"K",AGT:"S",AGC:"S",AGA:"R",AGG:"R",GTT:"V",GTC:"V",GTA:"V",GTG:"V",GCT:"A",GCC:"A",GCA:"A",GCG:"A",GAT:"D",GAC:"D",GAA:"E",GAG:"E",GGT:"G",GGC:"G",GGA:"G",GGG:"G"};
const masses:Record<string,number>={A:71.0788,R:156.1875,N:114.1038,D:115.0886,C:103.1388,E:129.1155,Q:128.1307,G:57.0519,H:137.1411,I:113.1594,L:113.1594,K:128.1741,M:131.1926,F:147.1766,P:97.1167,S:87.0782,T:101.1051,W:186.2132,Y:163.176,V:99.1326};
const hydrophobic=new Set(["A","V","I","L","M","F","W","Y"]);
function translate(s:string){const out:string[]=[];for(let i=0;i+2<s.length;i+=3){const a=codons[s.slice(i,i+3)];if(!a)break;if(a==="*")break;out.push(a);}return out.join("");}
function properties(aa:string){const m=aa.split("").reduce((s,a)=>s+(masses[a]||0),18.0153);const hydro=aa.length?aa.split("").filter(a=>hydrophobic.has(a)).length/aa.length*100:0;const positive=(aa.match(/[RKH]/g)||[]).length,negative=(aa.match(/[DE]/g)||[]).length;const charge=positive-negative;const pI=Math.max(3,Math.min(12,7+(charge/Math.max(1,aa.length))*12));return {mass:m,hydro,charge,pI,positive,negative};}
type Result={provider:string;variant:string;scores:Record<string,number>;features:{name:string;value:number}[]};
export default function IntegratedAnalysis({sequence}:{sequence:string}){
 const aa=useMemo(()=>translate(sequence),[sequence]);const p=useMemo(()=>properties(aa),[aa]);
 const [selectedGene,setSelectedGene]=useState("TP53");
 const [chromosome,setChromosome]=useState("17"),[position,setPosition]=useState("7675088"),[ref,setRef]=useState("C"),[alt,setAlt]=useState("T"),[condition,setCondition]=useState("UBERON:0000178_CL:0001054");
 const geneExamples:Record<string,{label:string;chr:string;pos:string;ref:string;alt:string;description:string;source:string}>={
  TP53:{label:"TP53 · p.Arg175His 예시 변이",chr:"17",pos:"7675088",ref:"C",alt:"T",description:"세포가 DNA 손상을 감지하고 반응하는 데 중요한 p53 단백질의 예시 변이입니다.",source:"ClinVar VCV000012374"},
 };
 function chooseGene(value:string){setSelectedGene(value);const v=geneExamples[value];if(v){setChromosome(v.chr);setPosition(v.pos);setRef(v.ref);setAlt(v.alt);setAtlas(null);setAg2(null);setError("");}}
 const [atlas,setAtlas]=useState<Result|null>(null),[ag2,setAg2]=useState<any>(null),[loading,setLoading]=useState(""),[error,setError]=useState(""),[apiStatus,setApiStatus]=useState("확인 중");
 useEffect(()=>{fetch("/api/alphagenome").then(r=>r.json()).then(d=>setApiStatus(d.status==="ready"?"분석 서버 연결됨":d.status==="worker_required"?"분석 서버 준비 필요":"연결 확인 필요")).catch(()=>setApiStatus("연결 확인 실패"));},[]);
 async function call(action:string){setError("");if(!position){setError("먼저 GRCh38 기준 염색체 위치를 입력해 주세요. 예: chr17의 7668400");return;}if(!/^[1-9][0-9]*$/.test(position)){setError("염색체 위치는 1 이상의 정수로 입력해 주세요.");return;}if(ref===alt){setError("기준 염기와 변경 염기는 서로 달라야 합니다.");return;}setLoading(action);try{const response=await fetch("/api/alphagenome",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,chromosome,position:Number(position),ref,alt,condition})});const data=await response.json();if(!response.ok)throw new Error(data.error||"분석 요청 실패");if(action==="atlas")setAtlas(data);else setAg2(data);}catch(e:any){setError(e.message||"분석에 실패했습니다.");}finally{setLoading("");}}
 const features=atlas?.features||[];
 return <section className="integrated-analysis">
  <div className="integrated-head"><div><span className="panel-kicker">OPEN SCIENCE · LEARN & DISCOVER</span><h3><Brain size={19}/> 유전자부터 단백질까지 통합 분석</h3><p>어린 탐험가도 이해할 수 있도록 어려운 생물학 용어를 쉬운 설명과 함께 보여줍니다.</p></div><span className="analysis-chip">RESEARCH MODE</span></div>
  <div className="analysis-cards">
   <article className="analysis-card"><div className="analysis-card-title"><Atom size={17}/> 단백질의 기본 성질 <span>서열 계산</span></div><div className="analysis-metrics"><div><small>아미노산 길이</small><b>{aa.length} <i>aa</i></b></div><div><small>분자량 추정</small><b>{(p.mass/1000).toFixed(2)} <i>kDa</i></b></div><div><small>소수성 잔기 비율</small><b>{p.hydro.toFixed(1)}<i>%</i></b></div><div><small>전하 경향</small><b>{p.charge>0?"양전하":p.charge<0?"음전하":"중성 근처"}</b></div><div><small>등전점 간이 추정</small><b>{p.pI.toFixed(1)}</b></div><div><small>양/음전하 잔기</small><b>{p.positive} / {p.negative}</b></div></div><p className="kid-explain">쉽게 말하면: 단백질은 아미노산 구슬이 이어진 끈 같아요. 어떤 구슬이 얼마나 들어 있는지에 따라 물과 친한 정도, 전기적 성질, 무게가 달라져요.</p><small className="analysis-caveat">서열에서 계산한 교육용 근사치입니다. 실제 접힘·안정성·용해도 또는 기능 예측 결과가 아닙니다.</small></article>
   <article className="analysis-card"><div className="analysis-card-title"><Microscope size={17}/> 구조와 기능 해석 <span>다음 분석 단계</span></div><ul className="analysis-checklist"><li><b>3D 접힘 모양</b><span>ESMFold 예측 구조를 확인하고 영역별 신뢰도를 함께 표시</span></li><li><b>단백질 도메인</b><span>Pfam / InterPro 데이터베이스와 서열을 대조</span></li><li><b>기능 및 위치</b><span>UniProt 주석과 기능성 모티프를 근거로 해석</span></li><li><b>변이 전후 비교</b><span>같은 조건에서 REF와 ALT 구조·성질 차이를 비교</span></li></ul><p className="kid-explain">쉽게 말하면: 모양만 보고 단백질의 일을 단정할 수는 없어요. 과학자들은 비슷한 단백질과 실험 기록도 함께 살펴봐요.</p></article>
  </div>
  <div className="genome-analysis">
   <div className="genome-analysis-title"><Dna size={18}/><div><b>Google DeepMind 유전자 지도 분석</b><span>AlphaGenome Atlas + AlphaGenome 2 · {apiStatus}</span></div></div>
   <p className="genome-intro">유전자 이름을 고르면 검증된 학습용 변이 예시와 위치를 자동으로 채워줍니다. 어려운 염색체 좌표를 직접 찾을 필요가 없어요.</p>
   <div className="gene-picker">
    <label>탐구할 유전자 선택
     <select value={selectedGene} onChange={e=>chooseGene(e.target.value)}>
      <option value="TP53">TP53 · 세포의 DNA 감시자</option>
     </select>
    </label>
    <div className="gene-example-note"><b>{geneExamples[selectedGene].label}</b><span>{geneExamples[selectedGene].description}</span><small>NCBI ClinVar 근거 · {geneExamples[selectedGene].source} · GRCh38</small></div>
   </div>
   <details className="advanced-variant-input"><summary>고급 설정 · 염색체 위치와 염기 직접 입력</summary>
   <div className="variant-form"><label>염색체<select value={chromosome} onChange={e=>setChromosome(e.target.value)}>{Array.from({length:22},(_,i)=><option key={i+1} value={String(i+1)}>chr{i+1}</option>)}<option value="X">chrX</option><option value="Y">chrY</option></select></label><label>위치 (GRCh38, 1-based)<input value={position} onChange={e=>setPosition(e.target.value.replace(/\D/g,""))} placeholder="예: 7675088" inputMode="numeric"/></label><label>기준 염기<input value={ref} maxLength={1} onChange={e=>setRef(e.target.value.toUpperCase().replace(/[^ATGC]/g,""))}/></label><label>변경 염기<input value={alt} maxLength={1} onChange={e=>setAlt(e.target.value.toUpperCase().replace(/[^ATGC]/g,""))}/></label></div></details>
   <label className="condition-field">분석할 세포·조직 조건<select value={condition} onChange={e=>setCondition(e.target.value)}><option value="UBERON:0000178_CL:0001054">혈액 단핵구 (예시 조건)</option><option value="UBERON:0002048">폐 조직</option><option value="UBERON:0000955">뇌 조직</option><option value="UBERON:0002107">간 조직</option><option value="UBERON:0000948">심장 조직</option></select></label>
   <p className="genome-intro genome-input-hint">선택한 예시: {selectedGene} · chr{chromosome}:{position} {ref}→{alt}. 학습용 예시이며 개인 건강이나 질병을 판단하는 자료가 아닙니다.</p>\n   <div className="genome-actions"><button disabled={!!loading} onClick={()=>call("atlas")}>{loading==="atlas"?<><LoaderCircle className="spin" size={15}/> Atlas 조회 중</>:<><Sparkles size={15}/> Atlas 변이 지도 조회</>}</button><button disabled={!!loading||!position||ref===alt} onClick={()=>call("alphagenome2")}>{loading==="alphagenome2"?<><LoaderCircle className="spin" size={15}/> AlphaGenome 2 분석 중</>:<><Activity size={15}/> AlphaGenome 2 분석 실행</>}</button></div>
   {error&&<div className="analysis-error">{error}</div>}
   {atlas&&<div className="model-result"><b>AlphaGenome Atlas 결과</b><p>{atlas.variant}</p>{atlas.scores.avi_raw!==undefined&&<div className="atlas-score"><span>AVI 원점수</span><strong>{atlas.scores.avi_raw.toFixed(4)}</strong></div>}{atlas.scores.avi_quantile!==undefined&&<div className="atlas-score"><span>AVI 분위수</span><strong>{(atlas.scores.avi_quantile*100).toFixed(1)}%</strong></div>}<b>영향 기여 항목</b>{features.slice(0,8).map(f=><div className="feature-row" key={f.name}><span>{f.name.replaceAll("_"," ")}</span><strong>{f.value.toFixed(4)}</strong></div>)}<small>AVI는 변이 우선순위화 점수이며 질병 가능성 또는 개인 건강 진단값이 아닙니다.</small></div>}
   {ag2&&<div className="model-result"><b>AlphaGenome 2 결과</b><p>{ag2.variant} · {ag2.condition}</p>{ag2.scores?.length?ag2.scores.slice(0,12).map((row:any,i:number)=><div className="feature-row" key={i}><span>{row.scorer||row.name||"예측 항목"} {row.gene_symbol||""}</span><strong>{String(row.raw_score??row.score??"—")}</strong></div>):<p>모델이 반환한 상세 데이터가 없습니다. 결과 원문을 확인해야 합니다.</p>}</div>}
  </div>
  <div className="child-science-note"><BookOpen size={17}/><p><b>꼬마 과학자 안내</b><br/>AI는 과학자의 생각을 돕는 예측 도구예요. 파란색이나 높은 점수가 '좋다'는 뜻도, 빨간색이나 큰 점수가 '나쁘다'는 뜻도 아니에요. 예측은 실험으로 확인해야 해요.</p></div>
  <div className="analysis-sources"><a href="https://deepmind.google/science/alphagenome/" target="_blank" rel="noreferrer">AlphaGenome 공식 소개</a><a href="https://github.com/google-deepmind/alphagenome" target="_blank" rel="noreferrer">공식 API 및 사용법</a></div>
 </section>;
}
