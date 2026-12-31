# Tic-Tac-Chaos 😈

Le morpion, mais le plateau a décidé de participer.

**Tic-Tac-Chaos** se joue sur une grille **5 × 5**. Pour gagner une manche, il faut aligner **4 pions** horizontalement, verticalement ou en diagonale. La zone centrale **3 × 3** reste nette, la carte se décale après chaque coup… et ce n’est que le début.

> 3 pour voir net, 4 pour gagner, 5 pour paniquer.

## Modes de jeu

- **Solo contre Chaos** : tu joues X, Chaos répond en O. Il cherche d’abord à gagner, bloque tes alignements, puis prépare ses propres menaces.
- **2 joueurs** : duel local sur le même écran, avec alternance du joueur qui commence chaque manche.

## La jauge de chaos

Chaque coup fait monter la jauge. À **100 %**, un événement frappe le plateau :

| Événement | Effet |
| --- | --- |
| 🌍 Gravité soudaine | Les pions tombent vers le bas, en respectant les cases bloquées. |
| 🔄 Rotation | Tout le plateau tourne d’un quart de tour. |
| ☄️ Météorite | Une case libre devient bloquée jusqu’à la fin de la manche, avec un maximum de 4 météorites. |
| 🌀 Portail instable | Deux pions échangent leurs places. |
| 📳 Séisme local | Une ligne ou une colonne est mélangée. |
| 🌫️ Brouillard | Pendant deux coups, seuls les pions de la zone centrale restent nets. |
| 🪞 Miroir renversant | La gauche et la droite du plateau sont inversées. |
| ⚡ Coup double | Le joueur suivant joue deux fois de suite. |

Si un événement crée deux alignements gagnants en même temps, la manche est déclarée nulle. Le chaos gagne, personne d’autre.

## Autres règles

- Le **timer de 15 secondes** peut être activé ou coupé. Quand il expire, le joueur perd son tour et la jauge de chaos augmente de 25 %.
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
