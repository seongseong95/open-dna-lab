import json, os, traceback
from http.server import BaseHTTPRequestHandler

def _response(handler, status, payload):
    body = json.dumps(payload, ensure_ascii=False, default=str).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            size = int(self.headers.get("content-length", "0"))
            if size > 12000:
                return _response(self, 413, {"error": "요청 크기가 너무 큽니다."})
            data = json.loads(self.rfile.read(size) or b"{}")
            key = os.environ.get("ALPHAGENOME_API_KEY")
            if not key:
                return _response(self, 503, {"code":"API_KEY_REQUIRED","error":"Google DeepMind AlphaGenome API 키가 아직 연결되지 않았습니다. 프로젝트 환경변수 ALPHAGENOME_API_KEY 설정이 필요합니다."})
            from alphagenome.data import genome
            action = data.get("action")
            chrom = str(data.get("chromosome", "")).lower()
            if not chrom.startswith("chr"): chrom = "chr" + chrom
            pos = int(data.get("position", 0))
            ref, alt = str(data.get("ref","")).upper(), str(data.get("alt","")).upper()
            if chrom not in {f"chr{i}" for i in range(1,23)} | {"chrX","chrY","chrM"} or pos < 1 or len(ref) != 1 or len(alt) != 1 or ref not in "ACGT" or alt not in "ACGT" or ref == alt:
                return _response(self, 400, {"error":"염색체, 1-based 좌표, REF/ALT 단일 염기를 확인해 주세요."})
            variant = genome.Variant(chromosome=chrom, position=pos, reference_bases=ref, alternate_bases=alt)
            if action == "atlas":
                from alphagenome.atlas import atlas
                client = atlas.create(key, timeout=45)
                scores = client.query_variant(variant, requested_scorers=["AVI_SCORE","AVI_SCORE_FEATURE_IMPORTANCE"])
                result = {"provider":"Google DeepMind AlphaGenome Atlas","variant":f"{chrom}:{pos}:{ref}>{alt}","scores":{},"features":[]}
                if "AVI_SCORE" in scores:
                    ad = scores["AVI_SCORE"]
                    if ad.X is not None and ad.X.size: result["scores"]["avi_raw"] = float(ad.X.ravel()[0])
                    if "quantiles" in ad.layers and ad.layers["quantiles"].size: result["scores"]["avi_quantile"] = float(ad.layers["quantiles"].ravel()[0])
                if "AVI_SCORE_FEATURE_IMPORTANCE" in scores:
                    ad = scores["AVI_SCORE_FEATURE_IMPORTANCE"]
                    names = list(ad.var["name"]) if "name" in ad.var else [f"feature_{i+1}" for i in range(ad.X.shape[1])]
                    vals = ad.X.ravel().tolist()
                    result["features"] = sorted([{"name":str(n),"value":float(v)} for n,v in zip(names,vals)], key=lambda x:abs(x["value"]), reverse=True)
                if not result["scores"] and not result["features"]:
                    return _response(self, 404, {"error":"Atlas에서 해당 변이 결과를 찾지 못했습니다. GRCh38 좌표와 REF 염기를 확인해 주세요."})
                return _response(self, 200, result)
            if action == "alphagenome2":
                from alphagenome.models.v2 import dna_client
                from alphagenome.models import variant_scorers
                client = dna_client.create(key)
                interval = variant.reference_interval.resize(dna_client.SEQUENCE_LENGTH_1MB)
                condition = data.get("condition") or "UBERON:0000178_CL:0001054"
                selected = ["RNA_SEQ","SPLICE_SITES","SPLICE_SITE_USAGE","ATAC","CHIP_HISTONE","CONTACT_MAPS"]
                recommended = variant_scorers.get_recommended_scorers()
                scorers = [recommended[name] for name in selected if name in recommended]
                scores = client.score_variant(interval=interval, variant=variant, variant_scorers=scorers, condition=condition)
                tidy = variant_scorers.tidy_scores(scores, match_gene_strand=True)
                records = tidy.to_dict(orient="records") if hasattr(tidy,"to_dict") else []
                cleaned = []
                for row in records[:80]:
                    cleaned.append({str(k): (float(v) if hasattr(v,"item") and isinstance(v.item(),(int,float)) else str(v) if v is not None else None) for k,v in row.items()})
                return _response(self, 200, {"provider":"Google DeepMind AlphaGenome 2","variant":f"{chrom}:{pos}:{ref}>{alt}","condition":condition,"scores":cleaned,"scorers":selected})
            return _response(self, 400, {"error":"지원하지 않는 분석 요청입니다."})
        except Exception as exc:
            message = str(exc)
            if "UNAUTHENTICATED" in message or "API key" in message or "PERMISSION_DENIED" in message:
                return _response(self, 401, {"error":"AlphaGenome API 인증에 실패했습니다. API 키와 이용 권한을 확인해 주세요."})
            return _response(self, 502, {"error":"AlphaGenome 분석 요청이 실패했습니다. 좌표, API 상태, 요청 한도를 확인해 주세요.","detail":message[:500]})
    def do_GET(self):
        _response(self, 200, {"service":"Open DNA Lab AlphaGenome connector","atlas":"ready" if os.environ.get("ALPHAGENOME_API_KEY") else "api_key_required","alphagenome2":"ready" if os.environ.get("ALPHAGENOME_API_KEY") else "api_key_required"})
