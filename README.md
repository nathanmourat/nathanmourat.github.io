# Portfolio - Nathan Mourat

Site statique : une seule page `index.html` (HTML, CSS, JavaScript), servie par GitHub Pages.

- Animations : GSAP 3.12.5 + ScrollTrigger (CDN cdnjs). Sans GSAP, ou avec « réduire les animations » activé, tout le contenu reste affiché sans animation.
- Polices (Google Fonts) : Archivo pour les titres, IBM Plex Sans pour les textes, IBM Plex Mono pour les données uniquement (mesures, dates, repères).
- Mouvement : un parcours au défilement en haut de page, le rail des projets et le dévoilement des photos.
- Parcours (haut de page) : cinq photos plein écran (soleil, modules, armoire, batteries, réseau). Au défilement, on plonge dans un point de la photo et la suivante s'ouvre en cercle à cet endroit. Curseur d'ensoleillement à l'étape Modules (démo illustrative, P ≈ Pc × G / 1000). Sans animation, ou sur téléphone à l'horizontale, les étapes s'empilent.
- Photos du parcours (`parcours-*.webp`, recadrées et parfois assombries), licence Unsplash : [Chris Barbalis](https://unsplash.com/photos/IdGjFFoNWaI), [Benjamin Jopen](https://unsplash.com/photos/2SfssudtyIA), [Raymond Sime](https://unsplash.com/photos/NAchd3UmxXo), [Vanya Smythe](https://unsplash.com/photos/CH7kRmyBQ4I), [Bernd Dittrich](https://unsplash.com/photos/L30muKCVcvc).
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
- `coffret.js` : visionneuse 3D du coffret DC (three.js), chargée à l'approche de la section
- `coffret-dc.glb` : modèle 3D réalisé avec Blender ; `coffret-dc.webp` : image de repli
- `*.jpg` : photos des projets, à la racine
- `.nojekyll` : désactive le traitement Jekyll de GitHub Pages
