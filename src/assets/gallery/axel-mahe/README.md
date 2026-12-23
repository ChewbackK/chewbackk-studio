# Galerie : Axel Mahé (page de détail /realisations/axel-mahe)

Captures réelles de https://axel-mahe.netlify.app, prises le 23/12/2026 avec Playwright et le Chrome du système, puis converties en WebP qualité 85 (`magick x.png -quality 85 x.webp`). Toutes en 1760×1100, pour que les deux colonnes de la galerie restent alignées.

Avant chaque capture :

- attendre que `#preloader` ait quitté la page, puis 3,5 s (animations d'entrée) ;
- masquer le curseur du site : `.viewfinder { display: none !important }` ;
- pour descendre dans la page, passer par `window.lenis.scrollTo(y, { immediate: true, force: true })`, puis attendre 1,5 s : les blocs apparaissent au défilement.

| Fichier | Contenu |
|---|---|
| `axel-mahe-accueil.webp` | `/`, haut de page |
| `axel-mahe-film.webp` | `/`, `#filmCard1` à 90 px du haut |
| `axel-mahe-liste-films.webp` | `/realisations`, haut de page |
| `axel-mahe-plein-ecran.webp` | `/realisations`, clic sur la 6e image de `#filmTribulations` |
| `axel-mahe-associations.webp` | `/associations`, première `.asso-card` à 110 px du haut |
| `axel-mahe-telephone.webp` | trois captures en iPhone 14 (accueil, liste, affiche de Celle qui vit), réduites à 540 px de large et posées sur un fond `#1b1d22` |
