## Platform state

Current stage and ticket order: `.scratch/plataforma/map.md`.

## Review standards

Apply `CODING_STANDARDS.md` when reviewing changes.

## Site content

Course CTAs: `website/src/data/dioCourses.js` (validate external links with `npm run verify:cursos`). SEO metadata and JSON-LD: `website/src/theme/DocItem/Metadata/index.js` and `website/src/seo/structuredData.js`.

## Agent skills

### Issue tracker

Issues are tracked as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Triage uses the default five canonical role labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: `GLOSSARY.md` at the repo root and ADRs in `docs/adr/`. See `docs/agents/domain.md`.
