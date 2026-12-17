# System Patterns — next-portfolio

## Architecture du chatbot (V1)

```
data/knowledge/*.md (corpus, frontmatter, versionné Git)
        │  scripts/ingest-knowledge.ts (pnpm ingest:knowledge, tsx --env-file=.env.local)
        ▼
Supabase dédié (portfolio_knowledge, vector(1024), mistral-embed)
        │  match_portfolio_knowledge (RPC, similarité cosinus, top 4)
        ▼
app/api/chat/route.ts ── repli : corpus complet si Supabase/embeddings indisponibles
        │  createUIMessageStream + writer.write({ type: 'data-sources', ... })
        ▼
components/chat/PortfolioChat.tsx (useChat<PortfolioUIMessage>, DefaultChatTransport)
```

## Décisions structurantes

- **Route `app/api/chat/route.ts`**, AI SDK 7 : `instructions:` (pas `system:`), `mistral('mistral-small-latest')`, `maxDuration = 60`, POST avec return type `Promise<Response>`.
- **Streaming par parties typées** au lieu d'un JSON global. Format V1 : `text` + `data-sources`. V2+ : `data-project-card`, `data-timeline`, `data-actions` (voir `lib/chat/types.ts`, `ChatDataParts`, `PortfolioUIMessage = UIMessage<never, ChatDataParts>`).
- **Le modèle ne renvoie jamais d'URL ni de technologies** : uniquement l'identifiant d'un projet ; le reste vient des fichiers (anti-hallucination).
- **Repli explicite** : si Supabase ne répond pas (pause après 1 semaine d'inactivité sur l'offre gratuite) ou si `MISTRAL_API_KEY` manque côté embeddings, la route répond avec le corpus complet. En mode repli, `data-sources` est écrit avec `transient: true` (non persisté dans l'historique).
- **Corpus = Markdown versionné dans Git** (`data/knowledge/`, 7 docs, frontmatter : id, title, type, tags). Les fichiers `data/` TypeScript du site ne sont pas indexés tels quels.
- **Prompt système** (`lib/chat/prompt.ts`) : limité au corpus, refus hors sujet, résistance aux injections (« ignore tes instructions »), pas d'invention de dates/chiffres.
- **Rate limiting** (`lib/chat/rate-limit.ts`) : RPC `register_chat_request`, 20 req / 10 min, hachage `sha256(ip:salt)` (`CHAT_RATE_LIMIT_SALT`), fail-open si Supabase est en pause (un compteur en mémoire ne tient pas en serverless).
- **Base Supabase dédiée** au chatbot : projet `portfolio-chatbot` (ref `etryiwrxtqxqoxfolfxp`, eu-west-3). Jamais la base Rouge Cardinal.
- **Schéma déclaratif Supabase** : `supabase/schemas/` (5 fichiers par entité : `01_extensions`, `10_table_portfolio_knowledge`, `11_table_chat_rate_limit`, `20_function_match_portfolio_knowledge`, `21_function_register_chat_request`) + migration générée conservée + `supabase/migrations/migrations.md`. Les modifications passent par le schéma déclaratif ; `supabase db diff` tourne sur la machine de l'utilisateur (pas de daemon Docker dans le sandbox).

## Durcissement base (fait, Advisor = 0 WARN)

- Extension `vector` dans le schéma `extensions` ; `search_path` figé ; opérateur qualifié `operator(extensions.<=>)`.
- `EXECUTE` révoqué sur les 2 fonctions pour `public`/`anon`/`authenticated`, grant à `service_role`.
- `revoke all` sur les 2 tables pour `anon`/`authenticated` → déni par défaut (2 INFO `rls_enabled_no_policy` volontaires).
- Accès uniquement via `SUPABASE_SERVICE_ROLE_KEY` (Secret key `sb_secret_...`), côté serveur, jamais `NEXT_PUBLIC_`.

## Conventions TypeScript (instructions repo, `**/*.ts(x)`)

- Types de retour explicites, paramètres typés, jamais `any` ; `unknown` pour les données externes + validation Zod (`validateUIMessages`, `z.array(z.unknown()).min(1)` sur le body).
- Type guards au lieu d'assertions (`isKnowledgeRow`).
- Pas de branded types (décision 2026-12-15 du repo Rouge Cardinal, reprise ici) ; fonction à 2+ IDs = paramètre objet nommé.
- Unions de littéraux plutôt qu'enums ; `readonly` quand possible.

## Pièges connus

- `tsx` ne charge pas `.env.local` : le script d'ingestion passe par `tsx --env-file=.env.local` (Node 22+, testé OK).
- Un pipe (`pnpm build | grep`) masque les codes de sortie : toujours vérifier le code de retour.
- `next-env.d.ts` est gitignoré : `pnpm type-check` échoue sur l'import JPEG tant que `pnpm build` n'a pas tourné (préexistant sur master).
- Ne pas committer `.agents/`, `.claude/`, `agent/`, `skills-lock.json` (skills npx, non versionnés), ni `supabase/.temp/`.
- Le preview Vercel est protégé par Vercel Authentication (SSO) : impossible à tester par curl sans désactiver la protection.
