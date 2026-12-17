# Tech Context — next-portfolio

## Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript strict** (repo, conventions dans `.github/instructions/`).
- **Vercel AI SDK 7** : `ai@^7.1.10`, `@ai-sdk/mistral@^4`, `@ai-sdk/react@^4`. APIs vérifiées contre la doc embarquée `node_modules/ai/docs/` (jamais de mémoire) : `instructions:` (pas `system:`), `mistral.embedding('mistral-embed')`, parties tool = `tool-<nom>`.
- **Supabase** : `@supabase/supabase-js` seul (pas d'auth SSR ici — le chatbot est anonyme ; pattern `getAll`/`setAll` de `@supabase/ssr` requis le jour où une auth est ajoutée).
- **Zod** pour la validation du body et des données externes.
- Embeddings : `mistral-embed`, 1024 dimensions, mode gratuit Mistral (génération : `mistral-small-latest`).

## Environnements

- **Local** : `.env.local` (hors Git, gabarit `.env.example`) : `MISTRAL_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CHAT_RATE_LIMIT_SALT` (optionnel).
- **Vercel** : les 4 variables en Production + Preview, sans préfixe `NEXT_PUBLIC_`.
- **Supabase dédié** : projet `portfolio-chatbot`, ref `etryiwrxtqxqoxfolfxp`, URL `https://etryiwrxtqxqoxfolfxp.supabase.co`, région eu-west-3, offre gratuite (pause après 1 semaine d'inactivité). Interdiction absolue d'utiliser la base Rouge Cardinal (`yvtrlvmbofklefxcxrzv`).

## Commandes

| Commande | Rôle |
|---|---|
| `pnpm build` | build Next.js (génère aussi `next-env.d.ts` pour `type-check`) |
| `pnpm lint` / `pnpm type-check` | eslint / tsc |
| `pnpm ingest:knowledge` | ingestion du corpus (`tsx --env-file=.env.local scripts/ingest-knowledge.ts`, upsert idempotent sur `id`) |
| `pnpm check:clarity` (+ `:api`, `:consent`) | scripts Playwright (exigent un bouton « Accepter » dans la bannière) |

## Workflow schéma Supabase (déclaratif)

1. Modifier `supabase/schemas/*.sql` (jamais `migrations/` à la main, hors hotfix documenté).
2. `supabase stop` puis `supabase db diff -f <nom>` **sur la machine de l'utilisateur** (pas de Docker dans le sandbox) ; historique dans `supabase/migrations/migrations.md`.
3. Les caves à diff (DML, ownership de vues, ALTER policy, grants, commentaires…) → migration versionnée.

## Conventions repo

- Commits conventionnels (`feat(chat):`, `fix(supabase):`…), Prettier (`semi: false`, `singleQuote`), ESLint strict.
- Ne pas committer : `.agents/`, `.claude/`, `agent/`, `skills-lock.json`, `supabase/.temp/`, artefacts de build.

## Limites connues

- Mode gratuit Mistral : quota limité, présenté pour prototypage — vérifier les conditions avant exposition publique ; provider isolé derrière l'AI SDK pour basculer sur un modèle payant sans refonte.
- Préférence utilisateur : Gemini gratuit écarté (conditions imposant l'offre payante pour l'EEE).
