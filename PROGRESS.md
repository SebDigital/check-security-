# Journal de build — Check sécurité

Source de vérité partagée entre Seb et tous les agents (sessions de code, agent LinkedIn).
Ajoute une entrée À LA FIN de chaque session, la plus récente en haut. Format :

## AAAA-MM-JJ — <titre court>
- Fait : …
- Appris / trouvé (utile pour un post) : …
- Bloquant / décision à prendre par Seb : …
- Prochaine étape : …

---

## 2026-12-25 — Démarrage
- Fait : cahier des charges v1 (SPEC.md), règles communes (CLAUDE.md), ce journal.
- Appris / trouvé : l'idée vient d'une réflexion sur le « build in public » : construire un outil utile aux PME plutôt qu'un SaaS de plus. Le check reste passif tant que le propriétaire du site n'a pas prouvé qu'il en est propriétaire.
- Bloquant / décision à prendre par Seb : valider la stack (Next.js + Mistral + Scaleway) et l'URL finale (sebdigital.io/check ?).
- Prochaine étape : étape 1 du SPEC (squelette + validation d'URL anti-SSRF).
