# Product Context — next-portfolio

## Pourquoi ce projet existe

Un widget tiers (chat externe) apporte peu à un portfolio de développeur : pas de maîtrise du contenu, pas de démonstration technique, expérience générique. Une solution personnalisée démontre à la fois le produit (présentation vivante du profil) et le savoir-faire (Next.js, TypeScript, IA générative, RAG, sécurité, coûts, UX).

## Problèmes résolus

1. Un visiteur (recruteur, client) pose ses questions en langage naturel au lieu de lire des pages statiques.
2. Les informations restent contrôlées : le modèle ne répond que sur le corpus versionné dans Git, refuse le hors sujet, n'invente pas de dates ou de chiffres.
3. Les réponses citent leurs sources (partie `data-sources` du flux).

## Expérience utilisateur visée

- Widget de chat flottant, accessible et responsive, intégré dans `app/layout.tsx` avec le bandeau de consentement Clarity (`components/chat/PortfolioChat.tsx`).
- Questions suggérées au premier écran.
- Sources affichées sous chaque réponse (chips cliquables).
- Conversations masquées dans Clarity (`data-clarity-mask="true"`).
- Réponses en streaming (affichage progressif).

## Évolutions prévues (V2+, hors V1)

- Cartes de projets riches (`data-project-card`) : l'identifiant du projet est renvoyé par le modèle, l'URL et les technologies viennent des fichiers — jamais du modèle.
- Timeline de carrière (`data-timeline`).
- Actions contextuelles (`data-actions`) : GitHub, CV, contact.
- AI Tools / function calling.
- Ces évolutions s'ajoutent comme parties typées du flux, sans changer l'architecture V1.
