# Check sécurité — cahier des charges (v1)

Projet de Sébastien Lecocq (Seb Digital · sebdigital.io, membre de Gensai · gensai.ai).
Construit « en public » : chaque étape sert aussi de matière aux posts LinkedIn du mercredi.

## 1. Le but (business, pas technique)

Un **check sécurité gratuit** qu'un dirigeant de PME (ou une agence web) lance sur son site en 1 minute,
avec un **rapport en français clair** et des corrections concrètes.
C'est une **porte d'entrée** vers les offres payantes, pas un SaaS à part entière :
- PME → « Pour aller plus loin : Bilan IA & sécurité » (1 jour, prix fixe, devis sur demande).
- Agences web → « Faites tourner le check sur les sites de vos clients (avec leur accord), je m'occupe des corrections. »

Indicateur de réussite v1 : des demandes de Bilan ou d'agences qui viennent du rapport. Pas le nombre d'utilisateurs.

## 2. Cadre légal et éthique (non négociable)

- **Niveau 1, « passif », ouvert à tous** : uniquement ce qu'un navigateur normal voit en chargeant la page d'accueil
  (en-têtes HTTP de sécurité, HTTPS, certificat TLS, redirections, cookies posés, robots.txt et security.txt publics,
  technologies visibles). Une requête GET par URL, pas de fuzzing, pas de chemins devinés.
- **Niveau 2, « approfondi » (chemins sensibles exposés : /.git/, /.env, sauvegardes, /wp-admin listing, etc.)** :
  **uniquement après preuve de propriété** du domaine — fichier `/.well-known/sebdigital-check-<token>.txt`
  ou enregistrement DNS TXT. Sans preuve : niveau 1 seulement.
- Respect de robots.txt pour tout ce qui n'est pas la page d'accueil. User-Agent identifiable :
  `SebDigitalCheck/1.0 (+https://sebdigital.io/check)`. Limite de débit stricte.
- Aucun test intrusif, aucune exploitation, aucune tentative d'authentification.
- Rapports privés par défaut (lien non devinable). Pas de classement public de sites tiers, jamais de site nommé sans accord.
- RGPD : on stocke l'URL, les résultats et l'email (si l'utilisateur le donne). Durée de conservation : 90 jours. Mention claire.
- Référence : article 323-1 du Code pénal (accès frauduleux). En cas de doute → niveau 1 uniquement.

## 3. Périmètre v1 (1 semaine)

Contrôles niveau 1 :
1. HTTPS forcé (redirection http → https), validité et date d'expiration du certificat, versions TLS.
2. En-têtes : Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options, X-Frame-Options / frame-ancestors,
   Referrer-Policy, Permissions-Policy.
3. Cookies : Secure, HttpOnly, SameSite.
4. Fuite d'informations : en-têtes Server / X-Powered-By avec version, générateur CMS et version visibles.
5. Présence de security.txt.
6. Formulaires en HTTP, contenu mixte sur la page d'accueil.

Contrôles niveau 2 (après vérification) : liste courte et fixe de chemins sensibles connus (HEAD/GET, aucun contenu téléchargé au-delà du statut et de la taille).

Rapport :
- Une note globale simple (A à F) + 3 « corrections prioritaires ».
- Pour chaque point : ce que c'est en une phrase pour un dirigeant, le risque concret, la correction (avec extrait de config Apache / Nginx / WordPress / Cloudflare quand c'est pertinent).
- Les explications sont générées par un LLM **à partir des résultats bruts uniquement** (jamais d'invention de failles), avec un modèle souverain (Mistral) ; fallback sur des textes fixes si le LLM ne répond pas.
- Export PDF + lien de partage privé.
- Fin du rapport : appel à l'action vers le Bilan IA & sécurité / contact agences.

Hors v1 : comptes utilisateurs, scans planifiés, API publique, scans de masse, monitoring.

## 4. Choix techniques par défaut (modifiables par Seb)

- Next.js (App Router, TypeScript) pour le front et les routes API ; scanner côté serveur en Node (fetch + tls).
- Stockage : Postgres (Supabase ou Scaleway) — tables `scans`, `findings`, `verifications`.
- LLM : Mistral API (hébergement UE). Prompt strict : reformuler, ne rien ajouter.
- PDF : rendu HTML → PDF côté serveur.
- Hébergement : Scaleway (Paris) de préférence, cohérent avec le discours souveraineté.
- Tests : unitaires sur chaque contrôle avec des réponses HTTP simulées. **Ne jamais tester sur un site tiers réel** ;
  sites de test autorisés : sebdigital.io, gensai.ai, et des serveurs locaux.

## 5. Étapes (une par session de code environ)

1. Squelette du projet, page d'accueil avec champ URL, validation d'URL (refus des IP privées / localhost / SSRF).
2. Moteur de contrôles niveau 1 + tests.
3. Calcul de la note + page de rapport.
4. Explications LLM (Mistral) + fallback.
5. Export PDF + lien de partage.
6. Vérification de propriété (fichier / DNS) + contrôles niveau 2.
7. Mentions légales, RGPD, appel à l'action, mise en ligne sur sebdigital.io/check.
8. Premier rapport réel sur sebdigital.io et gensai.ai → posts « ce que j'ai trouvé et corrigé ».
