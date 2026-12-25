# Journal de build — Check sécurité

Source de vérité partagée entre Seb et tous les agents (sessions de code, agent LinkedIn).
Ajoute une entrée À LA FIN de chaque session, la plus récente en haut. Format :

## AAAA-MM-JJ — <titre court>
- Fait : …
- Appris / trouvé (utile pour un post) : …
- Bloquant / décision à prendre par Seb : …
- Prochaine étape : …

---

## 2026-12-25 — Étape 1 : squelette et validation d'URL
- Fait : projet Next.js / TypeScript, page d'accueil avec champ URL (ordinateur, mobile, mode sombre), route `POST /api/check-url`, validation anti-SSRF dans `src/lib/url-safety.ts` (schéma, port, identifiants, IP littérales, noms internes, puis adresses DNS), tests automatisés. Aucune requête n'est envoyée au site saisi à ce stade.
- Appris / trouvé (utile pour un post) : un outil qui visite un site à votre place peut être retourné contre vous. Un nom de domaine d'apparence banale peut pointer vers votre réseau interne ; il faut donc vérifier où mène l'adresse, pas seulement comment elle est écrite. La question à poser à un prestataire dont l'outil « va chercher une page web » : que se passe-t-il si on lui donne une adresse interne ?
- Bloquant / décision à prendre par Seb : confirmer la stack (étape 1 faite avec Next.js, choix par défaut du SPEC ; Mistral et Scaleway pas encore engagés) et l'URL finale (sebdigital.io/check ?). Non vérifié : le parcours réussi avec un vrai domaine, car l'environnement de code n'a pas de DNS externe ; à essayer en local avec sebdigital.io.
- Prochaine étape : étape 2 du SPEC (contrôles niveau 1 + tests). À respecter : se connecter aux `addresses` renvoyées par `resolveSafeTarget` (pas de nouvelle résolution DNS), revalider chaque redirection, délai et taille de réponse limités, User-Agent du SPEC, limite de débit avant toute mise en ligne.

## 2026-12-25 — Démarrage
- Fait : cahier des charges v1 (SPEC.md), règles communes (CLAUDE.md), ce journal.
- Appris / trouvé : l'idée vient d'une réflexion sur le « build in public » : construire un outil utile aux PME plutôt qu'un SaaS de plus. Le check reste passif tant que le propriétaire du site n'a pas prouvé qu'il en est propriétaire.
- Bloquant / décision à prendre par Seb : valider la stack (Next.js + Mistral + Scaleway) et l'URL finale (sebdigital.io/check ?).
- Prochaine étape : étape 1 du SPEC (squelette + validation d'URL anti-SSRF).
