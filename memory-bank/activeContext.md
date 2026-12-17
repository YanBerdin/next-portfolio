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

1. **0.2** : régénérer `doc-perso/cv.md` et le PDF (parcours 1993-2010).
2. **5.3** : journalisation avec information et durée de conservation.
3. **V2** : 6.1–6.4 cartes/timeline/actions/tools. Amélioration optionnelle RAG : « Qui es-tu ? » ne ramène pas `profil` dans le top-4.

**PR #14 fusionnée (2026-12-18, commit `ac6afd5`) et vérifiée en production** : widget SSR présent sur `https://www.yanberdin.com`, `/api/chat` en streaming en mode vectoriel (4 sources non-transient). La V1 du chatbot est terminée et en ligne. Entretien : si Supabase `portfolio-chatbot` se met en pause (> 7 jours sans trafic), la route bascule automatiquement en mode corpus complet — relancer l'ingestion après réactivation seulement si le corpus change (l'upsert est idempotent).

**4.5 clôturée (2026-12-18)** : vectoriel 24/24 (~2 s médiane) vs corpus complet 24/24 (~1,2 s médiane), factualité équivalente. **Décision : vectoriel conservé par défaut** (démonstration RAG, sources adaptées à la question, repli auto testé). Rapports : `doc/chatbot-eval-results-vector.md` + `doc/chatbot-eval-results-corpus.md` (généré chez l'utilisateur).

## Décisions récentes

- Chronologie tranchée (0.4) : e-commerce janv. 2010 – mars 2018 ; Marché aux Affaires janv.–avr. 2017 (chevauchement assumé) ; Blackmoon Records 2000-2003 inclus comme activité parallèle au poste Levi's ; Levi's 1993-2010.
- Clé Supabase : **Secret key** (`sb_secret_...`) dans `SUPABASE_SERVICE_ROLE_KEY` ; `MISTRAL_API_KEY` avec portée « connecteurs privé ».
- Jamais de secret dans le chat : l'utilisateur ne colle pas ses clés ; l'agent vérifie la base via MCP et le preview via curl une fois déprotégé.
