# Mes recettes : site statique

Fichiers :
- `index.html` : la page (ouvrir ce fichier dans un navigateur suffit, aucun serveur n'est nécessaire)
- `recettes.js` : les recettes (c'est le seul fichier à modifier pour en ajouter ou en corriger)
- `app.js` : le fonctionnement (liste, portions, lecture vocale, liste de courses)
- `style.css` : l'apparence

## Ajouter une recette
Copier un bloc `{ id: ..., ... }` dans `recettes.js` et l'adapter. Le mode d'emploi des champs est en tête du fichier.
Points importants :
- `base` = nombre de personnes pour lequel les quantités sont écrites ;
- une quantité chiffrée s'écrit `q` (et `q2` pour une fourchette), avec l'unité `u` (g, kg, ml, cac, cas, gousse, brin) ;
- `n` est le nom de l'ingrédient : deux recettes qui utilisent le même `n` sont additionnées dans la liste de courses.

## Mettre en ligne
Le dossier peut être déposé tel quel sur n'importe quel hébergement statique (GitHub Pages, Netlify, OVH…).

## Bon à savoir
- La lecture vocale utilise la voix du navigateur (Chrome, Edge, Safari) ; sa qualité dépend de l'appareil.
- La sélection de la liste de courses, les cases cochées et le nombre de personnes sont mémorisés dans le navigateur utilisé.
