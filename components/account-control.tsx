"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical, Loader2, LogOut, Plus, Save, UserRound, X, Dna, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Project = {
  id: string; title: string; summary: string | null; status: string;
  visibility: string; quality_tier: string; created_at: string;
  hypothesis?: string | null; research_question?: string | null;
  method_description?: string | null; organism?: string | null;
};
type SequenceRecord = {
  id: string; label: string; sequence_text: string; sequence_length: number;
  gc_percent: number | null; molecule_type: string; created_at: string;
};
type GeneReference = {
  id: string; source_id: string | null; gene_symbol: string; gene_name: string | null;
  organism: string; chromosome: string | null; start_position: number | null;
  end_position: number | null; strand: string | null; reference_assembly: string | null;
  external_id: string | null; description: string | null;
};
const projectFields = "id,title,summary,status,visibility,quality_tier,created_at,hypothesis,research_question,method_description,organism";
const sequenceFields = "id,label,sequence_text,sequence_length,gc_percent,molecule_type,created_at";

function getGc(sequence: string) {
  const clean = sequence.toUpperCase().replace(/[^ATGC]/g, "");
  if (!clean.length) return 0;
  return Number(((clean.match(/[GC]/g) || []).length / clean.length * 100).toFixed(1));
}
function cleanDna(value: string) {
  return value.toUpperCase().replace(/[^ATGC\s]/g, "").replace(/\s+/g, "");
}

