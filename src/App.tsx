import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Layers,
  RefreshCw,
  Send,
  Settings,
  Share2,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import { trackEvent } from './analytics/umami';
import { tactileAudio } from './audio/tactileAudio';
import { ChallengeModal } from './components/ChallengeModal';
import { CodeShield } from './components/CodeShield';
import { ColorTray, type ActiveDrag } from './components/ColorTray';
import { CustomBoardModal } from './components/CustomBoardModal';
import { DifficultyModal } from './components/DifficultyModal';
import { GuessRow } from './components/GuessRow';
import { ModesModal } from './components/ModesModal';
import { Peg } from './components/Peg';
import { RulesModal } from './components/RulesModal';
import { SettingsModal } from './components/SettingsModal';
import { ShareModal } from './components/ShareModal';
import {
  challengeToConfig,
  decodeChallenge,
  type ChallengePayload,
} from './engine/challenge';
import { getPalette } from './engine/colors';
import {
  DAILY_CONFIG,
  getDailyPuzzleNumber,
  getDailySecretCode,
  getTodayDateKey,
  loadDailyProgress,
  saveDailyProgress,
  type DailyProgress,
} from './engine/daily';
import { evaluateGuess, generateSecretCode } from './engine/evaluator';
import { LEVELS, levelToConfig } from './engine/levels';
import { loadStats, recordGameOutcome } from './engine/storage';
import { useVersionCheck } from './hooks/useVersionCheck';
import {
  loadInitialLocale,
  saveLocale,
  TRANSLATIONS,
  type Locale,
} from './i18n/translations';
import type {
  GameConfig,
  GameStatus,
  GuessEntry,
  PegColorId,
  StatsData,
} from './engine/types';

const RULES_SEEN_KEY = 'clevermind.rulesSeen.v1';

function hasSeenRules(): boolean {
  try {
    return window.localStorage.getItem(RULES_SEEN_KEY) === '1';
  } catch {
    return true;
  }
}

