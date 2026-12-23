# Portfolio - Nathan Mourat

Site statique : une seule page `index.html` (HTML, CSS, JavaScript), servie par GitHub Pages.

- Animations : GSAP 3.12.5 + ScrollTrigger (CDN cdnjs). Sans GSAP, ou avec « réduire les animations » activé, tout le contenu reste affiché sans animation.
- Polices (Google Fonts) : Archivo pour les titres, IBM Plex Sans pour les textes, IBM Plex Mono pour les données uniquement (mesures, dates, repères).
- Mouvement : un parcours au défilement en haut de page, le rail des projets et le dévoilement des photos.
- Parcours du courant (haut de page) : un seul dessin SVG vertical en cinq étapes (soleil, modules, coffret DC, bus DC, réseau). La caméra descend au défilement, le courant attend que -Q1 soit fermé. Curseur d'ensoleillement à l'étape Bus DC (démo illustrative, P ≈ Pc × G / 1000, convertisseur MPPT non représenté). Sans animation, ou sur téléphone à l'horizontale, les étapes s'empilent avec une vue fixe chacune.
- Bilingue FR / EN : chaque texte traduit porte un attribut `data-en`.

## Formulaire de contact

Le formulaire passe par [FormSubmit](https://formsubmit.co) (aucun compte nécessaire).

1. Après la mise en ligne, envoyer un premier message de test depuis le site.
2. FormSubmit envoie un e-mail « Activate Form » à nathanmourat6@gmail.com : cliquer sur le lien.
3. Les messages suivants arrivent directement dans la boîte Gmail (réponse possible avec « Répondre »).

Tant que le formulaire n'est pas activé, le site affiche un message d'erreur avec un lien e-mail de secours.

## Mise en ligne sur GitHub Pages

Settings > Pages > Source : branche `main`, dossier `/ (root)`. Le site est servi sur https://nathanmourat.github.io.

## Fichiers

- `index.html` : page complète (structure, styles, script)
- `*.jpg` : photos des projets, à la racine
- `.nojekyll` : désactive le traitement Jekyll de GitHub Pages