export default function AccountControl() {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [hypothesis, setHypothesis] = useState("");
  const [question, setQuestion] = useState("");
  const [method, setMethod] = useState("");
  const [organism, setOrganism] = useState("교육용 예제 서열");
  const [sequences, setSequences] = useState<SequenceRecord[]>([]);
  const [sequenceLabel, setSequenceLabel] = useState("내 첫 DNA 서열");
  const [sequenceText, setSequenceText] = useState("ATGCGTACGTTAGCTAGCTAACGGTACCTGATCGATCG");
  const [pendingGene, setPendingGene] = useState<GeneReference | null>(null);

  useEffect(() => {
    const openAccount = (event: Event) => {
      const gene = (event as CustomEvent<GeneReference | undefined>).detail;
      setPendingGene(gene || null);
      setActiveProject(null);
      setOpen(true);
      setMessage(gene ? `${gene.gene_symbol} 참고 데이터를 연구실로 가져올 준비가 됐어요.` : "");
    };
    window.addEventListener("open-dna-account", openAccount);
    return () => window.removeEventListener("open-dna-account", openAccount);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => data.subscription.unsubscribe();
  }, []);

  async function loadProjects(userId: string) {
    if (!supabase) return;
    const { data, error } = await supabase.from("research_projects").select(projectFields)
      .eq("owner_id", userId).order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setProjects((data || []) as Project[]);
  }

  useEffect(() => {
    if (!supabase || !session?.user) {
      setProjects([]); setActiveProject(null); setSequences([]);
      return;
    }
    let active = true;
    supabase.from("research_projects").select(projectFields).eq("owner_id", session.user.id)
      .order("created_at", { ascending: false }).then(({ data, error }) => {
        if (!active) return;
        if (error) setMessage(error.message);
        else setProjects((data || []) as Project[]);
      });
    return () => { active = false; };
  }, [session]);

  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return setMessage("Supabase 연결 설정을 확인해 주세요.");
    setBusy(true); setMessage("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: displayName }, emailRedirectTo: "https://open-dna-lab.vercel.app/" },
        });
        if (error) throw error;
        setMessage(data.session ? "회원가입이 완료됐어요. 환영합니다!" : "가입 요청이 완료됐어요. 이메일 인증 링크를 확인한 뒤 로그인해 주세요.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage("로그인됐어요.");
      }
    } catch (error: any) {
      setMessage(error.message || "요청을 처리하지 못했어요.");
    } finally { setBusy(false); }
  }

  async function importGeneReference() {
    if (!supabase || !session?.user || !pendingGene) return;
    setBusy(true); setMessage("");
    const gene = pendingGene;
    const sourceUrl = gene.external_id?.match(/NCBI Gene:(\\d+)/)?.[1]
      ? `https://www.ncbi.nlm.nih.gov/gene/${gene.external_id.match(/NCBI Gene:(\\d+)/)?.[1]}`
      : "https://www.ncbi.nlm.nih.gov/gene/";
    const { data, error } = await supabase.from("research_projects").insert({
      owner_id: session.user.id,
      title: `${gene.gene_symbol} 공개 유전자 참고 프로젝트`,
      summary: `NCBI Gene 공개 주석을 바탕으로 한 참고 프로젝트입니다. 염기서열 자체를 내려받은 것은 아니며, 좌표와 출처 메타데이터를 보존합니다.`,
      organism: gene.organism,
      source_id: gene.source_id,
      visibility: "private",
      status: "draft",
      quality_tier: "exploratory",
      license_name: "NCBI data use policy (check record-level notices)",
      research_question: `${gene.gene_symbol} 유전자 주석과 기준 유전체 좌표를 탐색한다.`,
      method_description: "공개 NCBI Gene 주석의 유전자 기호, 외부 ID, 기준 어셈블리, 염색체 좌표 및 방향을 참고 메타데이터로 기록. 실제 염기서열 분석 전에는 NCBI 원문에서 accession과 최신 주석을 재확인한다.",
      citations: [{
        source: "NCBI Gene",
        external_id: gene.external_id,
        url: sourceUrl,
        gene_symbol: gene.gene_symbol,
        assembly: gene.reference_assembly,
        chromosome: gene.chromosome,
        start: gene.start_position,
        end: gene.end_position,
        strand: gene.strand,
        accessed_at: new Date().toISOString()
      }]
    }).select(projectFields).single();
    if (error) setMessage(error.message);
    else {
      const created = data as Project;
      setProjects((items) => [created, ...items]);
      setPendingGene(null);
      setMessage("공개 유전자 참고정보를 새 비공개 연구 프로젝트로 가져왔어요.");
      await openProject(created);
    }
    setBusy(false);
  }

  async function createProject(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !session?.user || !title.trim()) return;
    setBusy(true); setMessage("");
    const { data, error } = await supabase.from("research_projects").insert({
      owner_id: session.user.id, title: title.trim(), summary: summary.trim() || null,
      visibility: "private", status: "draft", quality_tier: "exploratory",
    }).select(projectFields).single();
    if (error) setMessage(error.message);
    else {
      const created = data as Project;
      setProjects((current) => [created, ...current]);
      setTitle(""); setSummary(""); setMessage("비공개 연구 프로젝트를 만들었어요.");
      openProject(created);
    }
    setBusy(false);
  }

  async function openProject(project: Project) {
    if (!supabase) return;
    setActiveProject(project);
    setHypothesis(project.hypothesis || "");
    setQuestion(project.research_question || "");
    setMethod(project.method_description || "");
    setOrganism(project.organism || "교육용 예제 서열");
    setSequences([]);
    setMessage("");
    const { data, error } = await supabase.from("sequence_records").select(sequenceFields)
      .eq("project_id", project.id).order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    else setSequences((data || []) as SequenceRecord[]);
  }

  async function saveProjectDetails() {
    if (!supabase || !activeProject) return;
    setBusy(true); setMessage("");
    const { data, error } = await supabase.from("research_projects").update({
      hypothesis: hypothesis.trim() || null,
      research_question: question.trim() || null,
      method_description: method.trim() || null,
      organism: organism.trim() || null,
    }).eq("id", activeProject.id).select(projectFields).single();
    if (error) setMessage(error.message);
    else {
      const saved = data as Project;
      setActiveProject(saved);
      setProjects((items) => items.map((item) => item.id === saved.id ? saved : item));
      setMessage("연구 개요를 저장했어요.");
    }
    setBusy(false);
  }

  async function saveSequence(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !activeProject) return;
    const cleaned = cleanDna(sequenceText);
    if (!cleaned.length) return setMessage("A, T, G, C로 된 DNA 서열을 입력해 주세요.");
    setBusy(true); setMessage("");
    const { data, error } = await supabase.from("sequence_records").insert({
      project_id: activeProject.id, label: sequenceLabel.trim() || "이름 없는 서열",
      molecule_type: "DNA", sequence_text: cleaned, gc_percent: getGc(cleaned),
      sequence_role: "exploratory",
    }).select(sequenceFields).single();
    if (error) setMessage(error.message);
    else {
      setSequences((items) => [data as SequenceRecord, ...items]);
      setMessage("DNA 서열을 연구 프로젝트에 저장했어요.");
    }
    setBusy(false);
  }

  async function deleteSequence(id: string) {
    if (!supabase) return;
    setBusy(true); setMessage("");
    const { error } = await supabase.from("sequence_records").delete().eq("id", id);
    if (error) setMessage(error.message);
    else { setSequences((items) => items.filter((item) => item.id !== id)); setMessage("서열 기록을 삭제했어요."); }
    setBusy(false);
  }

  async function updateProjectStatus(status: "draft" | "in_progress" | "completed" | "archived") {
    if (!supabase || !activeProject) return;
    setBusy(true); setMessage("");
    const { data, error } = await supabase.from("research_projects").update({ status })
      .eq("id", activeProject.id).select(projectFields).single();
    if (error) setMessage(error.message);
    else {
      const saved = data as Project;
      setActiveProject(saved);
      setProjects((items) => items.map((item) => item.id === saved.id ? saved : item));
      setMessage("프로젝트 상태를 변경했어요.");
    }
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setMessage("로그아웃됐어요."); setProjects([]); setActiveProject(null); setSequences([]);
  }

  const gc = useMemo(() => getGc(sequenceText), [sequenceText]);
  const statusLabel: Record<string, string> = { draft: "초안", in_progress: "진행 중", completed: "완료", archived: "보관" };

  return (
    <>
      <button className="login-button" onClick={() => { setOpen(true); setMessage(""); }}>
        {session ? "내 연구실" : "로그인"} <ArrowRight size={15} />
      </button>
      {open && <div className="account-overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <section className={"account-modal" + (activeProject ? " account-modal-wide" : "")} role="dialog" aria-modal="true" aria-labelledby="account-title">
          <button className="account-close" onClick={() => { setOpen(false); setActiveProject(null); }} aria-label="닫기"><X size={18} /></button>
          <div className="account-kicker"><FlaskConical size={15} /> OPEN DNA LAB ACCOUNT</div>
          <h2 id="account-title">{session ? (activeProject ? activeProject.title : "나의 연구실") : mode === "login" ? "다시 만나 반가워요." : "탐구를 시작해보세요."}</h2>
          <p className="account-lead">{session ? session.user.email : "계정을 만들면 연구 프로젝트를 저장하고 이어서 탐구할 수 있어요."}</p>
          {!session ? <form className="account-form" onSubmit={submitAuth}>
            {mode === "signup" && <label>표시 이름<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="연구실에서 사용할 이름" maxLength={40} required /></label>}
            <label>이메일<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required /></label>
            <label>비밀번호<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8자 이상 권장" minLength={8} required /></label>
            <button className="primary-button account-submit" disabled={busy}>{busy ? <Loader2 className="spin" size={16} /> : null}{mode === "login" ? "로그인" : "회원가입"} <ArrowRight size={15} /></button>
            <button type="button" className="account-switch" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>{mode === "login" ? "아직 계정이 없나요? 회원가입" : "이미 계정이 있나요? 로그인"}</button>
          </form> : activeProject ? <>
            <button className="account-back" onClick={() => { setActiveProject(null); setMessage(""); }}><ArrowLeft size={16} /> 프로젝트 목록</button>
            <div className="research-detail-grid">
              <section className="research-detail-card">
                <div className="research-detail-heading"><strong>연구 설계</strong><span>PRIVATE · {statusLabel[activeProject.status] || activeProject.status}</span></div>
                <label>연구 질문<textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={2} placeholder="무엇을 알아보고 싶나요?" /></label>
                <label>가설<textarea value={hypothesis} onChange={(e) => setHypothesis(e.target.value)} rows={2} placeholder="예상하는 결과나 관계를 적어보세요." /></label>
                <label>탐구 대상<input value={organism} onChange={(e) => setOrganism(e.target.value)} maxLength={120} /></label>
                <label>분석 방법<textarea value={method} onChange={(e) => setMethod(e.target.value)} rows={3} placeholder="사용한 데이터, 분석 절차, 도구 버전을 기록하세요." /></label>
                <button className="primary-button account-submit" onClick={saveProjectDetails} disabled={busy}><Save size={15} /> 연구 설계 저장</button>
                <div className="research-status-actions">
                  <label>진행 상태<select value={activeProject.status} onChange={(e) => updateProjectStatus(e.target.value as "draft" | "in_progress" | "completed" | "archived")} disabled={busy}><option value="draft">초안</option><option value="in_progress">진행 중</option><option value="completed">완료</option><option value="archived">보관</option></select></label>
                </div>
              </section>
              <section className="research-detail-card">
                <div className="research-detail-heading"><strong><Dna size={17} /> DNA 서열 기록</strong><span>{sequences.length}개 저장</span></div>
                <form className="sequence-save-form" onSubmit={saveSequence}>
                  <label>서열 이름<input value={sequenceLabel} onChange={(e) => setSequenceLabel(e.target.value)} maxLength={120} /></label>
                  <label>DNA 염기서열<textarea value={sequenceText} onChange={(e) => setSequenceText(cleanDna(e.target.value))} rows={4} spellCheck={false} placeholder="A, T, G, C 염기만 입력" /></label>
                  <div className="sequence-preview"><span>{sequenceText.length} bp</span><span>GC {gc}%</span><span>DNA · 시뮬레이션</span></div>
                  <button className="primary-button account-submit" disabled={busy || !cleanDna(sequenceText).length}><Plus size={15} /> 서열 저장</button>
                </form>
                <div className="saved-sequences">{sequences.length ? sequences.map((item) => <article key={item.id}><div><strong>{item.label}</strong><small>{item.sequence_length} bp · GC {item.gc_percent ?? 0}% · {new Date(item.created_at).toLocaleDateString("ko-KR")}</small><code>{item.sequence_text.slice(0, 48)}{item.sequence_text.length > 48 ? "…" : ""}</code></div><button onClick={() => deleteSequence(item.id)} disabled={busy} aria-label="서열 삭제"><Trash2 size={15} /></button></article>) : <div className="account-empty"><Dna size={19} /> 아직 저장된 서열이 없어요.</div>}</div>
              </section>
            </div>
          </> : <>
            {pendingGene && <section className="gene-import-prompt">
              <div><strong><Dna size={16} /> 공개 데이터 가져오기</strong>
                <p><b>{pendingGene.gene_symbol}</b> · {pendingGene.gene_name || pendingGene.organism}</p>
                <small>{pendingGene.external_id} · {pendingGene.reference_assembly} · chr{pendingGene.chromosome}:{pendingGene.start_position?.toLocaleString()}–{pendingGene.end_position?.toLocaleString()} ({pendingGene.strand === "-" ? "역방향" : "정방향"})</small>
                <p>염기서열을 임의로 복사하지 않고, 출처·좌표·어셈블리 정보를 프로젝트 인용 기록에 저장합니다.</p>
              </div>
              <button className="primary-button account-submit" onClick={importGeneReference} disabled={busy}>내 연구실로 가져오기 <ArrowRight size={15} /></button>
            </section>}
            <form className="project-create" onSubmit={createProject}>
              <strong><Plus size={16} /> 새 연구 프로젝트</strong>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: GC 비율과 서열 길이 비교" maxLength={120} required />
              <textarea value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="무엇을 알아보고 싶은지 간단히 적어보세요." rows={2} />
              <button className="primary-button account-submit" disabled={busy || !title.trim()}>프로젝트 만들기 <ArrowRight size={15} /></button>
            </form>
            <div className="project-list-title">저장된 프로젝트 <span>{projects.length}</span></div>
            {projects.length ? <div className="account-projects">{projects.map((project) => <button className="project-open-item" key={project.id} onClick={() => openProject(project)}><div><strong>{project.title}</strong><small>{project.summary || "설명 없음"} · {new Date(project.created_at).toLocaleDateString("ko-KR")}</small></div><span>{statusLabel[project.status] || project.status}</span><ArrowRight size={16} /></button>)}</div> : <div className="account-empty"><UserRound size={20} /> 아직 만든 연구 프로젝트가 없어요.</div>}
            <button className="account-logout" onClick={signOut}><LogOut size={15} /> 로그아웃</button>
          </>}
          {message && <div className="account-message" role="status"><CheckCircle2 size={15} />{message}</div>}
          <p className="account-safety">개인 DNA 정보는 입력하지 마세요. 현재는 공개·예제 데이터 기반 시뮬레이션만 지원합니다.</p>
        </section>
      </div>}
    </>
  );
}
