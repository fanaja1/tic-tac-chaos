# Tic-Tac-Chaos 😈

Le morpion, mais le plateau a décidé de participer.

**Tic-Tac-Chaos** se joue sur une grille **5 × 5**. Pour gagner une manche, il faut aligner **4 pions** horizontalement, verticalement ou en diagonale. Mais on ne peut poser un pion que dans la **zone nette 3 × 3** : les cases hors zone restent visibles, assombries et non jouables. Après chaque coup, la zone nette se déplace d’au plus une case… et ce n’est que le début.

> 3 pour jouer, 4 pour gagner, 5 pour paniquer.

## La règle de la zone nette

- La zone nette démarre au centre du plateau et couvre 9 cases.
- Seules les cases libres **dans** la zone nette sont jouables, pour les humains comme pour Chaos.
- Après chaque coup — y compris le premier coup d’un coup double — la zone se déplace aléatoirement d’au plus une case horizontalement et/ou verticalement, en évitant de rester immobile.
- Si aucune position voisine n’offre de case libre au joueur suivant, la zone fait un **saut de secours** vers une position jouable. Le joueur suivant n’est donc jamais bloqué tant qu’il reste un coup possible.
- Si le timer expire, le joueur perd son tour et la zone se déplace aussi.

## Modes de jeu

- **Solo contre Chaos** : tu joues X, Chaos répond en O, uniquement dans la zone nette. Il cherche d’abord à gagner, bloque tes alignements, puis prépare ses propres menaces.
- **2 joueurs** : duel local sur le même écran, même restriction de zone, avec alternance du joueur qui commence chaque manche.

## La jauge de chaos

Chaque coup fait monter la jauge. À **100 %**, un événement frappe le plateau :

| Événement | Effet |
| --- | --- |
| 🌍 Gravité soudaine | Les pions tombent vers le bas, en respectant les cases bloquées. |
| 🔄 Rotation | Tout le plateau tourne d’un quart de tour. |
| ☄️ Météorite | Une case libre devient bloquée jusqu’à la fin de la manche, avec un maximum de 4 météorites. |
| 🌀 Portail instable | Deux pions échangent leurs places. |
| 📳 Séisme local | Une ligne ou une colonne est mélangée. |
| 🌫️ Brouillard | Pendant deux coups, les pions hors de la zone nette sont presque cachés ; seuls ceux dans la zone restent nets. |
| 🪞 Miroir renversant | La gauche et la droite du plateau sont inversées. |
| ⚡ Coup double | Le joueur suivant joue deux fois de suite. |

Si un événement crée deux alignements gagnants en même temps, la manche est déclarée nulle. Le chaos gagne, personne d’autre.

## Autres règles

- Le **timer de 15 secondes** peut être activé ou coupé. Quand il expire, le joueur perd son tour, la zone nette se déplace et la jauge de chaos augmente de 25 %.
- Les scores des manches, les égalités et le journal des événements restent visibles pendant la partie.
- La ligne gagnante est mise en évidence, avec confettis à la clé.
- Sons générés avec WebAudio, bouton pour les couper, et vibrations sur les téléphones compatibles.
- Interface responsive, utilisable au clavier, avec libellés accessibles sur chaque case.

## Stack

- React
- Vite
- JavaScript
- CSS

Aucune dépendance de jeu supplémentaire : la logique, l’adversaire Chaos, les sons et les animations sont dans le projet.

## Lancer le projet

```bash
npm install
npm run dev
```

## Vérifier le projet

```bash
npm run lint
npm run build
```

## Statut

Prototype jouable, toujours en évolution. Les prochaines idées peuvent rendre le plateau encore moins raisonnable — à condition de rester amusant.
