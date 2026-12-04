"use client";

import { useEffect, useMemo, useState } from "react";
import { Database, ExternalLink, Search, ShieldCheck, Dna, RefreshCw } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Source = { id:string; title:string; provider:string; accession:string|null; source_url:string|null; license_name:string|null; license_url:string|null; organism:string|null; assembly:string|null; description:string|null; status:string };
type Gene = { id:string; source_id:string|null; gene_symbol:string; gene_name:string|null; organism:string; chromosome:string|null; start_position:number|null; end_position:number|null; strand:string|null; reference_assembly:string|null; external_id:string|null; description:string|null };
export default function DataCenter() {
  const [sources,setSources]=useState<Source[]>([]);
  const [genes,setGenes]=useState<Gene[]>([]);
  const [search,setSearch]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  async function load(){
    if(!supabase){setError("데이터베이스 연결 설정을 확인해 주세요.");setLoading(false);return;}
    setLoading(true);setError("");
    const [s,g]=await Promise.all([
      supabase.from("dataset_sources").select("id,title,provider,accession,source_url,license_name,license_url,organism,assembly,description,status").eq("status","reviewed").order("title"),
      supabase.from("genes").select("id,source_id,gene_symbol,gene_name,organism,chromosome,start_position,end_position,strand,reference_assembly,external_id,description").order("gene_symbol").limit(500)
    ]);
    if(s.error||g.error)setError(s.error?.message||g.error?.message||"데이터를 불러오지 못했습니다.");
    else {setSources((s.data||[]) as Source[]);setGenes((g.data||[]) as Gene[]);}
    setLoading(false);
  }
  useEffect(()=>{void load();},[]);
  const filtered=useMemo(()=>genes.filter(g=>(g.gene_symbol+" "+(g.gene_name||"")+" "+(g.external_id||"")+" "+(g.chromosome||"")).toLowerCase().includes(search.toLowerCase())),[genes,search]);
  return <div className="content-panel data-center-panel">
    <div className="panel-top"><div><div className="panel-kicker">OPEN REFERENCE DATA</div><h3><Database size={19}/> 공개 DNA 데이터센터</h3></div><span className="demo-chip"><span/> SOURCE-LINKED</span></div>
    <p className="data-center-intro">출처와 기준 유전체가 확인된 공개 참고 데이터를 찾아보고, 연구 프로젝트의 참고 자료로 활용하세요.</p>
    <div className="data-center-stats"><div><strong>{sources.length}</strong><span>검토된 데이터 출처</span></div><div><strong>{genes.length}</strong><span>등록된 유전자 항목</span></div><div><strong>GRCh38</strong><span>참조 어셈블리 예시</span></div></div>
    <div className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="유전자 기호, 이름, 염색체 검색"/></div>
    {loading?<div className="data-center-empty"><RefreshCw size={18}/> 공개 데이터를 불러오는 중입니다.</div>:error?<div className="data-center-empty">{error}<button onClick={()=>void load()}>다시 시도</button></div>:<>
      <div className="data-section-title"><Dna size={17}/> 유전자 참고 항목 <span>{filtered.length}건</span></div>
      {filtered.length?filtered.map(g=><article className="gene-record" key={g.id}><div className="gene-record-head"><strong>{g.gene_symbol}</strong><span>{g.external_id||"외부 ID 미등록"}</span></div><p>{g.gene_name||"이름 정보 없음"} · {g.organism}</p><div className="gene-record-meta"><span>염색체 {g.chromosome||"—"}</span><span>{g.start_position?.toLocaleString()||"—"}–{g.end_position?.toLocaleString()||"—"}</span><span>{g.strand==="-"?"역방향":"정방향"}</span><span>{g.reference_assembly||"어셈블리 미상"}</span></div>{g.description&&<small>{g.description}</small>}<button className="gene-import-button" onClick={()=>window.dispatchEvent(new CustomEvent("open-dna-account",{detail:g}))}>내 연구실에 가져오기 <ExternalLink size={14}/></button></article>):<div className="data-center-empty">검색 결과가 없습니다.</div>}
      <div className="data-section-title"><ShieldCheck size={17}/> 데이터 출처 및 사용 조건 <span>{sources.length}건</span></div>
      {sources.map(s=><article className="source-record" key={s.id}><div><strong>{s.title}</strong><p>{s.provider} · {s.organism||"생물종 미기재"} · {s.assembly||"어셈블리 미기재"}</p><small>{s.description}</small><div className="source-license">사용 조건: {s.license_name||"별도 확인 필요"}</div></div>{s.source_url&&<a href={s.source_url} target="_blank" rel="noreferrer" aria-label="원문 출처 열기"><ExternalLink size={17}/></a>}</article>)}
      <p className="data-center-disclaimer">참고용 공개 주석 데이터입니다. 좌표는 지정된 어셈블리 기준이며, 의학적 판단이나 개인 유전정보 해석에 사용할 수 없습니다. 재사용 전 원문과 개별 레코드의 최신 상태·라이선스를 확인하세요.</p>
    </>}
  </div>;
}