function markRulesSeen(): void {
  try {
    window.localStorage.setItem(RULES_SEEN_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

function readChallengeFromUrl(): ChallengePayload | null {
  if (typeof window === 'undefined') return null;
  const token = new URLSearchParams(window.location.search).get('c');
  return token ? decodeChallenge(token) : null;
}

function clearChallengeFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (url.searchParams.has('c')) {
    url.searchParams.delete('c');
    window.history.replaceState(null, '', url.toString());
  }
}

function createEmptyRow(positions: number): Array<PegColorId | null> {
  return Array.from({ length: positions }, () => null);
}

export function App() {
  const [initialChallenge] = useState<ChallengePayload | null>(() =>
    readChallengeFromUrl()
  );
  const [todayKey] = useState<string>(() => getTodayDateKey());
  const dailyPuzzleNumber = useMemo(() => getDailyPuzzleNumber(todayKey), [todayKey]);
  const [dailyProgress, setDailyProgress] = useState<DailyProgress | null>(() =>
    loadDailyProgress(getTodayDateKey())
  );
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [challengeOpen, setChallengeOpen] = useState<boolean>(false);
  const [difficultyOpen, setDifficultyOpen] = useState<boolean>(false);
  const [modesOpen, setModesOpen] = useState<boolean>(false);
  const [updateDismissed, setUpdateDismissed] = useState<boolean>(false);
  const updateAvailable = useVersionCheck();

  const [stats, setStats] = useState<StatsData>(() => loadStats());
  const [config, setConfig] = useState<GameConfig>(() =>
    initialChallenge ? challengeToConfig(initialChallenge) : levelToConfig(LEVELS[0])
  );
  const [secret, setSecret] = useState<PegColorId[]>(() =>
    initialChallenge
      ? initialChallenge.secret
      : generateSecretCode(levelToConfig(LEVELS[0]))
  );
  const [previousSecret, setPreviousSecret] = useState<PegColorId[] | null>(null);
  const [wasRevealed, setWasRevealed] = useState<boolean>(false);
  const [history, setHistory] = useState<GuessEntry[]>([]);
  const [currentGuess, setCurrentGuess] = useState<Array<PegColorId | null>>(() =>
    createEmptyRow(initialChallenge ? initialChallenge.positions : LEVELS[0].positions)
  );
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [status, setStatus] = useState<GameStatus>('playing');

  const [locale, setLocale] = useState<Locale>(() => loadInitialLocale());
  const t = TRANSLATIONS[locale];

  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [showSymbols, setShowSymbols] = useState<boolean>(false);
  const [rulesOpen, setRulesOpen] = useState<boolean>(() => !hasSeenRules());
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [customOpen, setCustomOpen] = useState<boolean>(false);
  const [resetPulse, setResetPulse] = useState<number>(0);
  const [justReset, setJustReset] = useState<boolean>(false);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [trackedInputThisGame, setTrackedInputThisGame] = useState<boolean>(false);
  const floatingPegRef = useRef<HTMLDivElement>(null);
  const dropSlotCentersRef = useRef<Array<{ idx: number; cx: number; cy: number }>>([]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.docTitle;
  }, [locale, t.docTitle]);

  const handleSelectLocale = (next: Locale) => {
    setLocale(next);
    saveLocale(next);
  };

  const isDaily = config.levelId === 'daily';
  const isChallenge = config.levelId === 'challenge';
  const isCustom = !isDaily && !isChallenge && !config.levelId;
  const anyModalOpen =
    rulesOpen ||
    settingsOpen ||
    shareOpen ||
    challengeOpen ||
    difficultyOpen ||
    customOpen ||
    modesOpen;
  const palette = useMemo(() => getPalette(config.colorCount), [config.colorCount]);
  const activeLevel = useMemo(
    () => LEVELS.find((l) => l.id === config.levelId) ?? null,
    [config.levelId]
  );

  const startDailyGame = useCallback(() => {
    clearChallengeFromUrl();
    const saved = loadDailyProgress(todayKey);
    const dailySecret = getDailySecretCode(todayKey);
    setPreviousSecret(secret);
    setWasRevealed(status !== 'playing');
    setConfig(DAILY_CONFIG);
    setSecret(dailySecret);
    setHistory(saved?.history ?? []);
    setCurrentGuess(createEmptyRow(DAILY_CONFIG.positions));
    setSelectedSlot(0);
    setStatus(saved?.status ?? 'playing');
    setTrackedInputThisGame(false);
    setShareOpen(false);
    if (!saved || saved.status === 'playing') {
      setResetPulse((n) => n + 1);
      setJustReset(true);
    }
  }, [todayKey, secret, status]);

  const startNewGame = useCallback(
    (nextConfig: GameConfig) => {
      clearChallengeFromUrl();
      setPreviousSecret(secret);
      setWasRevealed(status !== 'playing');
      setConfig(nextConfig);
      setSecret(generateSecretCode(nextConfig));
      setHistory([]);
      setCurrentGuess(createEmptyRow(nextConfig.positions));
      setSelectedSlot(0);
      setStatus('playing');
      setTrackedInputThisGame(false);
      setResetPulse((n) => n + 1);
      setJustReset(true);
    },
    [secret, status]
  );

  useEffect(() => {
    if (!justReset) return;
    const timer = window.setTimeout(() => setJustReset(false), 1250);
    return () => window.clearTimeout(timer);
  }, [justReset, resetPulse]);

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      tactileAudio.setEnabled(next);
      return next;
    });
  };

  const findNextEmptySlot = useCallback(
    (row: Array<PegColorId | null>, fromIndex: number) => {
      for (let i = fromIndex; i < row.length; i++) {
        if (row[i] === null) return i;
      }
      for (let i = 0; i < fromIndex; i++) {
        if (row[i] === null) return i;
      }
      return Math.min(fromIndex, row.length - 1);
    },
    []
  );

  const trackFirstInput = useCallback(
    (method: 'tap' | 'drag' | 'keyboard') => {
      if (trackedInputThisGame) return;
      setTrackedInputThisGame(true);
      trackEvent('input_method', { method });
    },
    [trackedInputThisGame]
  );

  const handlePickColor = useCallback(
    (colorId: PegColorId, method: 'tap' | 'keyboard' = 'tap') => {
      if (anyModalOpen) return;
      if (status !== 'playing') return;
      trackFirstInput(method);

      setCurrentGuess((prev) => {
        const next = [...prev];
        const target =
          next[selectedSlot] === null
            ? selectedSlot
            : next.findIndex((c) => c === null);
        const indexToFill = target === -1 ? selectedSlot : target;
        next[indexToFill] = colorId;
        const nextSlot = findNextEmptySlot(next, (indexToFill + 1) % next.length);
        setSelectedSlot(nextSlot);
        tactileAudio.playPegPlace(palette.findIndex((p) => p.id === colorId));
        return next;
      });
    },
    [anyModalOpen, status, selectedSlot, findNextEmptySlot, palette, trackFirstInput]
  );

  const handleSlotDrop = useCallback(
    (slotIndex: number, colorId: PegColorId) => {
      if (anyModalOpen) return;
      if (status !== 'playing') return;
      if (!palette.some((p) => p.id === colorId)) return;
      trackFirstInput('drag');

      setCurrentGuess((prev) => {
        const next = [...prev];
        next[slotIndex] = colorId;
        setSelectedSlot(findNextEmptySlot(next, (slotIndex + 1) % next.length));
        tactileAudio.playPegPlace(palette.findIndex((p) => p.id === colorId));
        return next;
      });
    },
    [anyModalOpen, status, palette, findNextEmptySlot, trackFirstInput]
  );

  const snapshotDropSlots = useCallback(() => {
    const slots = document.querySelectorAll<HTMLElement>('[data-drop-slot]');
    const centers: Array<{ idx: number; cx: number; cy: number }> = [];
    slots.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const idx = Number(el.getAttribute('data-drop-slot'));
      if (!Number.isNaN(idx)) {
        centers.push({
          idx,
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
        });
      }
    });
    dropSlotCentersRef.current = centers;
  }, []);

  const findDropSlotAtPoint = useCallback((x: number, y: number, isTouch: boolean): number | null => {
    if (x < 0 || y < 0) return null;
    const centers = dropSlotCentersRef.current;
    if (centers.length === 0) return null;

    const maxRadius = isTouch ? 44 : 32;
    const probePoints = isTouch
      ? [
          { px: x, py: y - 28 },
          { px: x, py: y },
        ]
      : [{ px: x, py: y }];

    for (const { px, py } of probePoints) {
      let bestSlot: number | null = null;
      let bestDist = maxRadius;

      for (let i = 0; i < centers.length; i++) {
        const c = centers[i];
        const dist = Math.hypot(px - c.cx, py - c.cy);
        if (dist <= bestDist) {
          bestDist = dist;
          bestSlot = c.idx;
        }
      }

      if (bestSlot !== null) return bestSlot;
    }

    return null;
  }, []);

  const handleDragStart = useCallback(
    (drag: ActiveDrag) => {
      snapshotDropSlots();
      setActiveDrag(drag);
      setHoveredSlot(findDropSlotAtPoint(drag.x, drag.y, drag.isTouch));
    },
    [snapshotDropSlots, findDropSlotAtPoint]
  );

  const handleDragMove = useCallback(
    (x: number, y: number, isTouch: boolean) => {
      // Update GPU transform directly on the DOM node — zero React re-renders per frame!
      const el = floatingPegRef.current;
      if (el) {
        const ty = isTouch ? y - 28 : y;
        el.style.transform = `translate3d(${x}px, ${ty}px, 0) translate(-50%, -50%) scale(1.14)`;
      }
      const nextSlot = findDropSlotAtPoint(x, y, isTouch);
      setHoveredSlot((prev) => (prev === nextSlot ? prev : nextSlot));
    },
    [findDropSlotAtPoint]
  );

  const handleDragEnd = useCallback(
    (
      colorId: PegColorId,
      x: number,
      y: number,
      isTouch: boolean,
      sourceSlot?: number
    ) => {
      const targetSlot = findDropSlotAtPoint(x, y, isTouch);
      dropSlotCentersRef.current = [];
      setActiveDrag(null);
      setHoveredSlot(null);

      // Dragging an already-placed peg from the active row
      if (sourceSlot !== undefined) {
        if (targetSlot === null) {
          // Dragged off the row -> remove peg
          setCurrentGuess((prev) => {
            const next = [...prev];
            next[sourceSlot] = null;
            setSelectedSlot(sourceSlot);
            tactileAudio.playPegRemove();
            return next;
          });
        } else if (targetSlot !== sourceSlot) {
          // Dropped onto another socket -> swap / move
          trackFirstInput('drag');
          setCurrentGuess((prev) => {
            const next = [...prev];
            const displaced = next[targetSlot];
            next[targetSlot] = next[sourceSlot];
            next[sourceSlot] = displaced;
            setSelectedSlot(findNextEmptySlot(next, (targetSlot + 1) % next.length));
            tactileAudio.playPegPlace(palette.findIndex((p) => p.id === colorId));
            return next;
          });
        }
        return;
      }

      // Dragging a fresh peg from the tray
      if (targetSlot !== null) {
        handleSlotDrop(targetSlot, colorId);
      }
    },
    [findDropSlotAtPoint, handleSlotDrop, findNextEmptySlot, palette, trackFirstInput]
  );

  const handleSlotClick = useCallback(
    (slotIndex: number) => {
      if (rulesOpen || settingsOpen) return;
      if (status !== 'playing') return;

      setCurrentGuess((prev) => {
        if (prev[slotIndex] !== null) {
          const next = [...prev];
          next[slotIndex] = null;
          setSelectedSlot(slotIndex);
          tactileAudio.playPegRemove();
          return next;
        }
        setSelectedSlot(slotIndex);
        return prev;
      });
    },
    [status]
  );

  const handleUndo = useCallback(() => {
    if (status !== 'playing') return;

    setCurrentGuess((prev) => {
      const lastFilled = [...prev].map((v, i) => (v !== null ? i : -1)).filter((i) => i >= 0);
      if (lastFilled.length === 0) return prev;
      const idx = lastFilled[lastFilled.length - 1];
      const next = [...prev];
      next[idx] = null;
      setSelectedSlot(idx);
      tactileAudio.playPegRemove();
      return next;
    });
  }, [status]);

  const handleClear = useCallback(() => {
    if (status !== 'playing') return;
    setCurrentGuess(createEmptyRow(config.positions));
    setSelectedSlot(0);
    tactileAudio.playPegRemove();
  }, [status, config.positions]);

  const canCheck =
    status === 'playing' && currentGuess.every((peg) => peg !== null);
  const canUndo = currentGuess.some((peg) => peg !== null);

  const handleCheckRow = useCallback(() => {
    if (!canCheck) return;
    const finalizedGuess = currentGuess as PegColorId[];
    const feedback = evaluateGuess(secret, finalizedGuess);
    const nextHistory = [...history, { guess: finalizedGuess, feedback }];
    setHistory(nextHistory);

    const won = feedback.exact === config.positions;
    const lost = !won && nextHistory.length >= config.maxAttempts;
    const nextStatus: GameStatus = won ? 'won' : lost ? 'lost' : 'playing';

    if (config.levelId === 'daily') {
      const nextDaily: DailyProgress = {
        dateKey: todayKey,
        history: nextHistory,
        status: nextStatus,
      };
      saveDailyProgress(nextDaily);
      setDailyProgress(nextDaily);
    }

    if (won) {
      setStatus('won');
      tactileAudio.playWin();
      trackEvent(
        config.levelId === 'daily'
          ? 'daily_won'
          : config.levelId === 'challenge'
            ? 'challenge_completed'
            : 'game_won',
        {
          level: config.levelId ?? 'custom',
          colors: config.colorCount,
          turns: nextHistory.length,
          won: true,
        }
      );
      setStats((prev) =>
        recordGameOutcome(prev, {
          won: true,
          attemptsUsed: nextHistory.length,
          levelId: config.levelId,
        })
      );
    } else if (lost) {
      setStatus('lost');
      tactileAudio.playLoss();
      trackEvent(
        config.levelId === 'daily'
          ? 'daily_lost'
          : config.levelId === 'challenge'
            ? 'challenge_completed'
            : 'game_lost',
        {
          level: config.levelId ?? 'custom',
          colors: config.colorCount,
          turns: nextHistory.length,
          won: false,
        }
      );
      setStats((prev) =>
        recordGameOutcome(prev, {
          won: false,
          attemptsUsed: nextHistory.length,
          levelId: config.levelId,
        })
      );
    } else {
      tactileAudio.playSubmit();
      setCurrentGuess(createEmptyRow(config.positions));
      setSelectedSlot(0);
    }
  }, [canCheck, currentGuess, secret, history, config, todayKey]);

  // Keyboard shortcuts: 1-8 pick color, Backspace undo, Escape clear, Enter check
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (anyModalOpen) return;
      if (status !== 'playing') return;

      const digit = Number(e.key);
      if (digit >= 1 && digit <= palette.length) {
        e.preventDefault();
        handlePickColor(palette[digit - 1].id, 'keyboard');
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
        return;
      }
      if (e.key === 'Enter' && canCheck) {
        e.preventDefault();
        handleCheckRow();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, status, palette, handlePickColor, handleUndo, handleClear, handleCheckRow, canCheck]);

  const nextLevel =
    activeLevel && activeLevel.index + 1 < LEVELS.length
      ? LEVELS[activeLevel.index + 1]
      : null;

  const nextLevelName = nextLevel
    ? t.difficulty.levels[nextLevel.id] ?? nextLevel.name
    : '';

  const outcomeCard = status !== 'playing' && (
    <motion.section
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24 }}
      className="tray-panel rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#2A1F17]">
            {status === 'won'
              ? t.outcome.wonTitle(history.length)
              : t.outcome.lostTitle}
          </h2>
          <p className="text-sm text-[#665445] mt-0.5">
            {isDaily
              ? status === 'won'
                ? t.outcome.dailyWonSubtitle(dailyPuzzleNumber)
                : t.outcome.dailyLostSubtitle(dailyPuzzleNumber)
              : isChallenge
                ? status === 'won'
                  ? t.challenge.wonSubtitle
                  : t.challenge.lostSubtitle
                : status === 'won'
                  ? nextLevel
                    ? t.outcome.unlockedNext(nextLevelName, nextLevel.colorCount)
                    : t.outcome.wonFinal
                  : t.outcome.lostSubtitle}
          </p>
        </div>
        {status === 'won' && (
          <span className="p-2 rounded-xl bg-[#C49A57]/20 text-[#8C6830]">
            <Trophy className="w-5 h-5" />
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {isDaily && (
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="brass-button inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation"
          >
            <Share2 className="w-4 h-4" />
            <span>{t.outcome.shareResult}</span>
          </button>
        )}

        {isChallenge && (
          <button
            type="button"
            onClick={() => setChallengeOpen(true)}
            className="brass-button inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation"
          >
            <Send className="w-4 h-4" />
            <span>{t.challenge.challengeBack}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            startNewGame(isDaily || isChallenge ? levelToConfig(LEVELS[0]) : config)
          }
          className={`${
            isDaily || isChallenge
              ? 'bg-[#523624] text-[#F4EDE0] hover:bg-[#644430] transition-colors'
              : 'brass-button'
          } px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer touch-manipulation`}
        >
          {isDaily || isChallenge ? t.outcome.playSolo : t.outcome.playAgain}
        </button>
        {!isDaily && !isChallenge && status === 'won' && nextLevel && (
          <button
            type="button"
            onClick={() => startNewGame(levelToConfig(nextLevel))}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#523624] text-[#F4EDE0] hover:bg-[#644430] transition-colors cursor-pointer touch-manipulation"
          >
            {t.outcome.tryNext(nextLevelName, nextLevel.colorCount)}
          </button>
        )}
      </div>
    </motion.section>
  );

  const currentModeLabel = isDaily
    ? t.daily.badgeHeader(dailyPuzzleNumber)
    : isChallenge
      ? t.challenge.headerBadge
      : activeLevel
        ? t.difficulty.levels[activeLevel.id] ?? activeLevel.name
        : t.customBoardLabel;

  const renderModesBanners = (onPicked?: () => void) => (
    <div className="flex flex-col gap-2">
      {/* 1. Daily Puzzle */}
      <button
        type="button"
        onClick={() => {
          onPicked?.();
          trackEvent('level_selected', {
            level: 'daily',
            colors: DAILY_CONFIG.colorCount,
          });
          startDailyGame();
        }}
        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer touch-manipulation ${
          isDaily
            ? 'bg-[#523624] text-[#F4EDE0] ring-1 ring-[#C49A57]/60'
            : 'bg-[#E5D4B5]/70 hover:bg-[#DEC8A0]/80 text-[#2A1F17] ring-1 ring-[#C49A57]/35'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <CalendarDays
            className={`w-4 h-4 shrink-0 ${
              isDaily ? 'text-[#E2C38B]' : 'text-[#8C6830]'
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold leading-tight">
              {t.daily.title(dailyPuzzleNumber)}
            </div>
            <div
              className={`text-xs mt-0.5 leading-snug ${
                isDaily ? 'text-[#DFCBB5]' : 'text-[#665445]'
              }`}
            >
              {dailyProgress && dailyProgress.status !== 'playing'
                ? dailyProgress.status === 'won'
                  ? t.daily.solvedBadge(dailyProgress.history.length)
                  : t.daily.triedBadge
                : t.daily.subtitle}
            </div>
          </div>
        </div>

        {dailyProgress && dailyProgress.status === 'won' ? (
          <Check
            className={`w-4 h-4 shrink-0 stroke-[2.4] ${
              isDaily ? 'text-[#E2C38B]' : 'text-[#8C6830]'
            }`}
          />
        ) : (
          <ChevronRight
            className={`w-4 h-4 shrink-0 ${
              isDaily ? 'text-[#DFCBB5]' : 'text-[#8A7A6B]'
            }`}
          />
        )}
      </button>

      {/* 2. Challenge a Friend */}
      <button
        type="button"
        onClick={() => {
          onPicked?.();
          setChallengeOpen(true);
        }}
        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer touch-manipulation ${
          isChallenge
            ? 'bg-[#523624] text-[#F4EDE0]'
            : 'bg-[#E9DFCE]/75 hover:bg-[#E1D4BE] text-[#2A1F17]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Send
            className={`w-4 h-4 shrink-0 ${
              isChallenge ? 'text-[#E2C38B]' : 'text-[#8C6830]'
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold leading-tight">
              {t.challenge.buttonTitle}
            </div>
            <div
              className={`text-xs mt-0.5 leading-snug ${
                isChallenge ? 'text-[#DFCBB5]' : 'text-[#665445]'
              }`}
            >
              {t.challenge.buttonSubtitle}
            </div>
          </div>
        </div>
        <ChevronRight
          className={`w-4 h-4 shrink-0 ${
            isChallenge ? 'text-[#DFCBB5]' : 'text-[#8A7A6B]'
          }`}
        />
      </button>

      {/* 3. Difficulty selector (opens popup) */}
      <button
        type="button"
        onClick={() => {
          onPicked?.();
          setDifficultyOpen(true);
        }}
        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer touch-manipulation ${
          activeLevel
            ? 'bg-[#523624] text-[#F4EDE0]'
            : 'bg-[#E9DFCE]/75 hover:bg-[#E1D4BE] text-[#2A1F17]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Layers
            className={`w-4 h-4 shrink-0 ${
              activeLevel ? 'text-[#E2C38B]' : 'text-[#8C6830]'
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold leading-tight">
              {t.difficulty.title}
              {activeLevel
                ? `: ${t.difficulty.levels[activeLevel.id] ?? activeLevel.name}`
                : ''}
            </div>
            <div
              className={`text-xs mt-0.5 leading-snug ${
                activeLevel ? 'text-[#DFCBB5]' : 'text-[#665445]'
              }`}
            >
              {activeLevel
                ? t.difficulty.levelSubtitle(
                    activeLevel.positions,
                    activeLevel.colorCount,
                    activeLevel.maxAttempts
                  )
                : t.difficulty.modalSubtitle}
            </div>
          </div>
        </div>
        <ChevronRight
          className={`w-4 h-4 shrink-0 ${
            activeLevel ? 'text-[#DFCBB5]' : 'text-[#8A7A6B]'
          }`}
        />
      </button>

      {/* 4. Custom Board (opens popup) */}
      <button
        type="button"
        onClick={() => {
          onPicked?.();
          setCustomOpen(true);
        }}
        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer touch-manipulation ${
          isCustom
            ? 'bg-[#523624] text-[#F4EDE0]'
            : 'bg-[#E9DFCE]/75 hover:bg-[#E1D4BE] text-[#2A1F17]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <SlidersHorizontal
            className={`w-4 h-4 shrink-0 ${
              isCustom ? 'text-[#E2C38B]' : 'text-[#8C6830]'
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold leading-tight">
              {t.difficulty.customBoard}
            </div>
            <div
              className={`text-xs mt-0.5 leading-snug ${
                isCustom ? 'text-[#DFCBB5]' : 'text-[#665445]'
              }`}
            >
              {isCustom
                ? t.difficulty.levelSubtitle(
                    config.positions,
                    config.colorCount,
                    config.maxAttempts
                  )
                : t.difficulty.customSubtitle}
            </div>
          </div>
        </div>
        <ChevronRight
          className={`w-4 h-4 shrink-0 ${
            isCustom ? 'text-[#DFCBB5]' : 'text-[#8A7A6B]'
          }`}
        />
      </button>

      {/* Quiet footer stats strip */}
      {stats.gamesPlayed > 0 && (
        <div className="pt-2.5 mt-1 border-t border-[#523624]/10 flex items-center justify-between text-xs text-[#665445]">
          <span>
            {t.difficulty.won}{' '}
            <strong className="font-mono tabular-nums text-[#2A1F17]">
              {stats.gamesWon}/{stats.gamesPlayed}
            </strong>
          </span>
          <span>
            {t.difficulty.streak}{' '}
            <strong className="font-mono tabular-nums text-[#2A1F17]">
              {stats.currentStreak}
            </strong>
            {stats.bestStreak > 1 && (
              <span> {t.difficulty.bestStreak(stats.bestStreak)}</span>
            )}
          </span>
        </div>
      )}
    </div>
  );

  return (
    <div className="desk-surface min-h-dvh text-[#2A1F17] flex flex-col">
      {/* Quiet single-row tabletop header */}
      <header className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3.5 sm:pt-5 pb-2.5 sm:pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#2A1F17] shrink-0">
            Clevermind
          </h1>
          {/* Mobile: 1-tap mode switcher pill */}
          <button
            type="button"
            onClick={() => setModesOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={modesOpen}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#E6DCCB] text-[#3D2E23] hover:bg-[#DDD0BA] transition-colors cursor-pointer touch-manipulation truncate max-w-[140px]"
          >
            <span className="truncate">{currentModeLabel}</span>
            <ChevronDown className="w-3 h-3 shrink-0" />
          </button>
          {/* Desktop: quiet mode label */}
          <span className="hidden lg:inline text-sm text-[#665445] truncate">
            {currentModeLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={rulesOpen}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium bg-[#E6DCCB] text-[#3D2E23] hover:bg-[#DDD0BA] transition-colors cursor-pointer touch-manipulation"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.header.rules}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (status === 'playing' && history.length > 0) {
                trackEvent('game_abandoned', {
                  level: config.levelId ?? 'custom',
                  turnsPlayed: history.length,
                });
              }
              startNewGame(isDaily || isChallenge ? levelToConfig(LEVELS[0]) : config);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer touch-manipulation ${
              justReset
                ? 'bg-[#523624] text-[#F0D39A]'
                : 'bg-[#E6DCCB] text-[#3D2E23] hover:bg-[#DDD0BA]'
            }`}
            title={t.header.newBoard}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                justReset ? 'rotate-180' : ''
              }`}
            />
            <span className="hidden sm:inline">
              {justReset ? t.header.freshCode : t.header.newBoard}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            aria-label={t.header.settings}
            title={t.header.settings}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium bg-[#E6DCCB] text-[#3D2E23] hover:bg-[#DDD0BA] transition-colors cursor-pointer touch-manipulation"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.header.settings}</span>
          </button>
        </div>
      </header>

      {/* Quiet update-available banner when a newer build deploys */}
      <AnimatePresence>
        {updateAvailable && !updateDismissed && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="w-full max-w-5xl mx-auto px-3 sm:px-6 pb-2"
          >
            <div className="tray-panel rounded-xl px-3.5 py-2 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="font-medium text-[#2A1F17]">
                {t.header.updateAvailable}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="brass-button px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer touch-manipulation"
                >
                  {t.header.refreshNow}
                </button>
                <button
                  type="button"
                  onClick={() => setUpdateDismissed(true)}
                  aria-label="Dismiss"
                  className="px-1.5 py-1 text-[#665445] hover:text-[#2A1F17] cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main tabletop spread */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 pb-6 lg:pb-8 pt-1.5 sm:pt-2 grid grid-cols-1 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] gap-5 lg:gap-8 items-start justify-center">
        {/* Mobile outcome banner above board only when game ends */}
        {status !== 'playing' && (
          <div className="lg:hidden w-full max-w-[440px] mx-auto">
            <AnimatePresence>{outcomeCard}</AnimatePresence>
          </div>
        )}

        {/* Left: The Walnut Board */}
        <div className="walnut-board rounded-[20px] sm:rounded-[22px] p-3 sm:p-4 flex flex-col gap-2.5 sm:gap-3 w-full max-w-[440px] mx-auto lg:mx-0">
          {/* Physical sliding shield */}
          <CodeShield
            secret={secret}
            previousSecret={previousSecret}
            wasRevealed={wasRevealed}
            status={status}
            showSymbols={showSymbols}
            resetPulse={resetPulse}
            t={t}
          />

          {/* Subtle engraved brass divider */}
          <div className="h-[1px] mx-2 bg-gradient-to-r from-transparent via-[#C49A57]/35 to-transparent" />

          {/* Guess rows */}
          <div className="flex flex-col gap-1" role="list" aria-label={t.row.listAria}>
            {Array.from({ length: config.maxAttempts }).map((_, rowIdx) => {
              const entry = history[rowIdx];
              const isActive = status === 'playing' && rowIdx === history.length;
              const isWinningRow =
                status === 'won' && rowIdx === history.length - 1;
              const pegs = entry
                ? entry.guess
                : isActive
                  ? currentGuess
                  : createEmptyRow(config.positions);

              return (
                <div key={rowIdx} role="listitem">
                  <GuessRow
                    rowNumber={rowIdx + 1}
                    positions={config.positions}
                    pegs={pegs}
                    feedback={entry?.feedback}
                    isActive={isActive}
                    isWinningRow={isWinningRow}
                    selectedSlot={selectedSlot}
                    hoveredSlot={isActive ? hoveredSlot : null}
                    draggingFromSlot={
                      isActive ? (activeDrag?.sourceSlot ?? null) : null
                    }
                    showSymbols={showSymbols}
                    t={t}
                    onSlotClick={handleSlotClick}
                    onSlotDragStart={handleDragStart}
                    onSlotDragMove={handleDragMove}
                    onSlotDragEnd={handleDragEnd}
                  />
                </div>
              );
            })}
          </div>
          {/* Quiet key-pin legend along the lower board edge */}
          <div className="pt-1.5 px-3 flex items-center justify-between text-[11px] text-[#DFCCB7]/85">
            <span className="inline-flex items-center gap-1.5">
              <span className="key-peg-exact w-2.5 h-2.5 rounded-full inline-block" />
              {t.legend.exactSpot}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="key-peg-misplaced w-2.5 h-2.5 rounded-full inline-block" />
              {t.legend.wrongSpot}
            </span>
          </div>
        </div>

        {/* Right: Ceramic Peg Tray (desktop), Outcome Banner, Progression & Custom */}
        <div className="flex flex-col gap-5 w-full max-w-[440px] lg:max-w-none mx-auto">
          {/* Desktop Win / Loss Tabletop Outcome Card — only rendered when game ends so Peg tray aligns flush with board top */}
          {status !== 'playing' && (
            <div className="hidden lg:block">
              <AnimatePresence>{outcomeCard}</AnimatePresence>
            </div>
          )}

          {/* Desktop Ceramic Peg Tray */}
          <div className="hidden lg:block">
            <ColorTray
              palette={palette}
              showSymbols={showSymbols}
              canUndo={canUndo}
              canCheck={canCheck}
              disabled={status !== 'playing'}
              t={t}
              onPickColor={handlePickColor}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
              onUndo={handleUndo}
              onClear={handleClear}
              onCheck={handleCheckRow}
            />
          </div>

          {/* Clean 4-banner Game Modes panel */}
          <section
            aria-label={t.header.modesTitle}
            className="tray-panel rounded-2xl p-4 sm:p-5"
          >
            {renderModesBanners()}
          </section>
        </div>
      </main>

      {/* Mobile docked bottom peg tray so you never scroll between board and pegs */}
      {status === 'playing' && (
        <div className="lg:hidden sticky bottom-0 z-20 w-full max-w-[464px] mx-auto px-2 pt-2 bg-gradient-to-t from-[#E2D7C4] via-[#E2D7C4]/95 to-transparent">
          <ColorTray
            palette={palette}
            showSymbols={showSymbols}
            canUndo={canUndo}
            canCheck={canCheck}
            disabled={false}
            t={t}
            onPickColor={handlePickColor}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            onUndo={handleUndo}
            onClear={handleClear}
            onCheck={handleCheckRow}
          />
        </div>
      )}

      {/* Floating ceramic peg only (GPU-composited translate3d, zero per-frame React renders) */}
      {activeDrag && (
        <div
          ref={floatingPegRef}
          aria-hidden="true"
          style={{
            transform: `translate3d(${activeDrag.x}px, ${
              activeDrag.isTouch ? activeDrag.y - 28 : activeDrag.y
            }px, 0) translate(-50%, -50%) scale(1.14)`,
          }}
          className="fixed top-0 left-0 z-50 pointer-events-none will-change-transform rounded-full shadow-[0_14px_24px_rgba(24,14,7,0.46)]"
        >
          <Peg
            colorId={activeDrag.colorId}
            size="md"
            showSymbol={showSymbols}
          />
        </div>
      )}
      {/* Rules modal popup */}
      <RulesModal
        open={rulesOpen}
        config={config}
        t={t}
        onClose={() => {
          markRulesSeen();
          setRulesOpen(false);
        }}
      />

      {/* Settings modal popup */}
      <SettingsModal
        open={settingsOpen}
        locale={locale}
        soundOn={soundOn}
        showSymbols={showSymbols}
        t={t}
        onSelectLocale={handleSelectLocale}
        onToggleSound={toggleSound}
        onToggleSymbols={() => setShowSymbols((s) => !s)}
        onClose={() => setSettingsOpen(false)}
      />
      {/* Share result modal popup */}
      <ShareModal
        open={shareOpen}
        locale={locale}
        puzzleNumber={dailyPuzzleNumber}
        positions={config.positions}
        maxAttempts={config.maxAttempts}
        history={history}
        won={status === 'won'}
        t={t}
        onTrackShare={(channel) =>
          trackEvent('result_shared', {
            channel,
            puzzle: dailyPuzzleNumber,
            won: status === 'won',
            turns: history.length,
          })
        }
        onClose={() => setShareOpen(false)}
      />
      {/* Challenge a Friend modal popup */}
      <ChallengeModal
        open={challengeOpen}
        t={t}
        onTrackCreate={(colors) => trackEvent('challenge_created', { colors })}
        onClose={() => setChallengeOpen(false)}
      />

      {/* Difficulty selector modal popup */}
      <DifficultyModal
        open={difficultyOpen}
        config={config}
        stats={stats}
        t={t}
        onSelectLevel={(nextCfg, levelId, colors) => {
          trackEvent('level_selected', { level: levelId, colors });
          startNewGame(nextCfg);
        }}
        onClose={() => setDifficultyOpen(false)}
      />

      {/* Custom board modal popup */}
      <CustomBoardModal
        open={customOpen}
        currentConfig={config}
        t={t}
        onApply={(nextCfg) => {
          trackEvent('custom_board_started', {
            positions: nextCfg.positions,
            colors: nextCfg.colorCount,
            turns: nextCfg.maxAttempts,
          });
          startNewGame(nextCfg);
        }}
        onClose={() => setCustomOpen(false)}
      />
      {/* Mobile 1-tap Game Modes modal popup */}
      <ModesModal
        open={modesOpen}
        title={t.header.modesTitle}
        closeAria={t.header.modesCloseAria}
        onClose={() => setModesOpen(false)}
      >
        {renderModesBanners(() => setModesOpen(false))}
      </ModesModal>
    </div>
  );
}
