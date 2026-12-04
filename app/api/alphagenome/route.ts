import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    service: "Open DNA Lab AlphaGenome connector",
    status: "worker_required",\n    atlas: "worker_required",
    alphagenome2: "worker_required",
    message: "The official AlphaGenome Python SDK exceeds the Vercel Function bundle limit. Deploy the analysis worker to Google Cloud Run or another Python container host before enabling live requests."
  }, { status: 503 });
}

export async function POST() {
  return NextResponse.json({
    code: "ANALYSIS_WORKER_NOT_DEPLOYED",
    error: "Google AlphaGenome API key is stored in Vercel, but the Python analysis worker has not been deployed. Live analysis is temporarily unavailable."
  }, { status: 503 });
}
