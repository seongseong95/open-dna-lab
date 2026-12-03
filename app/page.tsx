"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, BookOpen, Check, ChevronDown,
  CircleHelp, Dna, FlaskConical, Globe2, Heart, Info, Layers3, Menu,
  MessageSquare, Microscope, Play, Search, ShieldCheck, Sparkles,
  Terminal, Users, X
} from "lucide-react";

type Tab = "explore" | "research" | "community";
const starter = "ATGCGTACGTTAGCTAGCTAACGGTACCTGATCGATCG";

function gcPercent(sequence: string) {
  const valid = sequence.toUpperCase().replace(/[^ATGC]/g, "");
  if (!valid.length) return 0;
  return Math.round(((valid.match(/[GC]/g) || []).length / valid.length) * 100);
}
function complement(sequence: string) {
  const pairs: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
  return sequence.toUpperCase().replace(/[^ATGC]/g, "").split("").map((base) => pairs[base] || base).join("");
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("explore");
  const [sequence, setSequence] = useState(starter);
  const [original, setOriginal] = useState(starter);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  const cleanSequence = sequence.toUpperCase().replace(/\s/g, "");
  const valid = /^[ATGC]*$/.test(cleanSequence);
  const gc = useMemo(() => gcPercent(cleanSequence), [cleanSequence]);
  const length = cleanSequence.length;
  const changed = cleanSequence !== original;

  function updateSequence(value: string) {
    setSequence(value.toUpperCase().replace(/[^ATGCatgc\s]/g, ""));
    setNotice("");
  }
  function replaceAt(index: number, base: string) {
    const chars = cleanSequence.split("");
    if (index < 0 || index >= chars.length) return;
    chars[index] = base;
    setSequence(chars.join(""));
    setNotice(`위치 ${index + 1}의 염기를 ${base}(으)로 바꿨어요.`);
  }
  function reset() {
    setSequence(original);
    setNotice("기준 서열로 되돌렸어요.");
  }
  function loadDemo() {
    setOriginal(starter);
    setSequence(starter);
    setNotice("예제 서열을 불러왔어요.");
  }
  function copyReverse() {
    setSequence(complement(cleanSequence).split("").reverse().join(""));
    setNotice("상보적 역방향 서열을 편집기에 넣었어요.");
  }

  const navItems: { id: Tab; label: string; icon: typeof Dna }[] = [
    { id: "explore", label: "DNA 탐색실", icon: Dna },
    { id: "research", label: "연구 데이터", icon: Layers3 },
    { id: "community", label: "커뮤니티", icon: Users },
  ];

  return (
    <main>
      <div className="announcement"><span className="announcement-dot" /> OPEN DNA LAB <span className="announcement-divider">/</span> 누구나 참여하는 열린 DNA 탐구 공간 <span className="announcement-right">BETA PREVIEW</span></div>
      <header className="site-header">
        <a className="brand" href="#" onClick={() => setTab("explore")}><span className="brand-mark"><Dna size={23} /></span><span>open<span className="brand-light">DNA</span>lab<span className="brand-period">.</span></span></a>
        <nav className="desktop-nav" aria-label="주 메뉴">
          {navItems.map((item) => <button key={item.id} className={tab === item.id ? "nav-link active" : "nav-link"} onClick={() => setTab(item.id)}><item.icon size={16} />{item.label}</button>)}
          <a className="nav-link" href="/guide"><BookOpen size={16} />기초 가이드</a>
        </nav>
        <div className="header-actions"><button className="language-button"><Globe2 size={15} /> KR <ChevronDown size={13} /></button><button className="login-button" onClick={() => setNotice("회원가입 기능은 다음 개발 단계에서 연결할 예정이에요.")}>로그인 <ArrowRight size={15} /></button><button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="메뉴">{mobileMenu ? <X /> : <Menu />}</button></div>
        {mobileMenu && <div className="mobile-nav">{navItems.map((item) => <button key={item.id} onClick={() => { setTab(item.id); setMobileMenu(false); }}>{item.label}</button>)}</div>}
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> OPEN SCIENCE FOR EVERYONE</div>
          <h1>DNA 연구의 문턱을<br /><span>모두에게 열다.</span></h1>
          <p className="hero-description">호기심에서 시작해 데이터로 기록하고, 지식으로 나누는 곳.<br />누구나 DNA를 탐구하고 함께 과학의 가능성을 넓혀보세요.</p>
          <div className="hero-buttons"><button className="primary-button" onClick={() => { setTab("explore"); document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" }); }}>탐구 시작하기 <ArrowRight size={17} /></button><button className="text-button" onClick={() => setTab("research")}>공개 연구 둘러보기 <ArrowDownRight size={16} /></button></div>
          <div className="hero-note"><ShieldCheck size={15} /> 현재는 공개·예제 서열을 이용한 컴퓨터 시뮬레이션 베타입니다.</div>
        </div>
        <div className="hero-visual" aria-label="DNA 이중나선 그래픽">
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="dna-illustration"><div className="helix helix-left">{Array.from({ length: 11 }, (_, i) => <i key={i} style={{ top: `${i * 9.2}%`, transform: `translateX(${Math.sin(i * .8) * 25}px) rotate(${Math.cos(i * .8) * 28}deg)` }} />)}</div><div className="helix helix-right">{Array.from({ length: 11 }, (_, i) => <i key={i} style={{ top: `${i * 9.2}%`, transform: `translateX(${Math.sin(i * .8 + 2) * 25}px) rotate(${Math.cos(i * .8 + 2) * 28}deg)` }} />)}</div><div className="base-pairs">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ top: `${i * 11 + 3}%`, transform: `rotate(${Math.sin(i * .8) * 24}deg)`, width: `${35 + Math.abs(Math.sin(i)) * 24}px` }} />)}</div></div>
          <div className="floating-tag tag-top"><span className="tag-dot green" /> A · T <small>BASE PAIR</small></div><div className="floating-tag tag-bottom"><span className="tag-dot purple" /> G · C <small>BASE PAIR</small></div><div className="visual-caption">A SHARED SPACE FOR DISCOVERY <span>01 / 04</span></div>
        </div>
      </section>

      <section className="stats-strip"><div><strong>01</strong><span>누구나 시작하는 탐구</span></div><div><strong>OPEN</strong><span>공개 데이터 기반</span></div><div><strong>SHARE</strong><span>함께 쌓는 연구 기록</span></div><div><strong>SAFE</strong><span>시뮬레이션 중심 설계</span></div></section>

      <section className="workspace-section" id="workspace">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR FIRST DISCOVERY</div><h2>오늘의 탐구를 시작해볼까요?</h2><p>복잡한 장비 없이, 브라우저에서 DNA 서열을 살펴보고 변화를 실험해보세요.</p></div><div className="beta-label"><span /> INTERACTIVE PREVIEW</div></div>
        <div className="workspace-layout">
          <aside className="workspace-sidebar"><div className="sidebar-label">WORKSPACE</div>{navItems.map((item, index) => <button key={item.id} className={tab === item.id ? "side-link selected" : "side-link"} onClick={() => setTab(item.id)}><item.icon size={17} /><span>{item.label}</span>{index === 0 && <span className="side-count">01</span>}</button>)}<div className="sidebar-divider" /><div className="sidebar-label">MY SPACE</div><button className="side-link" onClick={() => setNotice("내 연구실은 로그인 기능 오픈 후 사용할 수 있어요.")}><Microscope size={17} /><span>내 연구실</span><span className="lock-label">준비 중</span></button><div className="sidebar-help"><CircleHelp size={18} /><strong>처음이신가요?</strong><p>DNA와 염기서열의 기초부터 차근차근 알아보세요.</p><button onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}>가이드 보기 <ArrowRight size={13} /></button></div></aside>
          <div className="workspace-main">
            {tab === "explore" && <div className="editor-panel">
              <div className="panel-top"><div><div className="panel-kicker">DNA SEQUENCE EDITOR</div><h3><Dna size={19} /> 서열 탐색 및 편집</h3></div><span className="demo-chip"><span /> DEMO DATA</span></div>
              <div className="editor-toolbar"><div className="file-label"><Terminal size={15} /> sample_sequence.fasta</div><button onClick={loadDemo}>예제 불러오기</button></div>
              <div className="sequence-area"><div className="line-number">01</div><textarea aria-label="DNA 염기서열 편집기" spellCheck={false} value={sequence} onChange={(e) => updateSequence(e.target.value)} placeholder="A, T, G, C 염기서열을 입력하세요." /><div className="sequence-hint">허용 염기: A · T · G · C</div></div>
              <div className="editor-actions"><div className="edit-status">{changed ? <><span className="status-dot changed" /> 수정된 서열</> : <><span className="status-dot" /> 기준 서열</>}</div><div className="action-group"><button className="subtle-button" onClick={reset}>초기화</button><button className="analyze-button" onClick={() => setAnalysisOpen(true)} disabled={!length || !valid}><Sparkles size={15} /> 기초 분석하기</button></div></div>
              {notice && <div className="inline-notice"><Info size={14} />{notice}<button onClick={() => setNotice("")} aria-label="알림 닫기"><X size={13} /></button></div>}
              <div className="quick-edit"><div><strong>빠른 편집</strong><span>원하는 염기를 선택해 첫 번째 위치를 바꿔보세요.</span></div><div className="base-buttons">{["A", "T", "G", "C"].map((base) => <button key={base} className={`base-button base-${base.toLowerCase()}`} onClick={() => replaceAt(0, base)}>{base}</button>)}</div><button className="reverse-button" onClick={copyReverse}>상보적 역방향 <ArrowRight size={13} /></button></div>
              {analysisOpen && <div className="analysis-result"><div className="result-heading"><div><span className="panel-kicker">QUICK ANALYSIS</span><h4><Activity size={17} /> 서열 기초 분석 결과</h4></div><button onClick={() => setAnalysisOpen(false)} aria-label="결과 닫기"><X size={16} /></button></div><div className="result-metrics"><div><span>서열 길이</span><strong>{length.toLocaleString()} <small>bp</small></strong></div><div><span>GC 비율</span><strong>{gc}<small>%</small></strong></div><div><span>유효성</span><strong className="valid-result"><Check size={15} /> {valid ? "정상" : "확인 필요"}</strong></div></div><div className="gc-bar"><div style={{ width: `${gc}%` }} /></div><p>GC 비율은 전체 염기 중 구아닌(G)과 사이토신(C)이 차지하는 비율입니다. 이 결과는 기본 서열 통계이며 유전자 기능이나 건강 상태를 예측하지 않습니다.</p></div>}
              <div className="editor-footnote"><Info size={14} /> 이 편집기는 교육용 예제 서열을 다룹니다. 실제 생물학적 실험이나 DNA 합성을 수행하지 않습니다.</div>
            </div>}
            {tab === "research" && <div className="content-panel"><div className="panel-top"><div><div className="panel-kicker">OPEN RESEARCH LIBRARY</div><h3><Layers3 size={19} /> 공개 연구 데이터</h3></div><span className="demo-chip"><span /> SAMPLE</span></div><div className="search-box"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="연구 주제 또는 키워드 검색" /></div><div className="research-list">{[{title:"DNA 염기서열의 기본 구조",type:"교육 자료",level:"입문",desc:"A, T, G, C 네 가지 염기의 역할과 상보적 결합을 알아봅니다."},{title:"GC 비율과 서열 특성 탐구",type:"기초 분석",level:"입문",desc:"서열의 GC 비율을 계산하고 기초 통계의 의미를 이해합니다."},{title:"공개 유전체 데이터 읽기",type:"데이터 가이드",level:"중급",desc:"공개 데이터셋의 출처와 버전, 사용 조건을 확인하는 방법입니다."}].filter((x) => (x.title + x.desc).toLowerCase().includes(search.toLowerCase())).map((x) => <article className="research-item" key={x.title}><div className="research-icon"><BookOpen size={18} /></div><div><div className="research-meta">{x.type} <span>·</span> {x.level}</div><h4>{x.title}</h4><p>{x.desc}</p></div><ArrowRight size={16} /></article>)}{search && !["DNA 염기서열의 기본 구조","GC 비율과 서열 특성 탐구","공개 유전체 데이터 읽기"].some((x) => x.toLowerCase().includes(search.toLowerCase())) && <p className="empty-state">검색 결과가 없습니다. 다른 키워드로 검색해보세요.</p>}</div><div className="coming-note"><Info size={15} /> 현재는 화면 예시 데이터입니다. 출처·라이선스가 확인된 공개 데이터 연동을 준비하고 있습니다.</div></div>}
            {tab === "community" && <div className="content-panel"><div className="panel-top"><div><div className="panel-kicker">COMMUNITY NOTES</div><h3><MessageSquare size={19} /> 열린 연구 커뮤니티</h3></div><span className="demo-chip"><span /> PREVIEW</span></div><div className="community-intro"><Users size={24} /><div><strong>질문하고, 기록하고, 함께 발견해요.</strong><p>탐구 과정과 결과를 공유하는 공간입니다.</p></div></div>{[{tag:"질문",title:"처음 DNA 서열을 볼 때 무엇부터 확인하면 좋을까요?",author:"Open DNA Lab",date:"예시 게시글"},{tag:"탐구 노트",title:"GC 비율을 직접 계산해 본 기록",author:"Open DNA Lab",date:"예시 게시글"}].map((p) => <article className="post-item" key={p.title}><span>{p.tag}</span><div><h4>{p.title}</h4><small>{p.author} · {p.date}</small></div><MessageSquare size={16} /></article>)}<button className="primary-button community-button" onClick={() => setNotice("게시글 작성은 계정 및 커뮤니티 기능 개발 후 제공할 예정이에요.")}>첫 연구 기록 남기기 <ArrowRight size={16} /></button><p className="coming-note"><Info size={15} /> 게시글·댓글·연구 버전 관리 기능은 다음 개발 단계에서 연결됩니다.</p></div>}
          </div>
        </div>
      </section>

      <section className="principles" id="about"><div className="eyebrow"><span className="eyebrow-line" /> OUR PRINCIPLES</div><h2>열린 연구일수록,<br /><span>신뢰의 기준은 분명하게.</span></h2><div className="principle-grid"><article><div className="principle-icon"><Globe2 /></div><h3>Open by design</h3><p>공개 출처와 사용 조건을 확인한 데이터로 누구나 배움과 탐구를 시작할 수 있도록 합니다.</p></article><article><div className="principle-icon"><ShieldCheck /></div><h3>Evidence matters</h3><p>AI 예측, 재현 가능한 분석, 실험 검증, 전문가 검토를 명확히 구분해 기록합니다.</p></article><article><div className="principle-icon"><Heart /></div><h3>Safe for everyone</h3><p>개인 유전정보 수집 없이 공개 데이터와 시뮬레이션 중심으로 안전한 학습 환경을 지향합니다.</p></article></div></section>
      <section className="join-banner"><div><div className="eyebrow"><span className="eyebrow-line" /> THE FUTURE IS OPEN</div><h2>작은 호기심이<br />새로운 지식이 되도록.</h2><p>누구나 질문하고, 탐구하고, 발견을 나누는 여정에 함께하세요.</p></div><div className="join-mark"><Dna size={68} strokeWidth={1} /><span>OPEN<br />DNA<br />LAB</span></div></section>
      <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Dna size={20} /></span><span>open<span className="brand-light">DNA</span>lab<span className="brand-period">.</span></span></a><span>© 2026 Open DNA Lab. Built for curiosity, guided by evidence.</span><a href="#about">운영 원칙</a></footer>
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="알림 닫기"><X size={14} /></button></div>}
    </main>
  );
}
