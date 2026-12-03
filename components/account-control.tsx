"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, FlaskConical, Loader2, LogOut, Plus, UserRound, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Project = {
  id: string;
  title: string;
  summary: string | null;
  status: string;
  visibility: string;
  quality_tier: string;
  created_at: string;
};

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

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user) {
      setProjects([]);
      return;
    }
    let active = true;
    supabase.from("research_projects").select("id,title,summary,status,visibility,quality_tier,created_at").eq("owner_id", session.user.id).order("created_at", { ascending: false }).then(({ data, error }) => {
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
          options: {\n            data: { display_name: displayName },\n            emailRedirectTo: "https://open-dna-lab.vercel.app/",\n          },
        });
        if (error) throw error;
        if (!data.session) setMessage("가입 요청이 완료됐어요. 이메일 인증 링크를 확인한 뒤 로그인해 주세요.");
        else setMessage("회원가입이 완료됐어요. 환영합니다!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage("로그인됐어요.");
      }
    } catch (error: any) {
      setMessage(error.message || "요청을 처리하지 못했어요.");
    } finally { setBusy(false); }
  }

  async function createProject(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !session?.user || !title.trim()) return;
    setBusy(true); setMessage("");
    const { data, error } = await supabase.from("research_projects").insert({
      owner_id: session.user.id,
      title: title.trim(),
      summary: summary.trim() || null,
      visibility: "private",
      status: "draft",
      quality_tier: "exploratory",
    }).select("id,title,summary,status,visibility,quality_tier,created_at").single();
    if (error) setMessage(error.message);
    else {
      setProjects((current) => [data as Project, ...current]);
      setTitle(""); setSummary(""); setMessage("새 연구 프로젝트를 비공개로 만들었어요.");
    }
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setMessage("로그아웃됐어요.");
    setProjects([]);
  }

  return (
    <>
      <button className="login-button" onClick={() => { setOpen(true); setMessage(""); }}>
        {session ? "내 연구실" : "로그인"} <ArrowRight size={15} />
      </button>
      {open && <div className="account-overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
          <button className="account-close" onClick={() => setOpen(false)} aria-label="닫기"><X size={18} /></button>
          <div className="account-kicker"><FlaskConical size={15} /> OPEN DNA LAB ACCOUNT</div>
          <h2 id="account-title">{session ? "나의 연구실" : mode === "login" ? "다시 만나 반가워요." : "탐구를 시작해보세요."}</h2>
          <p className="account-lead">{session ? session.user.email : "계정을 만들면 연구 프로젝트를 저장하고 이어서 탐구할 수 있어요."}</p>
          {!session ? <form className="account-form" onSubmit={submitAuth}>
            {mode === "signup" && <label>표시 이름<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="연구실에서 사용할 이름" maxLength={40} required /></label>}
            <label>이메일<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required /></label>
            <label>비밀번호<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8자 이상 권장" minLength={8} required /></label>
            <button className="primary-button account-submit" disabled={busy}>{busy ? <Loader2 className="spin" size={16} /> : null}{mode === "login" ? "로그인" : "회원가입"} <ArrowRight size={15} /></button>
            <button type="button" className="account-switch" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>{mode === "login" ? "아직 계정이 없나요? 회원가입" : "이미 계정이 있나요? 로그인"}</button>
          </form> : <>
            <form className="project-create" onSubmit={createProject}>
              <strong><Plus size={16} /> 새 연구 프로젝트</strong>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: GC 비율과 서열 길이 비교" maxLength={120} required />
              <textarea value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="무엇을 알아보고 싶은지 간단히 적어보세요." rows={2} />
              <button className="primary-button account-submit" disabled={busy || !title.trim()}>프로젝트 만들기 <ArrowRight size={15} /></button>
            </form>
            <div className="project-list-title">저장된 프로젝트 <span>{projects.length}</span></div>
            {projects.length ? <div className="account-projects">{projects.map((project) => <article key={project.id}><div><strong>{project.title}</strong><small>{project.summary || "설명 없음"} · {new Date(project.created_at).toLocaleDateString("ko-KR")}</small></div><span>비공개</span></article>)}</div> : <div className="account-empty"><UserRound size={20} /> 아직 만든 연구 프로젝트가 없어요.</div>}
            <button className="account-logout" onClick={signOut}><LogOut size={15} /> 로그아웃</button>
          </>}
          {message && <div className="account-message" role="status"><CheckCircle2 size={15} />{message}</div>}
          <p className="account-safety">개인 DNA 정보는 입력하지 마세요. 현재는 공개·예제 데이터 기반 시뮬레이션만 지원합니다.</p>
        </section>
      </div>}
    </>
  );
}
