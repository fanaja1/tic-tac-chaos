import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const SIZE = 5;
const ZONE_SIZE = 3;
const CENTER_ZONE = { row: 1, col: 1 };
const WIN_LENGTH = 4;
const TURN_SECONDS = 15;
const MAX_METEORS = 4;

const EMPTY_BOARD = () => Array(SIZE * SIZE).fill(null);

const LINES = (() => {
  const lines = [];
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      directions.forEach(([rowStep, colStep]) => {
        const line = [];
        for (let i = 0; i < WIN_LENGTH; i += 1) {
          const nextRow = row + rowStep * i;
          const nextCol = col + colStep * i;
          if (nextRow < 0 || nextRow >= SIZE || nextCol < 0 || nextCol >= SIZE) return;
          line.push(nextRow * SIZE + nextCol);
        }
        if (line.length === WIN_LENGTH) lines.push(line);
      });
    }
  }
  return lines;
})();

function findWins(board) {
  const wins = [];
  LINES.forEach((line) => {
    const player = board[line[0]];
    if ((player === "X" || player === "O") && line.every((index) => board[index] === player)) {
      wins.push({ player, line });
    }
  });
  return wins;
}

function getResult(board) {
  const wins = findWins(board);
  const players = [...new Set(wins.map((win) => win.player))];

  if (players.length > 1) {
    return { player: "draw", lines: wins.map((win) => win.line), reason: "double-victoire" };
  }
  if (players.length === 1) {
    return {
      player: players[0],
      lines: wins.filter((win) => win.player === players[0]).map((win) => win.line),
      reason: "alignement",
    };
  }
  if (board.every((cell) => cell !== null)) {
    return { player: "draw", lines: [], reason: "plateau-plein" };
  }
  return null;
}

function isInZone(index, zone) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  return (
    row >= zone.row &&
    row < zone.row + ZONE_SIZE &&
    col >= zone.col &&
    col < zone.col + ZONE_SIZE
  );
}

function zoneCells(zone) {
  const cells = [];
  for (let row = zone.row; row < zone.row + ZONE_SIZE; row += 1) {
    for (let col = zone.col; col < zone.col + ZONE_SIZE; col += 1) {
      cells.push(row * SIZE + col);
    }
  }
  return cells;
}

function zoneHasFreeCell(board, zone) {
  return zoneCells(zone).some((index) => board[index] === null);
}

function allZonePositions() {
  const positions = [];
  for (let row = 0; row <= SIZE - ZONE_SIZE; row += 1) {
    for (let col = 0; col <= SIZE - ZONE_SIZE; col += 1) {
      positions.push({ row, col });
    }
  }
  return positions;
}

function chooseNextZone(board, currentZone) {
  if (!board.some((cell) => cell === null)) {
    return { zone: currentZone, moved: false, rescued: false };
  }

  const positions = allZonePositions();
  const isCurrent = (zone) => zone.row === currentZone.row && zone.col === currentZone.col;
  const isNeighbour = (zone) =>
    Math.abs(zone.row - currentZone.row) <= 1 &&
    Math.abs(zone.col - currentZone.col) <= 1;

  const neighbours = positions.filter(
    (zone) => !isCurrent(zone) && isNeighbour(zone) && zoneHasFreeCell(board, zone),
  );
  if (neighbours.length) {
    return { zone: randomItem(neighbours), moved: true, rescued: false };
  }

  // Anti-blocage : si aucune voisine immédiate n'offre de case libre,
  // la zone fait un saut de secours vers une position jouable.
  const rescuePositions = positions.filter(
    (zone) => !isCurrent(zone) && zoneHasFreeCell(board, zone),
  );
  if (rescuePositions.length) {
    return { zone: randomItem(rescuePositions), moved: true, rescued: true };
  }

  return { zone: currentZone, moved: false, rescued: false };
}

function zoneDirectionLabel(from, to) {
  const rowStep = Math.sign(to.row - from.row);
  const colStep = Math.sign(to.col - from.col);
  if (rowStep === 0 && colStep === 0) return "sur place";
  const vertical = rowStep < 0 ? "haut" : rowStep > 0 ? "bas" : "";
  const horizontal = colStep < 0 ? "gauche" : colStep > 0 ? "droite" : "";
  return [vertical, horizontal].filter(Boolean).join("-");
}

