---
id: projet-portfolio
title: Projet Portfolio et assistant conversationnel (ce site)
type: projet
tags: nextjs, rag, mistral, supabase, chatbot
url: https://www.yanberdin.com
repo_url: https://github.com/YanBerdin/next-portfolio
technologies: Next.js 16, React 19, TypeScript, Tailwind CSS, Supabase, pgvector, Mistral AI, Vercel
status: en ligne
---

Ce site est le portfolio de Yan Berdin, développé avec Next.js 16, React 19,
TypeScript et Tailwind CSS, déployé sur Vercel.

Il intègre un assistant conversationnel développé sur mesure (chatbot V1) :
système RAG (Retrieval Augmented Generation) avec un corpus de connaissances
versionné dans Git, embeddings Mistral (mistral-embed, 1024 dimensions)
stockés dans Supabase avec l'extension pgvector, recherche par similarité
cosinus, et repli automatique sur le corpus complet si la base ne répond pas.
Les réponses sont diffusées en flux (streaming) avec des parties typées :
texte et sources utilisées (data-sources).

L'assistant est volontairement restreint au corpus du site : il refuse les
questions hors sujet et ne divulgue pas d'informations absentes du corpus.
