import { NextRequest, NextResponse } from "next/server";

const ALLOWED = new Set("ACDEFGHIKLMNPQRSTVWY".split(""));
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const sequence = String(body?.sequence ?? "").toUpperCase().replace(/\s/g, "");
    if (!sequence || sequence.length < 10) return NextResponse.json({ error: "단백질 서열은 10개 이상의 아미노산이어야 합니다." }, { status: 400 });
    if (sequence.length > 400) return NextResponse.json({ error: "현재 구조 예측은 400개 아미노산 이하만 지원합니다." }, { status: 413 });
    if (sequence.split("").some((aa) => !ALLOWED.has(aa))) return NextResponse.json({ error: "표준 아미노산 20종 문자만 허용됩니다." }, { status: 400 });
    const response = await fetch("https://api.esmatlas.com/foldSequence/v1/pdb/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: sequence,
      signal: AbortSignal.timeout(120000),
      cache: "no-store"
    });
    const pdb = await response.text();
    if (!response.ok || !pdb.startsWith("HEADER") && !pdb.startsWith("TITLE") && !pdb.startsWith("ATOM")) {
      return NextResponse.json({ error: "외부 구조 예측 서비스가 현재 결과를 반환하지 않았습니다. 잠시 후 다시 시도해 주세요." }, { status: 502 });
    }
    return new NextResponse(pdb, { headers: { "Content-Type": "chemical/x-pdb; charset=utf-8", "Cache-Control": "no-store", "X-Structure-Provider": "ESMFold" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "구조 예측 요청에 실패했습니다." }, { status: 500 });
  }
}
