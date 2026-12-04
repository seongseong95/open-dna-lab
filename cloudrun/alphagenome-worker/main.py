import os
from typing import Any
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from alphagenome.data import genome
from alphagenome.atlas import atlas as atlas_module
from alphagenome.models.v2 import dna_client, variant_scorers

app = FastAPI(title="Open DNA Lab AlphaGenome Worker", version="1.0.0")
API_KEY = os.environ.get("ALPHA_GENOME_API_KEY") or os.environ.get("ALPHAGENOME_API_KEY")
INTERNAL_TOKEN = os.environ.get("OPEN_DNA_LAB_WORKER_TOKEN")

class VariantRequest(BaseModel):
    chromosome: str = Field(pattern=r"^(chr)?([1-9]|1[0-9]|2[0-2]|X|Y|M)$")
    position: int = Field(gt=0)
    ref: str = Field(pattern=r"^[ACGT]$")
    alt: str = Field(pattern=r"^[ACGT]$")
    condition: str = "UBERON:0000178_CL:0001054"

def auth(token: str | None):
    if not INTERNAL_TOKEN or token != INTERNAL_TOKEN:
        raise HTTPException(status_code=401, detail="Worker authentication failed.")
    if not API_KEY:
        raise HTTPException(status_code=503, detail="AlphaGenome API key is not configured in the worker.")

def make_variant(req: VariantRequest):
    chrom = req.chromosome if req.chromosome.startswith("chr") else "chr" + req.chromosome
    if req.ref == req.alt:
        raise HTTPException(status_code=400, detail="REF and ALT must be different.")
    return genome.Variant(chromosome=chrom, position=req.position,
                          reference_bases=req.ref, alternate_bases=req.alt)

def safe_value(v: Any):
    try:
        if hasattr(v, "item"):
            v = v.item()
        if isinstance(v, (str, int, float, bool)) or v is None:
            return v
        return str(v)
    except Exception:
        return str(v)

@app.get("/health")
def health():
    return {"status": "ready" if API_KEY and INTERNAL_TOKEN else "configuration_required",
            "service": "open-dna-lab-alphagenome-worker",
            "atlas": bool(API_KEY), "alphagenome2": bool(API_KEY)}

@app.post("/atlas")
def run_atlas(req: VariantRequest, x_worker_token: str | None = Header(default=None)):
    auth(x_worker_token)
    variant = make_variant(req)
    client = atlas_module.create(API_KEY, timeout=45)
    data = client.query_variant(
        variant,
        requested_scorers=["AVI_SCORE", "AVI_SCORE_FEATURE_IMPORTANCE"],
    )
    result = {"provider": "Google DeepMind AlphaGenome Atlas",
              "variant": str(variant), "scores": {}, "features": []}
    for scorer_name, adata in data.items():
        matrix = getattr(adata, "X", None)
        if matrix is not None and getattr(matrix, "size", 0):
            vals = matrix.toarray().ravel().tolist() if hasattr(matrix, "toarray") else matrix.ravel().tolist()
            if scorer_name == "AVI_SCORE":
                result["scores"]["avi_raw"] = safe_value(vals[0])
                quantiles = getattr(adata, "layers", {}).get("quantiles")
                if quantiles is not None and getattr(quantiles, "size", 0):
                    q = quantiles.toarray().ravel() if hasattr(quantiles, "toarray") else quantiles.ravel()
                    result["scores"]["avi_quantile"] = safe_value(q[0])
            else:
                names = list(adata.var["name"]) if "name" in adata.var else [f"feature_{i+1}" for i in range(len(vals))]
                result["features"] = sorted(
                    [{"name": str(n), "value": safe_value(v)} for n, v in zip(names, vals)],
                    key=lambda x: abs(float(x["value"] or 0)), reverse=True
                )[:50]
    if not result["scores"] and not result["features"]:
        raise HTTPException(status_code=404, detail="No precomputed Atlas record was returned for this variant.")
    return result

@app.post("/alphagenome2")
def run_alphagenome2(req: VariantRequest, x_worker_token: str | None = Header(default=None)):
    auth(x_worker_token)
    variant = make_variant(req)
    model = dna_client.create(API_KEY)
    interval = variant.reference_interval.resize(dna_client.SEQUENCE_LENGTH_1MB)
    names = ["RNA_SEQ", "SPLICE_SITES", "SPLICE_SITE_USAGE", "ATAC", "CHIP_HISTONE", "CONTACT_MAPS"]
    scorers = [variant_scorers.RECOMMENDED_VARIANT_SCORERS[n]
               for n in names if n in variant_scorers.RECOMMENDED_VARIANT_SCORERS]
    scores = model.score_variant(interval=interval, variant=variant,
                                 variant_scorers=scorers, condition=req.condition)
    tidy = variant_scorers.tidy_scores(scores, match_gene_strand=True)
    records = tidy.head(100).to_dict(orient="records") if hasattr(tidy, "head") else []
    clean = []
    for row in records:
        clean.append({str(k): safe_value(v) for k, v in row.items()})
    return {"provider": "Google DeepMind AlphaGenome 2", "variant": str(variant),
            "condition": req.condition, "scores": clean, "scorers": names}
