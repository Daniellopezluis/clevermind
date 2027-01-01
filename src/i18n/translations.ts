import type { PegColorId } from '../engine/types';

export type Locale = 'en' | 'es';

const LOCALE_STORAGE_KEY = 'clevermind.locale.v1';

export function detectDeviceLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  const candidates = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const lang of candidates) {
    if (lang && lang.toLowerCase().startsWith('es')) {
      return 'es';
    }
    if (lang && lang.toLowerCase().startsWith('en')) {
      return 'en';
    }
  }
  return 'en';
}

export function loadInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // ignore storage errors
  }
  return detectDeviceLocale();
}

export function saveLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}

export interface Translations {
  docTitle: string;
  customBoardLabel: string;
  header: {
    symbols: string;
    symbolsTitle: string;
    sound: string;
    muted: string;
    muteTitle: string;
    unmuteTitle: string;
    rules: string;
    newBoard: string;
    freshCode: string;
    settings: string;
    modesTitle: string;
    modesCloseAria: string;
    updateAvailable: string;
    refreshNow: string;
    switchLangTitle: string;
  };
  settings: {
    title: string;
    closeAria: string;
    language: string;
    languageDesc: string;
    sound: string;
    soundDesc: string;
    symbols: string;
    symbolsDesc: string;
    done: string;
  };
  shield: {
    hiddenCode: string;
    newCodeSet: string;
    cracked: string;
    revealed: string;
    setting: string;
    locked: string;
    secret: string;
  };
  legend: {
    exactSpot: string;
    wrongSpot: string;
  };
  tray: {
    title: string;
    hint: (maxKey: number) => string;
    undo: string;
    undoTitle: string;
    clear: string;
    clearTitle: string;
    checkRow: string;
    checkRowTitle: string;
    placePegAria: (name: string, keyHint: string) => string;
  };
  feedback: {
    exactTooltip: string;
    misplacedTooltip: string;
    summaryAria: (exact: number, misplaced: number) => string;
    awaitingAria: string;
  };
  row: {
    listAria: string;
    slotFilledAria: (row: number, slot: number, colorName: string, isActive: boolean) => string;
    slotEmptyAria: (row: number, slot: number) => string;
  };
  outcome: {
    wonTitle: (turns: number) => string;
    lostTitle: string;
    unlockedNext: (levelName: string, colorCount: number) => string;
    wonFinal: string;
    dailyWonSubtitle: (puzzleNumber: number) => string;
    dailyLostSubtitle: (puzzleNumber: number) => string;
    lostSubtitle: string;
    playAgain: string;
    playSolo: string;
    shareResult: string;
    copiedResult: string;
    tryNext: (levelName: string, colorCount: number) => string;
  };
  daily: {
    title: (puzzleNumber: number) => string;
    subtitle: string;
    badgeHeader: (puzzleNumber: number) => string;
    solvedBadge: (turns: number) => string;
    triedBadge: string;
  };
  share: {
    title: string;
    closeAria: string;
    copyText: string;
    instagram: string;
    igSaved: string;
    x: string;
    igHint: string;
  };
  challenge: {
    buttonTitle: string;
    buttonSubtitle: string;
    headerBadge: string;
    modalTitle: string;
    modalSubtitle: string;
    closeAria: string;
    colorPool: string;
    random: string;
    copyLink: string;
    copied: string;
    wonSubtitle: string;
    lostSubtitle: string;
    challengeBack: string;
  };
  difficulty: {
    title: string;
    modalSubtitle: string;
    closeAria: string;
    customBoard: string;
    customSubtitle: string;
    lockedTooltip: string;
    best: (turns: number) => string;
    won: string;
    streak: string;
    bestStreak: (n: number) => string;
    levelSubtitle: (positions: number, colors: number, turns: number) => string;
    levels: Record<string, string>;
  };
  custom: {
    title: string;
    close: string;
    codeLength: string;
    holes: (n: number) => string;
    colorsInTray: string;
    allowedTurns: string;
    repeatColors: string;
    repeatsForced: string;
    startCustom: string;
  };
  rules: {
    title: string;
    closeAria: string;
    intro: (positions: number, colorCount: number, maxAttempts: number, repeatsAllowed: boolean) => string;
    brassLabel: string;
    brassDesc: string;
    ivoryLabel: string;
    ivoryDesc: string;
    footer: (colorCount: number) => string;
    gotIt: string;
  };
  colors: Record<PegColorId, string>;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    docTitle: 'Clevermind — Tactile Code-Breaking Tabletop Game',
    customBoardLabel: 'Custom board',
    header: {
      symbols: 'Symbols',
      symbolsTitle: 'Toggle carved symbols on pegs',
      sound: 'Sound',
      muted: 'Muted',
      muteTitle: 'Mute board audio',
      unmuteTitle: 'Enable board audio',
      rules: 'Rules',
      newBoard: 'New board',
      freshCode: 'Fresh code',
      settings: 'Settings',
      modesTitle: 'Game modes',
      modesCloseAria: 'Close game modes',
      updateAvailable: 'New version available',
      refreshNow: 'Refresh',
      switchLangTitle: 'Switch to Spanish',
    },
    settings: {
      title: 'Settings',
      closeAria: 'Close settings',
      language: 'Language',
      languageDesc: 'Choose interface language',
      sound: 'Board sound',
      soundDesc: 'Wooden peg clicks and shield latch',
      symbols: 'Peg symbols',
      symbolsDesc: 'Carve distinct shapes onto each color',
      done: 'Done',
    },
    shield: {
      hiddenCode: 'Hidden code',
      newCodeSet: 'New code set',
      cracked: 'Cracked',
      revealed: 'Revealed',
      setting: 'Setting',
      locked: 'Locked',
      secret: 'Secret',
    },
    legend: {
      exactSpot: 'Exact spot',
      wrongSpot: 'Right color, wrong spot',
    },
    tray: {
      title: 'Peg tray',
      hint: (maxKey) => `Click, drag, or press keys 1–${maxKey}`,
      undo: 'Undo',
      undoTitle: 'Remove last peg (Backspace)',
      clear: 'Clear',
      clearTitle: 'Clear current row (Escape)',
      checkRow: 'Check row',
      checkRowTitle: 'Check this row (Enter)',
      placePegAria: (name, keyHint) => `Place ${name} peg (shortcut ${keyHint})`,
    },
    feedback: {
      exactTooltip: 'Right color, right spot',
      misplacedTooltip: 'Right color, wrong spot',
      summaryAria: (exact, misplaced) =>
        `${exact} exact, ${misplaced} right color wrong position`,
      awaitingAria: 'Awaiting guess',
    },
    row: {
      listAria: 'Guess rows',
      slotFilledAria: (row, slot, colorName, isActive) =>
        `Row ${row}, slot ${slot}: ${colorName}${isActive ? '. Click to remove' : ''}`,
      slotEmptyAria: (row, slot) => `Row ${row}, slot ${slot}: empty`,
    },
    outcome: {
      wonTitle: (turns) =>
        `Code cracked in ${turns} ${turns === 1 ? 'turn' : 'turns'}`,
      lostTitle: 'Out of turns',
      unlockedNext: (levelName, colorCount) =>
        `You unlocked ${levelName} (${colorCount} colors).`,
      wonFinal: 'Clean deduction across the full board.',
      dailyWonSubtitle: (n) =>
        `Daily #${n} complete. Come back tomorrow for a new code.`,
      dailyLostSubtitle: (n) =>
        `Daily #${n} revealed. A new shared code arrives tomorrow.`,
      lostSubtitle: 'The walnut shield has opened to show the hidden code.',
      playAgain: 'Play again',
      playSolo: 'Play solo',
      shareResult: 'Share result',
      copiedResult: 'Copied!',
      tryNext: (levelName, colorCount) =>
        `Try ${levelName} (${colorCount} colors)`,
    },
    daily: {
      title: (n) => `Daily Puzzle #${n}`,
      subtitle: 'Same 5-color code for everyone today',
      badgeHeader: (n) => `Daily #${n}`,
      solvedBadge: (turns) =>
        `Solved in ${turns} ${turns === 1 ? 'turn' : 'turns'}`,
      triedBadge: 'Played',
    },
    share: {
      title: 'Share result',
      closeAria: 'Close share dialog',
      copyText: 'Copy result',
      instagram: 'Instagram',
      igSaved: 'Story saved',
      x: 'Post on X',
      igHint: 'Instagram creates a 9:16 Story card image without spoiling the colors.',
    },
    challenge: {
      buttonTitle: 'Challenge a friend',
      buttonSubtitle: 'Set a secret 5-peg code and send a link',
      headerBadge: "Friend's challenge",
      modalTitle: 'Challenge a friend',
      modalSubtitle: 'Pick 5 secret pegs and copy a private link to send.',
      closeAria: 'Close challenge builder',
      colorPool: 'Colors available',
      random: 'Random',
      copyLink: 'Copy challenge link',
      copied: 'Link copied!',
      wonSubtitle: "You solved your friend's code. Send one back!",
      lostSubtitle: "Your friend's code held up this time.",
      challengeBack: 'Challenge back',
    },
    difficulty: {
      title: 'Difficulty',
      modalSubtitle: 'Solve each level to unlock more colors',
      closeAria: 'Close difficulty picker',
      customBoard: 'Custom board',
      customSubtitle: 'Pick holes, colors, turns, and repeats',
      lockedTooltip: 'Solve the previous level to unlock',
      best: (turns) => `Best ${turns}`,
      won: 'Won',
      streak: 'Streak',
      bestStreak: (n) => `(best ${n})`,
      levelSubtitle: (positions, colors, turns) =>
        `${positions} holes, ${colors} colors, ${turns} turns`,
      levels: {
        'level-1': 'Apprentice',
        'level-2': 'Artisan',
        'level-3': 'Architect',
        'level-4': 'Scholar',
        'level-5': 'Clevermind',
      },
    },
    custom: {
      title: 'Custom board',
      close: 'Close',
      codeLength: 'Code length',
      holes: (n) => `${n} holes`,
      colorsInTray: 'Colors in tray',
      allowedTurns: 'Allowed turns',
      repeatColors: 'Repeat colors',
      repeatsForced: 'Required when holes exceed colors',
      startCustom: 'Start custom board',
    },
    rules: {
      title: 'How to play Clevermind',
      closeAria: 'Close rules',
      intro: (positions, colorCount, maxAttempts, repeatsAllowed) =>
        `Behind the walnut shield sits a hidden sequence of ${positions} colored pegs chosen from ${colorCount} colors. You have ${maxAttempts} turns to crack it. ${
          repeatsAllowed
            ? 'Colors can repeat.'
            : 'Every peg in the code is a different color.'
        }`,
      brassLabel: 'Brass pin:',
      brassDesc: 'one of your pegs is the right color in the exact right hole.',
      ivoryLabel: 'Ivory pin:',
      ivoryDesc: 'one of your pegs is the right color, but placed in the wrong hole.',
      footer: (colorCount) =>
        `Feedback pins are unordered—they tell you how many pegs matched, not which holes they belong to. Click any peg in your active row to remove it, or use keys 1–${colorCount}, Backspace, and Enter on desktop.`,
      gotIt: 'Got it',
    },
    colors: {
      terracotta: 'Terracotta',
      cobalt: 'Cobalt',
      ochre: 'Ochre',
      sage: 'Jade',
      plum: 'Plum',
      ivory: 'Ivory',
      coral: 'Persimmon',
      charcoal: 'Obsidian',
    },
  },
  es: {
    docTitle: 'Clevermind — Juego de mesa de deducción de códigos',
    customBoardLabel: 'Tablero personalizado',
    header: {
      symbols: 'Símbolos',
      symbolsTitle: 'Mostrar u ocultar símbolos en las fichas',
      sound: 'Sonido',
      muted: 'Silencio',
      muteTitle: 'Silenciar el audio del tablero',
      unmuteTitle: 'Activar el audio del tablero',
      rules: 'Reglas',
      newBoard: 'Nuevo tablero',
      freshCode: 'Nuevo código',
      settings: 'Ajustes',
      modesTitle: 'Modos de juego',
      modesCloseAria: 'Cerrar modos de juego',
      updateAvailable: 'Nueva versión disponible',
      refreshNow: 'Actualizar',
      switchLangTitle: 'Cambiar a inglés',
    },
    settings: {
      title: 'Ajustes',
      closeAria: 'Cerrar ajustes',
      language: 'Idioma',
      languageDesc: 'Elige el idioma de la interfaz',
      sound: 'Sonido del tablero',
      soundDesc: 'Toques de madera y cierre de cubierta',
      symbols: 'Símbolos en fichas',
      symbolsDesc: 'Graba formas distintas en cada color',
      done: 'Listo',
    },
    shield: {
      hiddenCode: 'Código oculto',
      newCodeSet: 'Nuevo código',
      cracked: 'Descifrado',
      revealed: 'Revelado',
      setting: 'Preparando',
      locked: 'Fijado',
      secret: 'Secreto',
    },
    legend: {
      exactSpot: 'Posición exacta',
      wrongSpot: 'Color correcto, otra posición',
    },
    tray: {
      title: 'Bandeja de fichas',
      hint: (maxKey) => `Haz clic, arrastra o pulsa 1–${maxKey}`,
      undo: 'Deshacer',
      undoTitle: 'Quitar última ficha (Retroceso)',
      clear: 'Limpiar',
      clearTitle: 'Vaciar fila actual (Escape)',
      checkRow: 'Comprobar',
      checkRowTitle: 'Comprobar esta fila (Intro)',
      placePegAria: (name, keyHint) => `Colocar ficha ${name} (tecla ${keyHint})`,
    },
    feedback: {
      exactTooltip: 'Color y posición exactos',
      misplacedTooltip: 'Color correcto en otra posición',
      summaryAria: (exact, misplaced) =>
        `${exact} exactas, ${misplaced} de color correcto en otra posición`,
      awaitingAria: 'Esperando jugada',
    },
    row: {
      listAria: 'Filas de intentos',
      slotFilledAria: (row, slot, colorName, isActive) =>
        `Fila ${row}, posición ${slot}: ${colorName}${isActive ? '. Pulsa para quitar' : ''}`,
      slotEmptyAria: (row, slot) => `Fila ${row}, posición ${slot}: vacía`,
    },
    outcome: {
      wonTitle: (turns) =>
        `Código descifrado en ${turns} ${turns === 1 ? 'turno' : 'turnos'}`,
      lostTitle: 'Sin turnos restantes',
      unlockedNext: (levelName, colorCount) =>
        `Has desbloqueado ${levelName} (${colorCount} colores).`,
      wonFinal: 'Deducción impecable en el tablero completo.',
      dailyWonSubtitle: (n) =>
        `Diario #${n} completado. Mañana habrá un código nuevo.`,
      dailyLostSubtitle: (n) =>
        `Diario #${n} revelado. Mañana llega un nuevo código compartido.`,
      lostSubtitle: 'La cubierta de nogal se ha abierto para mostrar el código oculto.',
      playAgain: 'Jugar de nuevo',
      playSolo: 'Modo libre',
      shareResult: 'Compartir resultado',
      copiedResult: '¡Copiado!',
      tryNext: (levelName, colorCount) =>
        `Probar ${levelName} (${colorCount} colores)`,
    },
    daily: {
      title: (n) => `Reto Diario #${n}`,
      subtitle: 'El mismo código de 5 colores para todos hoy',
      badgeHeader: (n) => `Diario #${n}`,
      solvedBadge: (turns) =>
        `En ${turns} ${turns === 1 ? 'turno' : 'turnos'}`,
      triedBadge: 'Jugado',
    },
    share: {
      title: 'Compartir resultado',
      closeAria: 'Cerrar ventana para compartir',
      copyText: 'Copiar resultado',
      instagram: 'Instagram',
      igSaved: 'Guardada',
      x: 'Publicar en X',
      igHint: 'Instagram genera una imagen 9:16 para tus Stories sin revelar los colores.',
    },
    challenge: {
      buttonTitle: 'Retar a un amigo',
      buttonSubtitle: 'Crea un código secreto de 5 fichas y envía el enlace',
      headerBadge: 'Reto de un amigo',
      modalTitle: 'Retar a un amigo',
      modalSubtitle: 'Elige 5 fichas secretas y copia el enlace para enviarlo.',
      closeAria: 'Cerrar creador de retos',
      colorPool: 'Colores disponibles',
      random: 'Aleatorio',
      copyLink: 'Copiar enlace del reto',
      copied: '¡Enlace copiado!',
      wonSubtitle: '¡Resolviste el código de tu amigo! Envíale uno de vuelta.',
      lostSubtitle: 'El código de tu amigo resistió esta vez.',
      challengeBack: 'Devolver el reto',
    },
    difficulty: {
      title: 'Dificultad',
      modalSubtitle: 'Resuelve cada nivel para desbloquear más colores',
      closeAria: 'Cerrar selector de dificultad',
      customBoard: 'Tablero personalizado',
      customSubtitle: 'Elige posiciones, colores, turnos y repeticiones',
      lockedTooltip: 'Resuelve el nivel anterior para desbloquear',
      best: (turns) => `Mejor ${turns}`,
      won: 'Ganadas',
      streak: 'Racha',
      bestStreak: (n) => `(mejor ${n})`,
      levelSubtitle: (positions, colors, turns) =>
        `${positions} posiciones, ${colors} colores, ${turns} turnos`,
      levels: {
        'level-1': 'Aprendiz',
        'level-2': 'Artesano',
        'level-3': 'Arquitecto',
        'level-4': 'Erudito',
        'level-5': 'Clevermind',
      },
    },
    custom: {
      title: 'Tablero personalizado',
      close: 'Cerrar',
      codeLength: 'Longitud del código',
      holes: (n) => `${n} posiciones`,
      colorsInTray: 'Colores en bandeja',
      allowedTurns: 'Turnos permitidos',
      repeatColors: 'Repetir colores',
      repeatsForced: 'Obligatorio cuando hay más posiciones que colores',
      startCustom: 'Iniciar tablero personalizado',
    },
    rules: {
      title: 'Cómo jugar a Clevermind',
      closeAria: 'Cerrar reglas',
      intro: (positions, colorCount, maxAttempts, repeatsAllowed) =>
        `Tras la cubierta de nogal se esconde una combinación secreta de ${positions} fichas elegidas entre ${colorCount} colores. Tienes ${maxAttempts} turnos para descifrarla. ${
          repeatsAllowed
            ? 'Los colores pueden repetirse.'
            : 'Cada ficha del código es de un color distinto.'
        }`,
      brassLabel: 'Clavija dorada:',
      brassDesc: 'una ficha tiene el color correcto en la posición exacta.',
      ivoryLabel: 'Clavija marfil:',
      ivoryDesc: 'una ficha tiene un color del código, pero en otra posición.',
      footer: (colorCount) =>
        `Las clavijas de pista no siguen orden: indican cuántas fichas coinciden, no cuáles. Pulsa cualquier ficha de tu fila activa para quitarla, o usa las teclas 1–${colorCount}, Retroceso e Intro en escritorio.`,
      gotIt: 'Entendido',
    },
    colors: {
      terracotta: 'Terracota',
      cobalt: 'Cobalto',
      ochre: 'Ocre',
      sage: 'Jade',
      plum: 'Ciruela',
      ivory: 'Marfil',
      coral: 'Coral',
      charcoal: 'Obsidiana',
    },
  },
};