function zonePositionLabel(zone) {
  return `coin haut-gauche en ligne ${zone.row + 1}, colonne ${zone.col + 1}`;
}

function zoneMoveMessage(from, choice) {
  if (!choice.moved) {
    return "La zone nette reste sur place : c’est la seule position encore jouable.";
  }
  if (choice.rescued) {
    return `Saut de secours : la zone nette file vers le ${zoneDirectionLabel(from, choice.zone)} (${zonePositionLabel(choice.zone)}) pour garder une case jouable.`;
  }
  return `La zone nette glisse vers le ${zoneDirectionLabel(from, choice.zone)} (${zonePositionLabel(choice.zone)}). Tu ne peux jouer que dans ses 9 cases.`;
}

function randomChaosGain() {
  return 18 + Math.floor(Math.random() * 11);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function rotateBoard(board, clockwise) {
  const next = EMPTY_BOARD();
  board.forEach((cell, index) => {
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    const nextRow = clockwise ? col : SIZE - 1 - col;
    const nextCol = clockwise ? SIZE - 1 - row : row;
    next[nextRow * SIZE + nextCol] = cell;
  });
  return next;
}

function mirrorBoard(board) {
  const next = EMPTY_BOARD();
  board.forEach((cell, index) => {
    const row = Math.floor(index / SIZE);
    const col = index % SIZE;
    next[row * SIZE + (SIZE - 1 - col)] = cell;
  });
  return next;
}

function applyGravity(board) {
  const next = [...board];

  for (let col = 0; col < SIZE; col += 1) {
    let segmentEnd = SIZE - 1;
    while (segmentEnd >= 0) {
      if (board[segmentEnd * SIZE + col] === "#") {
        segmentEnd -= 1;
        continue;
      }

      let segmentStart = segmentEnd;
      while (segmentStart >= 0 && board[segmentStart * SIZE + col] !== "#") {
        segmentStart -= 1;
      }
      segmentStart += 1;

      const pieces = [];
      for (let row = segmentStart; row <= segmentEnd; row += 1) {
        const cell = board[row * SIZE + col];
        if (cell === "X" || cell === "O") pieces.push(cell);
      }

      for (let row = segmentEnd; row >= segmentStart; row -= 1) {
        next[row * SIZE + col] = pieces.pop() ?? null;
      }
      segmentEnd = segmentStart - 1;
    }
  }
  return next;
}

function applyChaosEvent(board, nextPlayer, context) {
  const occupied = board
    .map((cell, index) => ({ cell, index }))
    .filter(({ cell }) => cell === "X" || cell === "O");
  const empty = board
    .map((cell, index) => ({ cell, index }))
    .filter(({ cell }) => cell === null)
    .map(({ index }) => index);
  const meteorCount = board.filter((cell) => cell === "#").length;

  const candidates = ["gravite", "rotation", "seisme", "miroir"];
  if (meteorCount < MAX_METEORS && empty.length > 3) candidates.push("meteorite", "meteorite");
  if (occupied.length >= 2) candidates.push("portail", "portail");
  if (context.fogTurns === 0) candidates.push("brouillard");
  if (!context.extraPlayer) candidates.push("coup-double");

  const type = randomItem(candidates);
  const nextBoard = [...board];
  let fogTurns = context.fogTurns;
  let extraPlayer = context.extraPlayer;
  let title = "";
  let message = "";

  if (type === "gravite") {
    title = "Gravité soudaine";
    message = "Tout tombe vers le bas. Tandremo, le plateau a changé !";
    return { board: applyGravity(board), type, title, message, fogTurns, extraPlayer };
  }

  if (type === "rotation") {
    const clockwise = Math.random() > 0.5;
    title = clockwise ? "Rotation à droite" : "Rotation à gauche";
    message = "Le plateau tourne d’un quart de tour. Aza very hevitra !";
    return { board: rotateBoard(board, clockwise), type, title, message, fogTurns, extraPlayer };
  }

  if (type === "miroir") {
    title = "Miroir renversant";
    message = "Gauche et droite échangent leurs places.";
    return { board: mirrorBoard(board), type, title, message, fogTurns, extraPlayer };
  }

  if (type === "meteorite") {
    const target = randomItem(empty);
    nextBoard[target] = "#";
    title = "Météorite";
    message = "Une case est bloquée jusqu’à la fin de la manche. Mahafinaritra, non ?";
  } else if (type === "portail") {
    const xCells = occupied.filter(({ cell }) => cell === "X");
    const oCells = occupied.filter(({ cell }) => cell === "O");
    const first = xCells.length && oCells.length ? randomItem(xCells) : randomItem(occupied);
    const secondPool = occupied.filter(
      ({ index, cell }) => index !== first.index && (first.cell === "X" ? cell === "O" : cell === "X"),
    );
    const second = randomItem(secondPool.length ? secondPool : occupied.filter(({ index }) => index !== first.index));
    [nextBoard[first.index], nextBoard[second.index]] = [nextBoard[second.index], nextBoard[first.index]];
    title = "Portail instable";
    message = "Deux pions viennent d’échanger leurs places.";
  } else if (type === "seisme") {
    const horizontal = Math.random() > 0.5;
    const lineIndex = Math.floor(Math.random() * SIZE);
    const positions = Array.from({ length: SIZE }, (_, i) =>
      horizontal ? lineIndex * SIZE + i : i * SIZE + lineIndex,
    ).filter((index) => board[index] !== "#");
    const values = shuffled(positions.map((index) => board[index]));
    positions.forEach((index, i) => {
      nextBoard[index] = values[i];
    });
    title = "Séisme local";
    message = horizontal
      ? `La ligne ${lineIndex + 1} a été mélangée.`
      : `La colonne ${lineIndex + 1} a été mélangée.`;
  } else if (type === "brouillard") {
    fogTurns = 2;
    title = "Brouillard";
    message = "Pendant deux coups, les pions hors de la zone nette sont presque cachés ; seuls ceux dans la zone restent nets.";
  } else if (type === "coup-double") {
    extraPlayer = nextPlayer;
    title = "Coup double";
    message = `${nextPlayer === "X" ? "X" : "O"} jouera deux fois de suite. Aleo milalao !`;
  }

  return { board: nextBoard, type, title, message, fogTurns, extraPlayer };
}

function scoreAiMove(board, index) {
  const trial = [...board];
  trial[index] = "O";
  if (getResult(trial)?.player === "O") return 100000;

  const blockTrial = [...board];
  blockTrial[index] = "X";
  if (getResult(blockTrial)?.player === "X") return 90000;

  let score = Math.random() * 8;
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  score += 18 - (Math.abs(row - 2) + Math.abs(col - 2)) * 3;

  LINES.forEach((line) => {
    if (!line.includes(index)) return;
    const values = line.map((cellIndex) => board[cellIndex]);
    if (values.includes("#")) return;

    const own = values.filter((value) => value === "O").length;
    const opponent = values.filter((value) => value === "X").length;
    const free = values.filter((value) => value === null).length;

    if (opponent === 0) score += [0, 12, 90, 900][own] ?? 0;
    if (own === 0) score += [0, 8, 70, 650][opponent] ?? 0;
    if (own === 2 && free === 2) score += 160; // crée une menace sérieuse
    if (opponent === 2 && free === 2) score += 120; // gêne une menace adverse
  });

  return score;
}

function chooseAiMove(board, zone) {
  const empty = zoneCells(zone).filter((index) => board[index] === null);
  if (!empty.length) return null;
  return empty.sort((a, b) => scoreAiMove(board, b) - scoreAiMove(board, a))[0];
}

function App() {
  const [mode, setMode] = useState("solo");
  const [board, setBoard] = useState(EMPTY_BOARD);
  const [turn, setTurn] = useState("X");
  const [starter, setStarter] = useState("X");
  const [result, setResult] = useState(null);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [round, setRound] = useState(1);
  const [chaos, setChaos] = useState(0);
  const [fogTurns, setFogTurns] = useState(0);
  const [extraPlayer, setExtraPlayer] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [zone, setZone] = useState(CENTER_ZONE);
  const [banner, setBanner] = useState({
    title: "Prêt pour le chaos ?",
    message: "Tu ne peux jouer que dans la zone nette. Après chaque coup, elle se déplace.",
    type: "depart",
  });
  const [log, setLog] = useState([
    { id: 0, text: "Manche 1 : X commence dans la zone nette centrale. Aleo milalao !" },
  ]);
  const [timerOn, setTimerOn] = useState(true);
  const [timeLeft, setTimeLeft] = useState(TURN_SECONDS);
  const [muted, setMuted] = useState(() => localStorage.getItem("tic-tac-chaos-muted") === "true");
  const [busy, setBusy] = useState(false);
  const [eventPulse, setEventPulse] = useState(0);
  const [turnCount, setTurnCount] = useState(0);

  const audioRef = useRef(null);
  const logIdRef = useRef(1);
  const timeoutHandledRef = useRef(-1);
  const busyTimeoutRef = useRef(null);

  const winningCells = useMemo(
    () => new Set(result?.lines.flat() ?? []),
    [result],
  );
  const moveCount = board.filter((cell) => cell === "X" || cell === "O").length;
  const meteorCount = board.filter((cell) => cell === "#").length;
  const isAiTurn = mode === "solo" && turn === "O" && !result;

  const playerName = (player) => {
    if (mode === "solo") return player === "X" ? "Toi (X)" : "Chaos (O)";
    return player === "X" ? "Joueur X" : "Joueur O";
  };

  const confetti = useMemo(() => {
    if (!result || result.player === "draw") return [];
    return Array.from({ length: 44 }, (_, i) => ({
      id: i,
      left: (i * 37 + round * 13) % 100,
      delay: (i % 11) * 0.08,
      duration: 2.4 + (i % 7) * 0.22,
      rotate: (i * 53) % 360,
      color: ["#00e5c7", "#ff7a1a", "#ff2e88", "#ffe45e", "#7c5cff"][i % 5],
    }));
  }, [result, round]);

  function addLog(text) {
    const id = logIdRef.current;
    logIdRef.current += 1;
    setLog((current) => [{ id, text }, ...current].slice(0, 7));
  }

  function playSound(kind) {
    if (muted) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioRef.current) audioRef.current = new AudioContextClass();
      const context = audioRef.current;
      if (context.state === "suspended") context.resume();

      const notes = {
        X: [523.25],
        O: [329.63],
        chaos: [196, 261.63, 392],
        win: [523.25, 659.25, 783.99, 1046.5],
        draw: [392, 349.23],
        timeout: [220, 174.61],
      }[kind] ?? [440];

      notes.forEach((frequency, i) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + i * 0.09;
        oscillator.type = kind === "chaos" ? "sawtooth" : "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.24);
      });
    } catch {
      // Le son est un bonus : le jeu continue sans lui.
    }
  }

  function vibrate(pattern) {
    if (navigator.vibrate) navigator.vibrate(pattern);
  }

  function finishRound(nextResult, finalBoard) {
    setBoard(finalBoard);
    setResult(nextResult);
    setExtraPlayer(null);
    setScores((current) => ({
      ...current,
      X: current.X + (nextResult.player === "X" ? 1 : 0),
      O: current.O + (nextResult.player === "O" ? 1 : 0),
      draws: current.draws + (nextResult.player === "draw" ? 1 : 0),
    }));

    if (nextResult.player === "draw") {
      const message = nextResult.reason === "double-victoire"
        ? "Le chaos a créé deux alignements en même temps. Personne ne gagne, tout le monde rit."
        : "Plus aucune case libre : manche nulle.";
      setBanner({ title: "Égalité chaotique", message, type: "egalite" });
      addLog(`Manche ${round} : égalité. ${message}`);
      playSound("draw");
      vibrate([60, 50, 60]);
    } else {
      setBanner({
        title: `${playerName(nextResult.player)} gagne la manche !`,
        message: "Quatre pions alignés malgré le chaos. Revanche ?",
        type: "victoire",
      });
      addLog(`Manche ${round} : ${playerName(nextResult.player)} aligne 4 pions.`);
      playSound("win");
      vibrate([80, 40, 80, 40, 160]);
    }
  }

  function doMove(index) {
    if (result || busy || board[index] !== null || !isInZone(index, zone)) return;

    const player = turn;
    const opponent = player === "X" ? "O" : "X";
    let nextBoard = [...board];
    nextBoard[index] = player;
    setLastMove(index);
    setTimeLeft(TURN_SECONDS);
    playSound(player);
    vibrate(18);

    const immediateResult = getResult(nextBoard);
    if (immediateResult) {
      finishRound(immediateResult, nextBoard);
      return;
    }

    const hadExtraMove = extraPlayer === player;
    const nextTurn = hadExtraMove ? player : opponent;
    let nextExtraPlayer = hadExtraMove ? null : extraPlayer;
    let nextFogTurns = Math.max(0, fogTurns - 1);
    let nextChaos = chaos + randomChaosGain();
    let nextBanner = hadExtraMove
      ? {
          title: "Deuxième coup",
          message: `${playerName(player)} rejoue grâce au coup double.`,
          type: "coup-double",
        }
      : {
          title: `Au tour de ${playerName(nextTurn)}`,
          message: "",
          type: "tour",
        };

    if (nextChaos >= 100) {
      nextChaos -= 100;
      const event = applyChaosEvent(nextBoard, nextTurn, {
        fogTurns: nextFogTurns,
        extraPlayer: nextExtraPlayer,
      });
      nextBoard = event.board;
      nextFogTurns = event.fogTurns;
      nextExtraPlayer = event.extraPlayer;
      nextBanner = { title: event.title, message: event.message, type: event.type };
      addLog(`${event.title} : ${event.message}`);
      setEventPulse((value) => value + 1);
      playSound("chaos");
      vibrate([45, 35, 90]);
      setBusy(true);
      window.clearTimeout(busyTimeoutRef.current);
      busyTimeoutRef.current = window.setTimeout(() => setBusy(false), 650);

      const chaosResult = getResult(nextBoard);
      setChaos(nextChaos);
      setFogTurns(nextFogTurns);
      setTurnCount((value) => value + 1);
      if (chaosResult) {
        finishRound(chaosResult, nextBoard);
        return;
      }
    } else {
      setChaos(nextChaos);
      setFogTurns(nextFogTurns);
    }

    // La zone bouge après chaque coup, une fois l'événement chaos appliqué,
    // pour garantir une case libre au joueur suivant.
    const zoneChoice = chooseNextZone(nextBoard, zone);
    const zoneMessage = zoneMoveMessage(zone, zoneChoice);
    if (zoneChoice.rescued) addLog(zoneMessage);
    setZone(zoneChoice.zone);
    nextBanner = {
      ...nextBanner,
      message: [nextBanner.message, zoneMessage].filter(Boolean).join(" "),
    };

    setBoard(nextBoard);
    setExtraPlayer(nextExtraPlayer);
    setTurn(nextTurn);
    setBanner(nextBanner);
    setTurnCount((value) => value + 1);
  }

  function handleTimeout() {
    if (result || busy || timeoutHandledRef.current === turnCount) return;
    timeoutHandledRef.current = turnCount;
    const nextTurn = turn === "X" ? "O" : "X";
    const zoneChoice = chooseNextZone(board, zone);
    const zoneMessage = zoneMoveMessage(zone, zoneChoice);
    setExtraPlayer(null);
    setTimeLeft(TURN_SECONDS);
    setFogTurns((value) => Math.max(0, value - 1));
    setChaos((value) => Math.min(96, value + 25));
    setZone(zoneChoice.zone);
    setBanner({
      title: "Temps écoulé",
      message: `${playerName(turn)} perd son tour et la jauge de chaos grimpe de 25 %. ${zoneMessage}`,
      type: "temps",
    });
    addLog(`Temps écoulé pour ${playerName(turn)} : tour perdu, chaos +25 %. ${zoneMessage}`);
    playSound("timeout");
    vibrate([70, 40, 70]);
    setTurn(nextTurn);
    setTurnCount((value) => value + 1);
  }

  const doMoveRef = useRef(doMove);
  const timeoutRef = useRef(handleTimeout);

  useEffect(() => {
    doMoveRef.current = doMove;
    timeoutRef.current = handleTimeout;
  });

  useEffect(() => {
    if (!timerOn || result || busy) return undefined;
    const interval = window.setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerOn, result, busy, turnCount]);

  useEffect(() => {
    if (timerOn && timeLeft === 0 && !result && !busy) {
      timeoutRef.current();
    }
  }, [timerOn, timeLeft, result, busy]);

  useEffect(() => {
    if (!isAiTurn || busy) return undefined;
    const timeout = window.setTimeout(() => {
      const move = chooseAiMove(board, zone);
      if (move !== null) doMoveRef.current(move);
    }, 720);
    return () => window.clearTimeout(timeout);
  }, [isAiTurn, busy, board, zone]);

  useEffect(() => () => window.clearTimeout(busyTimeoutRef.current), []);

  function startRound(nextRound, nextStarter, keepScores = true) {
    window.clearTimeout(busyTimeoutRef.current);
    setBusy(false);
    setBoard(EMPTY_BOARD());
    setTurn(nextStarter);
    setStarter(nextStarter);
    setResult(null);
    setChaos(0);
    setFogTurns(0);
    setExtraPlayer(null);
    setLastMove(null);
    setZone(CENTER_ZONE);
    setRound(nextRound);
    setTimeLeft(TURN_SECONDS);
    setTurnCount((value) => value + 1);
    timeoutHandledRef.current = -1;
    if (!keepScores) setScores({ X: 0, O: 0, draws: 0 });
    setBanner({
      title: `Manche ${nextRound}`,
      message: `${playerName(nextStarter)} commence. On ne peut jouer que dans la zone nette, recentrée au milieu ; après chaque coup, elle se déplace.`,
      type: "depart",
    });
    addLog(`Manche ${nextRound} : ${playerName(nextStarter)} commence, zone nette recentrée.`);
  }

  function newRound() {
    startRound(round + 1, starter === "X" ? "O" : "X", true);
  }

  function resetGame() {
    startRound(1, "X", false);
    setLog([{ id: logIdRef.current, text: "Nouvelle partie : scores remis à zéro. Aleo milalao !" }]);
    logIdRef.current += 1;
  }

  function changeMode(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    window.clearTimeout(busyTimeoutRef.current);
    setBusy(false);
    setBoard(EMPTY_BOARD());
    setTurn("X");
    setStarter("X");
    setResult(null);
    setScores({ X: 0, O: 0, draws: 0 });
    setRound(1);
    setTimeLeft(TURN_SECONDS);
    setChaos(0);
    setFogTurns(0);
    setExtraPlayer(null);
    setLastMove(null);
    setZone(CENTER_ZONE);
    setTurnCount((value) => value + 1);
    setBanner({
      title: nextMode === "solo" ? "Solo contre Chaos" : "Duel local",
      message: nextMode === "solo"
        ? "Tu joues X, Chaos répond en O. Tous les deux, vous ne pouvez jouer que dans la zone nette mobile."
        : "Deux joueurs, un seul plateau. Vous ne pouvez jouer que dans la zone nette, qui bouge après chaque coup.",
      type: "depart",
    });
    setLog([{
      id: logIdRef.current,
      text: nextMode === "solo"
        ? "Mode solo : X commence contre Chaos, zone nette au centre."
        : "Mode duel : X commence, zone nette au centre.",
    }]);
    logIdRef.current += 1;
  }

  function toggleMuted() {
    setMuted((value) => {
      localStorage.setItem("tic-tac-chaos-muted", String(!value));
      return !value;
    });
  }

  function cellLabel(cell, row, col) {
    const position = `Ligne ${row + 1}, colonne ${col + 1}`;
    const inZone = isInZone(row * SIZE + col, zone);
    const zoneText = inZone ? "dans la zone nette" : "hors de la zone nette";
    if (fogTurns > 0 && !inZone && (cell === "X" || cell === "O")) {
      return `${position}, ${zoneText}, pion caché par le brouillard, non jouable`;
    }
    if (cell === "#") return `${position}, ${zoneText}, case bloquée par une météorite, non jouable`;
    if (cell) return `${position}, ${zoneText}, pion ${cell}, non jouable`;
    return inZone
      ? `${position}, dans la zone nette, case vide jouable`
      : `${position}, hors de la zone nette, case vide non jouable`;
  }

  return (
    <main className="app-shell">
      {confetti.length > 0 && (
        <div className="confetti" aria-hidden="true">
          {confetti.map((piece) => (
            <span
              key={piece.id}
              style={{
                left: `${piece.left}%`,
                backgroundColor: piece.color,
                animationDelay: `${piece.delay}s`,
                animationDuration: `${piece.duration}s`,
                "--spin": `${piece.rotate}deg`,
              }}
            />
          ))}
        </div>
      )}

      <header className="hero">
        <p className="eyebrow">Le morpion 5 × 5 de Fanaja</p>
        <h1>Tic-Tac-<span>Chaos</span></h1>
        <p className="subtitle">
          Aligne <strong>4 pions</strong> sur le 5 × 5, mais tu ne peux jouer
          que dans la <strong>zone nette 3 × 3</strong> — et elle se déplace après chaque coup.
        </p>
      </header>

      <section className="layout" aria-label="Partie de Tic-Tac-Chaos">
        <div className="board-card">
          <div className="scoreboard" aria-label="Score des manches">
            <div className={turn === "X" && !result ? "score active x" : "score x"}>
              <span>{mode === "solo" ? "Toi · X" : "Joueur X"}</span>
              <strong>{scores.X}</strong>
            </div>
            <div className="score draw">
              <span>Nulles</span>
              <strong>{scores.draws}</strong>
            </div>
            <div className={turn === "O" && !result ? "score active o" : "score o"}>
              <span>{mode === "solo" ? "Chaos · O" : "Joueur O"}</span>
              <strong>{scores.O}</strong>
            </div>
          </div>

          <div className="status-row">
            <p className="turn-status" aria-live="polite">
              {result
                ? result.player === "draw"
                  ? "Manche terminée : égalité"
                  : `Manche terminée : ${playerName(result.player)} gagne`
                : isAiTurn
                  ? "Chaos réfléchit…"
                  : `Au tour de ${playerName(turn)}`}
              {extraPlayer === turn && !result ? " · coup double actif" : ""}
            </p>
            <p className={timerOn && timeLeft <= 5 && !result ? "timer urgent" : "timer"}>
              {timerOn ? `${timeLeft}s` : "∞"}
            </p>
          </div>

          <div
            className="chaos-meter"
            role="progressbar"
            aria-label="Jauge de chaos"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={Math.round(chaos)}
          >
            <div className="chaos-fill" style={{ width: `${Math.min(100, chaos)}%` }} />
            <span>Chaos {Math.round(chaos)} %</span>
          </div>

          <div
            className="viewport"
            style={{ "--zone-row": zone.row, "--zone-col": zone.col }}
          >
            <div
              key={eventPulse}
              className={`board ${busy ? "board-event" : ""}`}
              role="grid"
              aria-label={`Grille de jeu de cinq lignes et cinq colonnes. Zone nette mobile, ${zonePositionLabel(zone)}. Seules les cases libres dans la zone nette sont jouables.`}
            >
              {board.map((cell, index) => {
                const row = Math.floor(index / SIZE);
                const col = index % SIZE;
                const inZone = isInZone(index, zone);
                const playable = inZone && cell === null && !result;
                const fogged = fogTurns > 0 && !inZone && (cell === "X" || cell === "O");
                const classes = [
                  "cell",
                  cell === "X" ? "cell-x" : "",
                  cell === "O" ? "cell-o" : "",
                  cell === "#" ? "cell-blocked" : "",
                  inZone ? "cell-in-zone" : "cell-outside-zone",
                  playable ? "cell-playable" : "",
                  fogged ? "cell-fogged" : "",
                  winningCells.has(index) ? "cell-winning" : "",
                  lastMove === index ? "cell-last" : "",
                ].join(" ");

                return (
                  <button
                    key={index}
                    type="button"
                    role="gridcell"
                    className={classes}
                    aria-label={cellLabel(cell, row, col)}
                    disabled={!playable || busy || isAiTurn}
                    onClick={() => doMove(index)}
                  >
                    <span aria-hidden="true">{cell === "#" ? "☄" : cell}</span>
                  </button>
                );
              })}
            </div>
            <div className="clear-overlay" aria-hidden="true">
              <span>zone nette</span>
            </div>
          </div>

          <div className={`event-banner event-${banner.type}`} aria-live="polite">
            <strong>{banner.title}</strong>
            <span>{banner.message}</span>
          </div>
        </div>

        <aside className="side-panel">
          <section className="panel" aria-labelledby="mode-title">
            <h2 id="mode-title">Mode de jeu</h2>
            <div className="segmented" role="group" aria-label="Choisir le mode de jeu">
              <button
                type="button"
                className={mode === "solo" ? "selected" : ""}
                aria-pressed={mode === "solo"}
                onClick={() => changeMode("solo")}
              >
                Solo contre Chaos
              </button>
              <button
                type="button"
                className={mode === "duel" ? "selected" : ""}
                aria-pressed={mode === "duel"}
                onClick={() => changeMode("duel")}
              >
                2 joueurs
              </button>
            </div>

            <div className="controls">
              <button type="button" className="primary" onClick={newRound}>
                {result ? "Manche suivante" : "Nouvelle manche"}
              </button>
              <button type="button" onClick={resetGame}>Réinitialiser</button>
              <button
                type="button"
                aria-pressed={timerOn}
                onClick={() => {
                  setTimerOn((value) => !value);
                  setTimeLeft(TURN_SECONDS);
                }}
              >
                Timer 15s : {timerOn ? "oui" : "non"}
              </button>
              <button type="button" aria-pressed={muted} onClick={toggleMuted}>
                Son : {muted ? "coupé" : "actif"}
              </button>
            </div>
          </section>

          <section className="panel stats" aria-label="État de la manche">
            <div><span>Manche</span><strong>{round}</strong></div>
            <div><span>Coups</span><strong>{moveCount}</strong></div>
            <div><span>Météorites</span><strong>{meteorCount}/{MAX_METEORS}</strong></div>
            <div><span>Brouillard</span><strong>{fogTurns ? `${fogTurns} coup${fogTurns > 1 ? "s" : ""}` : "non"}</strong></div>
          </section>

          <section className="panel" aria-labelledby="journal-title">
            <h2 id="journal-title">Journal du chaos</h2>
            <ol className="log">
              {log.map((entry) => <li key={entry.id}>{entry.text}</li>)}
            </ol>
          </section>

          <details className="panel rules">
            <summary>Comment jouer ?</summary>
            <ul>
              <li>Grille 5 × 5 : aligne 4 pions horizontalement, verticalement ou en diagonale.</li>
              <li>Tu ne peux jouer que dans la zone nette 3 × 3. Les cases hors zone sont visibles, mais non jouables.</li>
              <li>Après chaque coup, la zone nette se déplace d’au plus une case et la jauge de chaos monte. Si elle risquait de bloquer le joueur suivant, elle fait un saut de secours vers une case libre.</li>
              <li>À 100 %, un événement frappe tout le plateau : gravité, rotation, météorite, portail, séisme, brouillard, miroir ou coup double.</li>
              <li>Avec le timer, dépasser 15 secondes fait perdre son tour, déplace la zone nette et ajoute 25 % de chaos.</li>
              <li>Si le chaos crée deux victoires en même temps, la manche est nulle.</li>
            </ul>
          </details>
        </aside>
      </section>

      <footer>
        Tic-Tac-Chaos · 3 pour voir net, 4 pour gagner, 5 pour paniquer.
      </footer>
    </main>
  );
}

export default App;
