# Active Context — next-portfolio

**Dernière mise à jour : 2026-12-17**

## Focus actuel

**TASK-CHATBOT-001** — Chatbot RAG portfolio. V1 développée et poussée sur la PR **#14** (`vibe/chatbot-rag-d8d662`, dernier commit `f4f5a76`), CI Vercel verte.

## État des vérifications (à la date du jour)

| Vérification | État |
|---|---|
| Schéma Supabase distant appliqué + durci | ✅ (Advisor 0 WARN) |
| Table `portfolio_knowledge` | ⏳ **Vide** — ingestion non exécutée |
| Script d'ingestion `.env.local` | ✅ corrigé le 2026-12-17 (`tsx --env-file=.env.local`) |
| Variables Vercel | ✅ 3 posées ; `CHAT_RATE_LIMIT_SALT` fourni le 2026-12-17, pose à confirmer |
| Test E2E route `/api/chat` | ⏳ bloqué : preview protégé par Vercel SSO |

## Prochaines étapes (ordre)

1. **Utilisateur** : `pnpm pull && pnpm ingest:knowledge` sur sa machine → attendu « OK : 7 documents indexés ».
2. **Agent** : vérifier à distance (MCP `execute_sql`, projet `etryiwrxtqxqoxfolfxp`) : `select count(*), vector_dims(embedding) from public.portfolio_knowledge;` (attendu 7 lignes / 1024 dims) + test RPC `match_portfolio_knowledge`.
3. **Décision utilisateur en attente** : désactiver Vercel Authentication sur les previews (pour test E2E par l'agent via curl : mode vectoriel 4 sources / mode repli 7 sources transient / hors sujet / rate limit) **ou** garder la protection et tester manuellement avec `doc/chatbot-eval-questions.md`.
4. Comparaison RAG vs corpus complet (4.5) avec les 20 questions.
5. Reste hors V1 : 0.2 régénérer cv.md/PDF, 5.3 journalisation, 6.1–6.4 cartes/timeline/actions/tools.

## Décisions récentes

- Chronologie tranchée (0.4) : e-commerce janv. 2010 – mars 2018 ; Marché aux Affaires janv.–avr. 2017 (chevauchement assumé) ; Blackmoon Records 2000-2003 inclus comme activité parallèle au poste Levi's ; Levi's 1993-2010.
- Clé Supabase : **Secret key** (`sb_secret_...`) dans `SUPABASE_SERVICE_ROLE_KEY` ; `MISTRAL_API_KEY` avec portée « connecteurs privé ».
- Jamais de secret dans le chat : l'utilisateur ne colle pas ses clés ; l'agent vérifie la base via MCP et le preview via curl une fois déprotégé.
