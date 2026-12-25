# CLAUDE.md — Check sécurité (Seb Digital)

Instructions pour tout agent ou session de code qui travaille sur ce dépôt.

## Au début de chaque session
1. Lis PROGRESS.md (en entier) puis SPEC.md. Ne recommence pas un travail déjà fait.
2. Annonce en une ligne à Seb l'étape du SPEC que tu vas traiter, d'après la « Prochaine étape » du journal.

## Pendant
- Respecte la section 2 du SPEC (cadre légal) sans exception : niveau 1 passif seulement sans preuve de propriété ;
  jamais de test sur un site tiers réel ; sites de test autorisés : sebdigital.io, gensai.ai, serveurs locaux.
- Validation d'URL anti-SSRF obligatoire (refuser localhost, IP privées, link-local, metadata cloud, schémas non http(s)).
- Pas de secret en clair dans le dépôt (.env ignoré, .env.example à jour).
- Petits commits clairs, en français ou en anglais. Tests pour chaque contrôle.
- Le LLM reformule des résultats réels, il n'invente jamais de faille.

## À la fin de chaque session (obligatoire)
- Ajoute une entrée en haut de PROGRESS.md (format indiqué dans le fichier), y compris
  « Appris / trouvé (utile pour un post) » : une observation concrète, compréhensible par un dirigeant de PME,
  sans nommer de site tiers.
- Commit + push.

## Ce qui ne se fait jamais
- Scanner un site qui n'appartient pas à Seb ou à un utilisateur ayant prouvé sa propriété (niveau 2).
- Publier un rapport ou un classement de sites tiers.
- Parler de n8n ou de Livvia dans le contenu.
