# Stats Ultimate

Application web pour saisir en direct les statistiques d’un match d’Ultimate Frisbee, au bord du
terrain, sur téléphone, puis consulter les statistiques individuelles et collectives (club
Dahultimate, Annecy).

## À quoi sert l’application, et comment l’utiliser en match

1. À l’ouverture, importez votre fichier JSON (ou créez un fichier vide, ou essayez les données d’exemple).
2. **Effectif** : ajoutez les joueurs (prénom, nom, numéro, poste). **Équipes** : regroupez-les.
3. **Nouveau match** : date, équipe, adversaire, évènement, terrain, type → « Commencer le match ».
4. Avant chaque point, touchez les joueurs sur le terrain, puis « Démarrer le point ».
5. Pendant le point, une action = une ou deux touches : l’endroit sur le terrain et un joueur, dans l’ordre que vous voulez.
6. En attaque : passe = endroit + receveur (les passes s’affichent en flèches sur le terrain) ; une réception dans l’en-but adverse est un but. Bouton **TURN** pour une perte de disque.
7. En défense : choisissez ce qui se passe (contre, but adverse…), joueurs et endroit facultatifs.
8. « ↶ Annuler la dernière action » corrige toute erreur, à tout moment.
9. « Terminer le match » ouvre le rapport : rapport collectif, individuel, point par point, export PDF / image.
10. Si le match a un lien YouTube, « Afficher la vidéo du match » l’ouvre au-dessus de la saisie
    (à gauche sur ordinateur), avec −10 s, Lecture / Pause, +10 s et « Pause auto », qui arrête la
    vidéo pendant que vous saisissez une action puis la relance.
11. **Exportez le fichier JSON** (bouton jaune « Exporter ») après chaque séance : seul ce fichier fait foi.

Aucun compte, aucun serveur : tout reste dans le navigateur et dans votre fichier. Seule exception :
la vidéo d’un match, chargée depuis YouTube (`youtube-nocookie.com`) quand vous choisissez de
l’afficher ; il faut alors une connexion, et la vidéo doit être publique ou non répertoriée et
intégrable. Une copie de
secours est gardée dans le navigateur et proposée à l’ouverture, mais elle ne remplace pas l’export.

## Installer et lancer en local

