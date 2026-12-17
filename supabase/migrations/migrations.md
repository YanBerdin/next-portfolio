# Migrations — chatbot portfolio

Historique des migrations appliquées manuellement (pattern « hotfix », section 5.5
des instructions de schéma déclaratif). Le schéma déclaratif dans
`supabase/schemas/` reste la source de vérité.

## 20261217141340_chatbot_v1_schema.sql

Provisioning initial du projet Supabase dédié `portfolio-chatbot` (ref
`etryiwrxtqxqoxfolfxp`) : extension pgvector, tables `portfolio_knowledge` et
`chat_rate_limit`, fonctions `match_portfolio_knowledge` et
`register_chat_request`, RLS activée sur les deux tables.

- ✅ **Intégré au schéma déclaratif** :
  - `supabase/schemas/01_extensions.sql`
  - `supabase/schemas/10_table_portfolio_knowledge.sql`
  - `supabase/schemas/11_table_chat_rate_limit.sql`
  - `supabase/schemas/20_function_match_portfolio_knowledge.sql`
  - `supabase/schemas/21_function_register_chat_request.sql`
- 📝 **Migration conservée** : appliquée directement au projet distant via
  l'API Management Supabase (le daemon Docker requis par
  `supabase db diff` n'étant pas disponible dans l'environnement d'exécution).
  L'historique Supabase Cloud référence cette version (`20261217141340`,
  nom `chatbot_v1_schema`).

## 20261217174515_chatbot_function_hardening.sql

Durcissement appliqué après exécution du skill Supabase et de l'advisor de
sécurité du projet (`portfolio-chatbot`) :

- Extension `vector` déplacée du schéma `public` vers le schéma `extensions`
  (lint `extension_in_public`).
- Fonction `match_portfolio_knowledge` : `search_path` figé (lint
  `function_search_path_mutable`), opérateur `<=>` qualifié
  `operator(extensions.<=>)` pour rester résoluble avec `search_path = ''`.
- `EXECUTE` révoqué sur les deux fonctions pour `public`, `anon` et
  `authenticated`, accordé explicitement à `service_role` (lints
  `anon_security_definer_function_executable` /
  `authenticated_security_definer_function_executable`).
- `revoke all` sur les deux tables pour `anon` et `authenticated` (défense en
  profondeur ; l'accès reste possible uniquement via `service_role`).

Vérification post-application : `anon` reçoit `permission denied` sur les
fonctions, `service_role` fonctionne, advisor de sécurité réduit aux deux
`rls_enabled_no_policy` (INFO) attendus — RLS sans politique = déni total
pour `anon`/`authenticated`, modèle d'accès volontaire du chatbot.

- ✅ **Intégré au schéma déclaratif** :
  - `supabase/schemas/01_extensions.sql`
  - `supabase/schemas/10_table_portfolio_knowledge.sql`
  - `supabase/schemas/11_table_chat_rate_limit.sql`
  - `supabase/schemas/20_function_match_portfolio_knowledge.sql`
  - `supabase/schemas/21_function_register_chat_request.sql`
- 📝 **Migration conservée** : appliquée directement au projet distant via
  l'API Management Supabase (même contrainte de daemon Docker que ci-dessus).

## Workflow pour les prochaines modifications (obligatoire)

1. Modifier les fichiers dans `supabase/schemas/` (état final souhaité,
   un fichier par entité, ordre lexicographique).
2. Arrêter l'environnement local : `pnpm dlx supabase stop`.
3. Générer la migration par diff : `pnpm dlx supabase db diff -f <nom>`.
4. Relire la migration générée, puis l'appliquer : `pnpm dlx supabase db push`.
5. Ne jamais supprimer une migration déjà appliquée à la base distante.

Entités non suivies par le diff (caveats) — à passer en migration manuelle :
DML, ownership et `security invoker` des vues, vues matérialisées,
`alter policy`, privilèges de colonnes, privilèges de schéma, commentaires,
partitions, `alter publication`, `create domain`, `grant`.
