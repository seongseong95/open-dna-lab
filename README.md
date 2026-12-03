# Open DNA Lab

An open platform for citizen DNA research, simulation, and shared scientific discovery.

## MVP status

This repository contains the first web interface prototype. It currently includes:
- DNA sequence editor for A/T/G/C text
- Basic sequence length and GC percentage calculation
- Simple base substitution and reverse-complement demonstration
- Sample research library and community preview
- Responsive Korean-first landing page

The current analysis is local, deterministic sequence arithmetic only. It is **not** an AI model, clinical interpretation, gene-function prediction, or experimental result.

## Product principles

- Start with public reference data and clearly labelled educational examples.
- Do not collect personal DNA data in the MVP.
- Distinguish exploratory output, reproducible analysis, externally validated results, and expert-reviewed research.
- Preserve source, version, license, method, and model provenance for every future shared dataset or research record.
- Keep the first release strictly in-silico. No wet-lab workflows, DNA synthesis, or biological modification instructions.
- Add age-appropriate safeguards and guardian-consent flows before enabling accounts for children.
- Confirm commercial rights for every data source and analysis provider before using it in an ad-supported product.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Planned next steps

1. Supabase authentication and PostgreSQL schema
2. Versioned research records and dataset provenance
3. Curated public datasets with license metadata
4. Backend analysis service with a commercially permitted provider
5. Moderation, child-safety, privacy, and consent controls
6. Payment integration for one-time lifetime ad removal (₩4,900) and optional coffee support (₩2,000)

No payment, advertising, authentication, or external AI provider is connected in this prototype.
