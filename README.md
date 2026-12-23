# SuiteMaudite

De 1 à 10, dans l'ordre. Les autres feront tout pour t'en empêcher.

Application web (PWA) pour iPhone et iPad : course à la suite de 1 à 10 avec coups bas. Mécanique inspirée de La Suite Infernale (Cadetel) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- 65 numéros et 39 cartes spéciales conformes aux sources ; les 6 dernières (4 STOP et 2 échanges de main) sont une estimation.
- Carte volée : posée si elle convient, sinon gardée en main. La règle trouvée ne le précise pas.
- Mode par équipes non fait.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
