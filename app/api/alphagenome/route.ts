import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const base = process.env.ALPHAGENOME_WORKER_URL;
  const token = process.env.OPEN_DNA_LAB_WORKER_TOKEN;
  if (!base || !token) {
    return NextResponse.json({
      status: "worker_required",
      atlas: "worker_required",
      alphagenome2: "worker_required",
      message: "Cloud Run worker URL and private service token must be configured."
    }, { status: 503 });
  }
  try {
    const response = await fetch(new URL("/health", base), {
      headers: { "x-worker-token": token }, cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ status: "unreachable", message: "Analysis worker did not respond." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const base = process.env.ALPHAGENOME_WORKER_URL;
  const token = process.env.OPEN_DNA_LAB_WORKER_TOKEN;
  if (!base || !token) {
    return NextResponse.json({
      code: "ANALYSIS_WORKER_NOT_CONFIGURED",
      error: "Google AlphaGenome worker is not connected yet. Cloud Run URL and private token are required."
    }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  if (!body || !["atlas", "alphagenome2"].includes(body.action)) {
    return NextResponse.json({ error: "Invalid analysis action." }, { status: 400 });
  }
  const { action, ...variant } = body;
  try {
    const response = await fetch(new URL(action === "atlas" ? "/atlas" : "/alphagenome2", base), {
      method: "POST",
      headers: { "content-type": "application/json", "x-worker-token": token },
      body: JSON.stringify(variant), cache: "no-store",
      signal: AbortSignal.timeout(120000)
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: "AlphaGenome worker request failed or timed out." }, { status: 502 });
  }
}
