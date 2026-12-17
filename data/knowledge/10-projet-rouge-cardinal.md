---
id: projet-rouge-cardinal
title: Projet Rouge Cardinal — application fullstack en production
type: projet
tags: nextjs, supabase, sécurité, rls, accessibilité, production
url: https://compagnie-rouge-cardinal.fr
repo_url: https://github.com/YanBerdin/rougecardinalcompany
technologies: Next.js 16, React 19, TypeScript, Supabase, PostgreSQL 17, Tailwind CSS, Zod, Vitest, Playwright, Sentry, T3 Env
status: en production
---

Rouge Cardinal est une application fullstack en production pour une compagnie
de théâtre professionnelle, conçue et livrée seul : site public accessible
WCAG 2.2 niveau AA, back-office de 14 sections éditoriales avec médiathèque,
sur une sécurité en profondeur à sept couches. Lien : https://compagnie-rouge-cardinal.fr
(étude de cas : /projets/rouge-cardinal ; code source : https://github.com/YanBerdin/rougecardinalcompany).

Contexte : la compagnie diffusait ses spectacles, son agenda et sa revue de
presse via des supports dispersés, sans pouvoir les mettre à jour elle-même.
Le besoin réel était un outil d'édition utilisable par une équipe non
technique, avec des niveaux d'autorisation différents, hébergé en managé
(Vercel + Supabase Cloud), conforme RGPD et accessible WCAG 2.2 AA.

Décisions d'architecture marquantes :

- L'autorisation vit dans PostgreSQL, pas seulement dans l'application : RLS
  combinée aux GRANT sur les 36 tables, doublée de guards TypeScript côté
  serveur — sept couches de défense, du edge réseau jusqu'aux triggers
  d'audit. Les vues d'administration sont en SECURITY INVOKER explicite car
  le défaut SECURITY DEFINER contournait les RLS.
- Un modèle de rôles hiérarchique plutôt qu'une matrice de permissions :
  user (0) < editor (1) < admin (2), évalués par les fonctions SQL
  has_min_role() et is_admin(), le rôle étant porté par app_metadata du JWT.
- Un schéma déclaratif versionné dans Git (dossier supabase/schemas/), 115
  migrations générées et appliquées par la CI — jamais de modification via
  l'interface.

Résultats mesurés :

- Validation JWT : ~300 ms → 2-5 ms (passage de getUser() aux JWT Signing
  Keys asymétriques ES256, vérification locale par getClaims()).
- Couverture RLS : 36 / 36 tables, vérifications rejouées par la CI.
- Schéma : 36 tables, 115 migrations, triggers d'audit immuables.
- Couche d'accès aux données : 41 modules DAL + 6 helpers, 26 schémas Zod,
  entrées et sorties validées, environnement typé (T3 Env).
- Tests : 159 / 159 tests unitaires Vitest, 81 / 81 tests d'intégration sur
  les politiques RLS et le journal d'audit, tests end-to-end Playwright
  multi-rôles (anonyme, user, editor, admin).
- Sécurité : en-têtes OWASP A05 (CSP, HSTS, X-Frame-Options,
  X-Content-Type-Options, Referrer-Policy, Permissions-Policy), cookies
  httpOnly / secure / sameSite, rétention RGPD automatisée par Edge Function
  hebdomadaire, rate limiting sur les formulaires, emails transactionnels via
  Resend et React Email.
- Observabilité : Sentry instrumenté sur les trois runtimes (client, serveur,
  edge), health checks, sauvegarde hebdomadaire de la base, migrations
  appliquées par la CI (GitHub Actions).
