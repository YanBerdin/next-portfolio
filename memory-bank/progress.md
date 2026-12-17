# Progress — next-portfolio

**Dernière mise à jour : 2026-12-17**

## Ce qui fonctionne

- **Prérequis contenus (0.x)** : Eid Lab supprimé ; parcours Levi's 1993-2010 (`About.tsx`, `data/index.ts`) ; DAL « 41 modules + 6 helpers » (`rougeCardinalCaseStudy.ts`, `projectRefactoData.ts`) ; consentement Clarity réel (`app/ClientClarity.tsx` sans auto-grant, `components/ConsentBanner.tsx` réécrit avec `useSyncExternalStore`) ; attributs `name` sur le formulaire Contact.
- **Chat V1 (3.x)** : route `app/api/chat/route.ts` en streaming (AI SDK 7, parties `text` + `data-sources`, Zod, rate limit RPC, `maxDuration = 60`) ; widget `components/chat/PortfolioChat.tsx` (suggestions, chips sources, `data-clarity-mask`) intégré au layout.
- **Corpus (2.x)** : 7 documents Markdown dans `data/knowledge/` (profil, parcours, compétences, 4 projets) + 20 questions d'évaluation dans `doc/chatbot-eval-questions.md` (avec protocole 4.5 RAG vs corpus complet).
- **RAG (4.1–4.3, 4.4 côté route)** : schéma déclaratif `supabase/schemas/` appliqué et durci sur le projet distant dédié (pgvector 1024 d, RPC `match_portfolio_knowledge` top 4, RPC `register_chat_request` 20/10 min, repli corpus complet, sources affichées). Advisor sécurité : 0 WARN.
- **Script d'ingestion** : `pnpm ingest:knowledge` charge `.env.local` (commit `f4f5a76`).

## Ce qui reste à construire

- **Exécution** : ingestion des 7 documents (commande utilisateur), vérification base, test E2E de la route (preview SSO à lever ou test manuel).
- **4.5** : comparaison RAG vs corpus complet (20 questions).
- **0.2** : régénérer `doc-perso/cv.md` et le PDF (parcours 1993-2010).
- **5.3** : journalisation avec information et durée de conservation (après 0.5).
- **6.1–6.4** (hors V1) : cartes de projets, timeline, actions contextuelles, AI tools.

## Statut global

| Tâche | Statut |
|---|---|
| TASK-CHATBOT-001 | In Progress — code V1 complet en PR #14 ; vérifications E2E en attente d'actions utilisateur |

## Problèmes connus

- Table `portfolio_knowledge` vide jusqu'à l'ingestion → la route répond en mode repli « corpus complet » d'ici là (comportement voulu).
- Preview Vercel derrière SSO : tests automatiques impossibles sans désactiver la protection.
- `pnpm type-check` échoue sur l'import JPEG tant que `pnpm build` n'a pas tourné (préexistant sur master, `next-env.d.ts` gitignoré).
- Dependabot signale 4 vulnérabilités (2 high, 2 moderate) sur la branche par défaut — hors périmètre immédiat, à traiter séparément.
