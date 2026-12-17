# Project Brief — next-portfolio

## Identité

Portfolio personnel de **Yan Berdin**, développeur full-stack. Site public vitrine : parcours, compétences, projets, contact.

## Mission en cours

**Chatbot portfolio (TASK-CHATBOT-001)** : assistant IA conversationnel qui présente le parcours, les compétences, les projets et l'expérience professionnelle.

- V1 = RAG (Retrieval Augmented Generation) avec Next.js, TypeScript et Supabase.
- Architecture conçue pour évoluer vers une expérience interactive avancée (cartes de projets, timelines de carrière, composants UI dynamiques, outils IA) **sans refonte**.
- Le projet doit démontrer des compétences réelles : full-stack, architecture logicielle, IA générative, UX.

## Principes directeurs

- **Evolutionary architecture** : les évolutions (V2+) n'imposent pas de refonte — connaissances découplées de l'interface, sources structurées, métadonnées, parties de flux typées.
- Le corpus est petit : le RAG est conservé comme démonstration et comparé à la version « corpus complet dans le prompt » (protocole dans `doc/chatbot-eval-questions.md`).
- Fournisseur IA isolé derrière l'AI SDK pour pouvoir changer de modèle sans refonte.

## Hors périmètre

- La base de production **Rouge Cardinal** (`yvtrlvmbofklefxcxrzv`) n'est **jamais** utilisée par le chatbot (projet Supabase dédié).
- Les outils IA / function calling sont hors V1 (voir tâche, 6.4).
