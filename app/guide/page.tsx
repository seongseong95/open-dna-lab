"use client";

import "./guide.css";

import Link from "next/link";
import { ArrowLeft, BookOpen, Dna, Microscope, ShieldCheck } from "lucide-react";

const chapters = [
  { n: "01", title: "DNA란 무엇일까요?", body: "DNA(디옥시리보핵산)는 생물의 세포에 유전 정보를 저장하는 분자입니다. 긴 사다리가 꼬인 듯한 이중 나선 구조를 이루며, 세포가 기능하고 생명체가 발달하는 데 필요한 정보를 담습니다. DNA는 단백질 그 자체가 아니라, 세포가 RNA와 단백질을 만드는 데 참고하는 정보의 저장 매체에 가깝습니다." },
  { n: "02", title: "DNA는 무엇으로 이루어질까요?", body: "DNA는 뉴클레오타이드라는 작은 단위가 길게 연결된 분자입니다. 뉴클레오타이드 하나에는 인산, 디옥시리보스라는 당, 그리고 염기 하나가 들어 있습니다. DNA의 염기는 아데닌(A), 티민(T), 구아닌(G), 사이토신(C) 네 종류입니다." },
  { n: "03", title: "염기서열이란 무엇일까요?", body: "염기서열은 DNA 가닥을 따라 A·T·G·C가 배열된 순서입니다. 네 글자의 순서와 길이가 달라지면 저장된 정보도 달라질 수 있습니다. 서열은 보통 기준 가닥의 방향을 표시하기 위해 5′에서 3′ 방향으로 기록합니다. 예: 5′-ATGCC-3′. 같은 글자라도 어느 가닥을 어느 방향으로 읽는지에 따라 표기가 달라질 수 있습니다." },
  { n: "04", title: "A와 T, G와 C는 어떻게 짝을 이룰까요?", body: "DNA 이중 나선에서 A는 T와, G는 C와 짝을 이룹니다. 이를 상보적 염기쌍이라고 합니다. 한 가닥이 5′-ATGC-3′라면 반대 가닥은 반대 방향으로 3′-TACG-5′가 됩니다. 반대 가닥을 5′→3′ 방향으로 적으면 5′-GCAT-3′이며, 이것이 상보적 역방향(reverse complement)입니다." },
  { n: "05", title: "유전자·염색체·유전체는 무엇이 다를까요?", body: "유전자(gene)는 기능성 RNA 또는 단백질 생성에 관여하는 DNA의 특정 구간입니다. 염색체(chromosome)는 DNA가 단백질과 함께 정리·포장된 구조입니다. 유전체(genome)는 한 생물 또는 세포가 가진 전체 유전 정보의 집합을 말합니다. 따라서 유전자 하나가 전체 DNA를 뜻하지는 않습니다. 유전체에는 단백질을 직접 암호화하지 않는 조절 영역과 반복 서열 등도 포함됩니다." },
  { n: "06", title: "DNA와 RNA는 어떻게 다를까요?", body: "DNA는 보통 이중 가닥이며 당으로 디옥시리보스를 사용하고 염기 T를 포함합니다. RNA는 보통 한 가닥으로 존재하고 리보스를 사용하며, DNA의 T 자리에 우라실(U)을 사용합니다. 세포에서는 DNA 정보가 RNA로 전사되고, 일부 RNA 정보는 리보솜에서 단백질 합성에 활용됩니다. 이를 분자생물학의 중심 원리의 기본 흐름으로 설명합니다. 다만 모든 RNA가 단백질로 번역되는 것은 아닙니다." },
  { n: "07", title: "염기서열의 종류와 변이는?", body: "서열은 기능과 위치에 따라 단백질을 암호화하는 영역, 유전자 발현을 조절하는 영역, 인트론, 반복 서열 등으로 나눠 설명할 수 있습니다. 변이는 DNA 서열의 차이를 말하며, 한 염기가 다른 염기로 바뀌는 치환(SNV), 짧은 구간이 삽입되거나 삭제되는 삽입·결실(indel), 더 큰 구간의 복제·역위·전좌 등 구조 변이가 있습니다. 변이가 있다고 해서 반드시 질병이나 유해한 결과를 뜻하지는 않습니다." },
  { n: "08", title: "서열 파일과 기본 분석 결과 읽기", body: "FASTA는 DNA·RNA·단백질 서열을 저장하는 널리 쓰이는 텍스트 형식입니다. 첫 줄은 보통 > 기호로 시작하는 서열 이름·설명이고, 다음 줄부터 서열 문자가 이어집니다. bp(base pair)는 이중 가닥 DNA의 염기쌍 길이를 나타내는 단위로 흔히 쓰입니다. GC 비율은 분석한 서열에서 G와 C가 차지하는 비율입니다. GC 비율이나 길이만으로 유전자 기능, 개인의 건강, 형질을 판단할 수는 없습니다." },
];