Il faut [Node.js](https://nodejs.org/) (version LTS).

```bash
npm install
```

```bash
npm run dev
```

Puis ouvrez l’adresse affichée (par défaut http://localhost:5173).

Autres commandes :

| Commande                | Rôle                                                    |
| ----------------------- | ------------------------------------------------------- |
| `npm run build`         | Vérifie les types puis construit le site dans `dist/`   |
| `npm run preview`       | Sert la version construite                              |
| `npm test`              | Tests unitaires et de composants (Vitest)               |
| `npm run test:coverage` | Idem, avec la couverture de `src/domain` (seuil : 90 %) |
| `npm run test:e2e`      | Test de bout en bout du parcours du coach (Playwright)  |
| `npm run lint`          | ESLint (aucun avertissement toléré)                     |
| `npm run format`        | Formatage Prettier                                      |

Avant le premier `npm run test:e2e`, installez le navigateur de test :

```bash
npx playwright install chromium
```

## Publier sur GitHub Pages, pas à pas

1. Créez un dépôt sur GitHub (public, ou privé avec un abonnement qui permet Pages).
2. Envoyez le code sur la branche `main` :
   ```bash
   git init
   ```
   ```bash
   git add . && git commit -m "Stats Ultimate"
   ```
   ```bash
   git branch -M main && git remote add origin https://github.com/<compte>/<depot>.git && git push -u origin main
   ```
3. Dans le dépôt : **Settings → Pages → Source : « GitHub Actions »**.
4. Le workflow `.github/workflows/deploy.yml` vérifie (lint, tests), construit et publie le site à
   chaque push sur `main`. Suivez-le dans l’onglet **Actions**.
5. Le site est ensuite à l’adresse `https://<compte>.github.io/<depot>/`.

Le site utilise des chemins relatifs (`base: './'`) et une navigation en mode hash (`#/…`) : il
fonctionne quel que soit le nom du dépôt, et un rechargement de page ne donne jamais d’erreur 404.

## Format des données (JSON) et compatibilité

Le format `ultimate-stats` version 1 est décrit par les types de
[`src/domain/types.ts`](src/domain/types.ts). Les noms de champs restent en français
(`joueurs`, `equipes`, `matchs`, `evenements`…) et **ne doivent pas changer** : ils garantissent
que les fichiers exportés par l’ancienne version se relisent sans perte.

- Le score, les statistiques et l’état d’un point ne sont jamais stockés : ils sont recalculés à
  partir des évènements.
- L’import est tolérant (valeurs par défaut, entrées sans `id` ou évènements sans `t` ignorés) et
  conserve les champs inconnus.
- L’endroit d’une action est enregistré dans `position: { "x": …, "y": … }`, toujours dans le sens
  de notre attaque : `x` va de 0 (fond de notre en-but) à 1 (fond de l’en-but adverse), `y` de 0
  (gauche) à 1 (droite). Un pull sorti du terrain porte `"brick": true` et pas de position.
- Les fichiers plus anciens enregistraient une zone (`"zone": "M2-C"`) : à l’import, elle est
  convertie en position au centre de la zone, et le champ `zone` est conservé tel quel.
- Un match peut porter un champ facultatif `video` : le lien de sa vidéo YouTube. Seul un lien
  `youtube.com` ou `youtu.be` est enregistré et affiché (page du match, statistiques globales,
  fiche joueur) ; un autre lien venu d’un fichier importé est conservé mais jamais affiché.
- L’export reprend le nom du fichier importé, suivi de la date et de l’heure locales
  (`2026-2027-INDOOR-EQUIPE1.json` → `2026-2027-INDOOR-EQUIPE1.20261214.1507.json`) ; un fichier déjà
  exporté garde son nom d’origine, sans empiler les dates. Sans fichier importé (collage, fichier vide,
  données d’exemple), l’export s’appelle `stats-ultimate-AAAA-MM-JJ.json`. Il est indenté de 2 espaces,
  avec le champ `exporteLe`.

## Organisation du code

| Dossier           | Contenu                                                                                                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/domain/`     | TypeScript pur, sans Vue ni navigateur : types, zones et positions, machine à états du point, carte de chaleur, statistiques, possessions, indices, import / export, données d’exemple, pagination des exports. Entièrement testé. |
| `src/services/`   | Accès au navigateur : fichiers, téléchargement, presse-papiers, copie de secours, PDF / PNG.                                                                                                                                       |
| `src/stores/`     | État de l’application (Pinia) : données, saisie en direct, filtres, messages.                                                                                                                                                      |
| `src/components/` | Affichage : terrain, carte de chaleur, graphiques, rapports, export.                                                                                                                                                               |
| `src/views/`      | Une vue par écran (12 vues).                                                                                                                                                                                                       |
| `src/i18n/fr.ts`  | Tous les textes de l’interface.                                                                                                                                                                                                    |
| `tests/`          | `unit/` (Vitest) et `e2e/` (Playwright).                                                                                                                                                                                           |

Les pondérations des indices (apport offensif, défensif, MVP) sont dans
[`src/domain/constants.ts`](src/domain/constants.ts).

## Choix d’interprétation

La spécification laisse quelques points ouverts ; voici les choix retenus (les plus simples pour le coach).

**Saisie**

- On touche l’endroit exact de l’action sur le terrain ; au clavier, les flèches déplacent un repère
  et Entrée valide. Le journal nomme l’endroit par sa zone (« Milieu droite »).
- Le circuit de passes affiché sur le terrain est celui de la dernière possession : il repart de
  zéro à chaque reprise du jeu et reste visible en défense jusqu’à la reprise suivante.
- Après une récupération saisie sans endroit, la reprise est présélectionnée au centre de `M1-C`,
  comme après un brick.
- Le bouton « Partager » n’apparaît que sur un appareil tactile dont le navigateur sait partager
  des fichiers ; sur ordinateur, le fichier est téléchargé directement.
- Dans le journal, un pull de notre équipe sorti du terrain s’écrit « Pull de #12 Sarah → Brick » ;
  un break sans but s’écrit sans préfixe (« Break (sans but) · #5 Inès »).
- Un numéro déjà porté par un joueur actif est signalé dans le message de confirmation, sans bloquer.
- Un « Break (sans but) » est une passe adverse réussie : il compte dans le compteur de passes
  adverses du point et dans le total des passes adverses, sans toucher « Passe adverse ».
- Un but ne se saisit que dans le bon en-but : nos buts et nos Callahans dans l’en-but adverse,
  les buts encaissés et les Callahans subis dans notre en-but. Un toucher ailleurs est refusé avec un
  message. « Valider sans endroit » reste possible quand le coach ne sait pas où le but a été marqué.
- Quand le match a une vidéo, l’écran de saisie se resserre pour qu’elle tienne au-dessus sur
  téléphone : score et phase sur une ligne, « Annuler » et « Inverser » en icônes, flèche du sens
  d’attaque posée sur le terrain, TURN dans la grille des joueurs. Le lecteur reste ouvert entre
  les points (sélection de la ligne comprise) ; sa position est retrouvée si l’on quitte la saisie
  puis y revient pendant la séance. La vidéo démarre à la seconde indiquée dans le lien (`t=`).

**Statistiques**

- Meilleur passeur décisif : « Personne » si aucun joueur classé n’a de passe décisive.
  Meilleur défenseur : « Personne » si aucun joueur classé n’a de récupération. Si l’égalité
  persiste après le critère secondaire, le premier joueur rencontré l’emporte.
- Historique : à date égale, le match créé le plus récemment apparaît en premier.
- Carte de chaleur : chaque action est étalée sur environ 5 % de la longueur du terrain (noyau
  gaussien) ; la densité est découpée en 7 paliers de couleur, et les endroits sans action restent gris.
- Le tableau des joueurs garde ses infobulles, et un dépliant « Explication des colonnes » donne
  les mêmes explications sur téléphone (aucune information n’est accessible seulement au survol).
- Nos turns sont tracés en rouge (couleur des passes ratées), les buts encaissés en orange.
- Affinités entre joueurs (rapport individuel d’un match, statistiques globales, fiche joueur) :
  pour chaque duo, passes réussies, buts sur passe décisive et drops dans chaque sens, points joués
  ensemble et différentiel. Un drop ne compte que si le porteur est connu ; une mauvaise passe ne
  désigne pas de receveur, d’où l’absence de pourcentage de réussite par duo. Les duos sont triés
  par passes, puis par buts, puis par différentiel ; match et statistiques globales en montrent 10.

**Exports PDF / image**

- Les pages du PDF sont des images JPEG (qualité 0,92) : un rapport complet pèse quelques Mo au
  lieu de plusieurs dizaines avec des PNG.
- Un bloc plus haut qu’une page entière (rare) est réduit pour tenir sur sa page plutôt que coupé.
- Le nom de fichier d’une période vaut `tout`, `du-AAAA-MM-JJ-au-AAAA-MM-JJ`, `depuis-AAAA-MM-JJ`
  ou `jusqu-au-AAAA-MM-JJ`.

**Données d’exemple (simulation)**

- Chaque position est tirée au hasard à l’intérieur d’une zone de la simulation (par exemple un
  pull adverse en `D` ou `M1`). L’endroit d’une récupération est tiré entre notre en-but et le
  tiers offensif ; celui d’un turn est celui du porteur.
- Un Callahan désigne toujours un joueur, dans l’en-but adverse ; un break sans but désigne un
  joueur dans 80 % des cas, sans position.
- Les heures sont calculées à partir de 14 h, heure locale, le jour du match.

**Apparence**

- Deux thèmes au choix sur l’accueil (carte « Apparence ») : Classique et Verre liquide (panneaux
  translucides et floutés sur des halos de couleur, police Figtree). Chacun existe en clair et en sombre.
- Par défaut, le mode clair / sombre suit l’appareil ; le bouton soleil / lune du bandeau le force.
  Revenir au mode de l’appareil efface ce choix forcé. Le thème et le mode sont gardés dans ce
  navigateur (ils ne vont pas dans le fichier JSON).
- Tout passe par des jetons CSS (`src/styles/tokens.css`) ; la matière du verre est dans
  `src/styles/glass.css`. Pour ajouter un thème : un nouveau bloc de jetons, son identifiant dans
  `src/services/themeService.ts` et son nom dans `fr.theme.names` (`src/i18n/fr.ts`).
- Le verre est moins lisible que le thème Classique en plein soleil (le flou et la transparence
  réduisent le contraste) : gardez Classique pour le bord de terrain en journée. Le réglage système
  « réduire la transparence » rend les surfaces opaques.
- Les exports PDF / image restent toujours dans le thème Classique clair (vérifié : un PNG exporté
  avec le verre sombre actif est identique, octet pour octet, à celui du thème Classique).

**Non fourni**

- Le fonctionnement hors ligne (service worker, facultatif) n’est pas inclus.
- Pas de composant `AppButton` : les boutons sont des `<button>` natifs avec les classes CSS `.btn`.
