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
| Variables Vercel | ✅ Production + Preview (clé Mistral vérifiée côté preview) |
| Fournisseur IA | ✅ **Mistral pay-as-you-go** activé (mode gratuit API supprimé par Mistral, 402 code 2314) |
| Test E2E route `/api/chat` (preview) | ✅ **Mode repli validé** : streaming texte réel, refus hors sujet, résistance injection |
| Mode vectoriel (RAG) | ✅ **Validé** : ingestion 7 docs/1024 d, top-4 non transient cohérent |
| Rate limit | ✅ **Validé** en SQL (incrément + reset fenêtre + décision `<= 20`) ; Vercel écrase `x-forwarded-for` (anti-usurpation) |

## Prochaines étapes (ordre)

1. **4.5** : comparaison RAG vs corpus complet avec les 20 questions de `doc/chatbot-eval-questions.md` (manuelle ou guidée).
2. Décision de fusion : PR #14 prête à passer ready-for-review puis merge vers `master` (le chat apparaîtra alors en production).
3. Reste : 0.2 régénérer cv.md/PDF, 5.3 journalisation, 6.1–6.4 cartes/timeline/actions/tools (V2).

**4.5 en cours** : bras vectoriel terminé (rapport `doc/chatbot-eval-results-vector.md`, 24/24, ~0,5 s) ; bras « corpus complet » à lancer côté utilisateur : `SUPABASE_URL= pnpm dev` puis `pnpm eval:chat -- --base http://localhost:3000 --label corpus`.

## Décisions récentes

- Chronologie tranchée (0.4) : e-commerce janv. 2010 – mars 2018 ; Marché aux Affaires janv.–avr. 2017 (chevauchement assumé) ; Blackmoon Records 2000-2003 inclus comme activité parallèle au poste Levi's ; Levi's 1993-2010.
- Clé Supabase : **Secret key** (`sb_secret_...`) dans `SUPABASE_SERVICE_ROLE_KEY` ; `MISTRAL_API_KEY` avec portée « connecteurs privé ».
- Jamais de secret dans le chat : l'utilisateur ne colle pas ses clés ; l'agent vérifie la base via MCP et le preview via curl une fois déprotégé.