export default function GuidePage() {
  return <main className="guide-page">
    <header className="guide-header"><Link href="/" className="guide-back"><ArrowLeft size={16}/> Open DNA Lab 홈</Link><span><BookOpen size={17}/> DNA 기초 학습 가이드</span></header>
    <section className="guide-hero"><div className="guide-eyebrow"><Dna size={16}/> BEGINNER'S FIELD GUIDE</div><h1>DNA, 처음부터<br/><em>차근차근 알아보기.</em></h1><p>DNA가 무엇인지부터 염기서열을 읽고 간단한 컴퓨터 탐구를 시작하는 방법까지, 처음 접하는 사람도 따라올 수 있도록 정리했어요.</p><div className="guide-pills"><span>입문자용</span><span>약 10분</span><span>컴퓨터 시뮬레이션 중심</span></div></section>
    <section className="guide-content"><aside className="guide-toc"><strong>이 가이드에서 배울 내용</strong>{chapters.map(c=><a key={c.n} href={`#chapter-${c.n}`}><small>{c.n}</small>{c.title}</a>)}</aside><div className="guide-chapters">{chapters.map(c=><article className="guide-chapter" id={`chapter-${c.n}`} key={c.n}><div className="guide-chapter-no">{c.n}</div><div><h2>{c.title}</h2><p>{c.body}</p>{c.n==="02"&&<div className="base-cards"><div><b>A</b><span>아데닌</span></div><div><b>T</b><span>티민</span></div><div><b>G</b><span>구아닌</span></div><div><b>C</b><span>사이토신</span></div></div>}{c.n==="04"&&<div className="pair-example"><span>A <i>↔</i> T</span><span>G <i>≡</i> C</span><small>상보적 염기쌍</small></div>}{c.n==="08"&&<pre className="fasta-example">{`>sample_dna_demo\nATGCGTACGTTAGCTAGCTAACGGTACCTGATCGATCG`}</pre>}</div></article>)}</div></section>
    <section className="guide-howto"><div className="guide-howto-icon"><Microscope size={24}/></div><div><h2>Open DNA Lab에서 처음 탐구하는 방법</h2><ol><li><b>예제 불러오기</b>를 눌러 교육용 DNA 서열을 가져옵니다.</li><li>A·T·G·C 네 글자로 된 서열을 살펴보고 원하는 위치를 바꿔봅니다.</li><li><b>기초 분석하기</b>를 눌러 서열 길이와 GC 비율을 확인합니다.</li><li>원본과 바꾼 서열의 차이를 기록하고, 결과가 말해주는 것과 말해주지 않는 것을 구분합니다.</li></ol><Link href="/#workspace" className="guide-cta">DNA 탐색실에서 직접 해보기 →</Link></div></section>
    <section className="guide-safety"><ShieldCheck size={22}/><div><b>안전하고 정확하게 배우기</b><p>이 가이드는 교육 목적의 일반적인 생물학 설명입니다. 웹사이트의 서열 편집기는 예제·공개 서열을 이용한 컴퓨터 시뮬레이션이며, 실제 실험이나 DNA 합성을 수행하지 않습니다. 서열만으로 개인의 건강 상태나 질병 위험을 진단할 수 없습니다. 개인의 유전정보를 업로드하지 마세요.</p></div></section>
    <footer className="guide-footer">Open DNA Lab · Learn openly, interpret carefully.</footer>
  </main>;
}
