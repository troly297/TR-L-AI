import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import type { LessonPlan } from '../types/lessonPlan';
import {
  buildLessonSlideDeck,
  detectPrimaryMethodArchetype,
  type DeckSlide,
} from '../utils/slideDeckModel';
import {
  WARMUP_GAME_OPTIONS,
  type WarmupGameType,
} from '../utils/warmupGames';
import { SlideDiagramSvg } from './SlideDiagramSvg';
import { MathText } from './MathText';

interface SlideDeckViewProps {
  plan: LessonPlan;
  onExportPptx: (preferredGame?: WarmupGameType) => Promise<void>;
  isExportingPptx: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const SERIF_STYLE = { fontFamily: '"Times New Roman", Times, serif' };

function CreamGridBackdrop({
  slideNum,
  variant = 'question',
  children,
}: {
  slideNum: number;
  variant?: 'cover' | 'rules' | 'board' | 'question';
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        ...SERIF_STYLE,
        backgroundColor: '#FEFCE8',
        backgroundImage:
          'linear-gradient(to right, rgba(232,213,163,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,213,163,0.45) 1px, transparent 1px)',
        backgroundSize: '64px 64px',
      }}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Cute Sun Top-Left (or Top-Right on rules) */}
      <svg
        viewBox="0 0 110 110"
        className={`absolute w-20 h-20 pointer-events-none ${
          variant === 'rules' ? 'top-2 right-3' : 'top-1 left-2'
        }`}
        aria-hidden="true"
      >
        <g stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round">
          <line x1="55" y1="8" x2="55" y2="20" />
          <line x1="55" y1="90" x2="55" y2="102" />
          <line x1="8" y1="55" x2="20" y2="55" />
          <line x1="90" y1="55" x2="102" y2="55" />
          <line x1="21" y1="21" x2="30" y2="30" />
          <line x1="80" y1="80" x2="89" y2="89" />
          <line x1="89" y1="21" x2="80" y2="30" />
          <line x1="30" y1="80" x2="21" y2="89" />
        </g>
        <circle cx="55" cy="55" r="22" fill="#FDE047" />
        <circle cx="48" cy="52" r="2.2" fill="#475569" />
        <circle cx="62" cy="52" r="2.2" fill="#475569" />
        <path d="M51 59 Q55 63 59 59" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {/* Cute House Top-Right on Question slides */}
      {variant === 'question' && (
        <svg
          viewBox="0 0 90 80"
          className="absolute top-6 right-5 w-16 h-16 pointer-events-none"
          aria-hidden="true"
        >
          <path d="M12 40 L45 14 L78 40" fill="#FB7185" stroke="#9F1239" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="20" y="38" width="50" height="30" rx="2" fill="#FFF1F2" stroke="#9F1239" strokeWidth="2" />
          <rect x="30" y="47" width="12" height="21" rx="5" fill="#E11D48" />
          <rect x="50" y="45" width="12" height="11" fill="#FDE047" stroke="#9F1239" strokeWidth="1.5" />
          <ellipse cx="45" cy="70" rx="34" ry="5" fill="#84CC16" />
        </svg>
      )}

      {/* Cute Bee Top-Right on Cover */}
      {variant === 'cover' && (
        <svg
          viewBox="0 0 110 80"
          className="absolute top-4 right-10 w-24 h-20 pointer-events-none"
          aria-hidden="true"
        >
          <ellipse cx="52" cy="24" rx="14" ry="18" fill="#BFDBFE" opacity="0.85" />
          <ellipse cx="66" cy="24" rx="14" ry="18" fill="#93C5FD" opacity="0.85" />
          <ellipse cx="58" cy="48" rx="24" ry="16" fill="#FACC15" />
          <rect x="48" y="33" width="6" height="30" rx="2" fill="#1E293B" />
          <rect x="60" y="33" width="6" height="30" rx="2" fill="#1E293B" />
          <circle cx="40" cy="46" r="2.2" fill="#1E293B" />
          <path d="M36 35 Q30 24 24 27" fill="none" stroke="#1E293B" strokeWidth="2" />
        </svg>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-between px-8 py-5 overflow-hidden">
        {children}
      </div>

      {/* Bottom Grass Strip or Corner Bushes */}
      {(variant === 'board' || variant === 'question') && (
        <div
          className="relative z-10 h-5 w-full bg-[#84CC16] border-t-2 border-[#A3E635] flex items-center justify-end pr-4"
          aria-hidden="true"
        />
      )}
      <span className="absolute bottom-1 right-3 z-20 text-xs font-semibold text-slate-600 tabular-nums">
        {slideNum}
      </span>
    </div>
  );
}

function SkyLotusChrome({
  lessonBanner,
  slideNum,
  children,
}: {
  lessonBanner: string;
  slideNum: number;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        ...SERIF_STYLE,
        background: 'linear-gradient(180deg, #DDF6FD 0%, #ECFEFF 62%, #D1FAE5 100%)',
      }}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden"
    >
      {/* Top 3D Beveled Royal Blue Header Banner (matching PDF pages 15–21, 26, 31–32) */}
      <div className="relative z-10 flex justify-center">
        <div className="bg-gradient-to-b from-[#4B87E8] to-[#2F64BE] text-white px-10 py-2 shadow-[0_3px_0_#1D4A9A] border-b border-blue-800 max-w-[85%] text-center">
          <span className="text-sm sm:text-base font-bold tracking-wide truncate block">
            {lessonBanner}
          </span>
        </div>
      </div>

      {/* Delicate Lotus Leaf & Flower Bottom Corners */}
      <svg
        viewBox="0 0 140 120"
        className="absolute bottom-0 left-0 w-28 h-24 pointer-events-none opacity-80"
        aria-hidden="true"
      >
        <ellipse cx="42" cy="108" rx="45" ry="18" fill="#86EFAC" />
        <path d="M18 96 Q28 52 38 96 Q48 56 58 96 Z" fill="#FBCFE8" stroke="#F472B6" strokeWidth="1" />
        <path d="M28 96 Q38 44 48 96 Z" fill="#F9A8D4" stroke="#EC4899" strokeWidth="1" />
      </svg>
      <svg
        viewBox="0 0 140 120"
        className="absolute bottom-0 right-0 w-28 h-24 pointer-events-none opacity-80"
        aria-hidden="true"
      >
        <ellipse cx="98" cy="108" rx="45" ry="18" fill="#A7F3D0" />
        <path d="M82 96 Q92 56 102 96 Q112 52 122 96 Z" fill="#FBCFE8" stroke="#F472B6" strokeWidth="1" />
      </svg>

      {/* Main Content */}
      <div className="relative z-10 flex-1 px-8 py-4 flex flex-col justify-between overflow-hidden">
        {children}
      </div>

      {/* Page Number Bottom Right */}
      <span className="absolute bottom-2 right-5 z-20 text-sm font-semibold text-slate-600 tabular-nums">
        {slideNum}
      </span>
    </div>
  );
}

function PlaidWorksheetChrome({
  slideNum,
  children,
}: {
  slideNum: number;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        ...SERIF_STYLE,
        backgroundColor: '#FAF6EA',
        backgroundImage:
          'linear-gradient(to right, rgba(217,203,169,0.22) 24px, transparent 24px), linear-gradient(to bottom, rgba(217,203,169,0.22) 24px, transparent 24px)',
        backgroundSize: '48px 48px',
      }}
      className="relative w-full h-full p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
    >
      {/* Olive Botanical Corner Leaves (PDF pages 23–25, 33–36) */}
      <svg
        viewBox="0 0 90 90"
        className="absolute bottom-0 left-0 w-16 h-16 pointer-events-none z-20"
        aria-hidden="true"
      >
        <ellipse cx="22" cy="70" rx="8" ry="18" transform="rotate(-25 22 70)" fill="#849B63" stroke="#3F4E2C" strokeWidth="1.2" />
        <ellipse cx="42" cy="74" rx="7" ry="16" transform="rotate(20 42 74)" fill="#A3B97E" stroke="#3F4E2C" strokeWidth="1.2" />
      </svg>
      <svg
        viewBox="0 0 90 90"
        className="absolute bottom-0 right-0 w-16 h-16 pointer-events-none z-20"
        aria-hidden="true"
      >
        <ellipse cx="68" cy="70" rx="8" ry="18" transform="rotate(25 68 70)" fill="#849B63" stroke="#3F4E2C" strokeWidth="1.2" />
        <ellipse cx="48" cy="74" rx="7" ry="16" transform="rotate(-20 48 74)" fill="#A3B97E" stroke="#3F4E2C" strokeWidth="1.2" />
      </svg>

      {/* Outer Dark-Brown Frame + Inner Green-Dashed Frame */}
      <div className="relative z-10 flex-1 bg-white border-2 border-[#5C4033] p-2 flex flex-col overflow-hidden">
        <div className="flex-1 border-2 border-dashed border-[#94B47C] px-6 py-4 flex flex-col justify-between overflow-hidden">
          {children}
        </div>
      </div>

      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 text-xs font-semibold text-slate-600 tabular-nums">
        {slideNum}
      </span>
    </div>
  );
}

function NavyWaveHookChrome({
  slideNum,
  topBadge,
  children,
}: {
  slideNum: number;
  topBadge?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={SERIF_STYLE}
      className="relative w-full h-full bg-[#DCEBFB] flex flex-col items-center justify-center px-10 py-7 overflow-hidden"
    >
      {/* Subtle Top-Left Bubble */}
      <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#CDE1F7] pointer-events-none" />
      {/* Bottom Dark Navy Wave */}
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-14 pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M0,45 Q220,10 460,55 T920,40 T1200,20 L1200,120 L0,120 Z"
          fill="#1B3C73"
        />
      </svg>

      {/* Cream Rounded Card */}
      <div className="relative z-10 w-full max-w-4xl bg-[#FAF8F0] rounded-[28px] border border-[#E5E0CC] px-8 py-6 shadow-xs">
        {/* Sun-ray accent marks */}
        <svg viewBox="0 0 40 30" className="absolute -top-3 left-28 w-9 h-7 pointer-events-none" aria-hidden="true">
          <line x1="8" y1="24" x2="2" y2="12" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="16" y1="20" x2="15" y2="6" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="25" y1="22" x2="32" y2="12" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
        </svg>

        {topBadge && (
          <div className="flex justify-center -mt-11 mb-3">
            <span className="inline-block -rotate-3 bg-[#1B3C73] text-white px-8 py-1.5 rounded-full text-xl sm:text-2xl font-bold italic shadow-xs">
              {topBadge}
            </span>
          </div>
        )}

        {children}
      </div>

      <span className="absolute bottom-2 right-5 z-20 text-xs font-semibold text-blue-100 tabular-nums">
        {slideNum}
      </span>
    </div>
  );
}

function CoralMcqBoard({
  questionLabel,
  prompt,
  options,
  correctIndex,
  explanation,
  pickedIdx,
  showAnswers,
  onPick,
}: {
  questionLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  pickedIdx: number | undefined;
  showAnswers: boolean;
  onPick: (idx: number) => void;
}) {
  const revealed = showAnswers || pickedIdx !== undefined;
  return (
    <div className="flex-1 flex flex-col justify-between gap-3">
      {/* Red Dashed Question Box (exact PDF style) */}
      <div className="mx-auto w-[92%] bg-white rounded-2xl border-2 border-dashed border-[#EF4444] px-6 py-3.5 text-center shadow-2xs">
        <div className="text-base sm:text-xl text-slate-950 leading-snug">
          <span className="font-bold mr-2">{questionLabel}</span>
          <MathText inline text={prompt} />
        </div>
      </div>

      {/* 2x2 Coral-Letter A/B/C/D Cards */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-4 px-5 my-auto">
        {options.slice(0, 4).map((opt, idx) => {
          const isCorrect = idx === correctIndex;
          const isPicked = pickedIdx === idx;
          const showRight = revealed && isCorrect;
          const showWrong = revealed && !isCorrect && (showAnswers || isPicked);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onPick(idx)}
              className={`relative bg-white rounded-2xl border-2 pl-9 pr-4 py-3.5 text-left flex items-center justify-between gap-2 transition-colors ${
                showRight
                  ? 'border-[#65A30D] bg-lime-50/40'
                  : isPicked
                    ? 'border-[#EF4444] bg-rose-50/30'
                    : 'border-[#E87A7A] hover:bg-rose-50/20'
              }`}
            >
              {/* Chunky Coral-Pink Overlapping Bubble Letter */}
              <span
                className="absolute -left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl flex items-center justify-center text-3xl font-black text-white shadow-xs"
                style={{
                  backgroundColor: '#F28B99',
                  border: '2px solid #FFFFFF',
                  fontFamily: '"Comic Sans MS", "Times New Roman", cursive, serif',
                }}
              >
                {LETTERS[idx]}
              </span>

              <span className="text-sm sm:text-base text-slate-950 leading-snug flex-1">
                <MathText inline text={opt} />
              </span>

              {showRight && (
                <span className="w-7 h-7 rounded-full bg-[#84CC16] text-white flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 stroke-[3]" />
                </span>
              )}
              {showWrong && (
                <span className="w-7 h-7 rounded-full bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                  <X className="w-5 h-5 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-xs sm:text-sm italic text-center text-emerald-800 min-h-4 px-6">
        {revealed && explanation ? (
          <>
            <span>Giải thích: </span>
            <MathText inline text={explanation} />
          </>
        ) : (
          'Nhấn trực tiếp vào phương án A, B, C, D để kiểm tra đáp án.'
        )}
      </p>
    </div>
  );
}

export function SlideDeckView({
  plan,
  onExportPptx,
  isExportingPptx,
}: SlideDeckViewProps) {
  const [preferredGame, setPreferredGame] = useState<WarmupGameType | undefined>(undefined);
  const slides = useMemo(
    () => buildLessonSlideDeck(plan, preferredGame),
    [plan, preferredGame]
  );
  const archetype = useMemo(() => detectPrimaryMethodArchetype(plan), [plan]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Interactive Jigsaw Puzzle & Classroom Quiz State
  const [unlockedPieces, setUnlockedPieces] = useState<Record<number, boolean>>({});
  const [jigsawPicks, setJigsawPicks] = useState<Record<string, number>>({});
  const [revealJigsawAnswer, setRevealJigsawAnswer] = useState(false);
  const [revealFillMap, setRevealFillMap] = useState<Record<string, boolean>>({});

  // Alternative Warmup Games Interactive State
  const [teamA, setTeamA] = useState(0);
  const [teamB, setTeamB] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [timerActive, setTimerActive] = useState(false);
  const [mythVotes, setMythVotes] = useState<Record<number, boolean | undefined>>({});
  const [duelPick, setDuelPick] = useState<string | null>(null);
  const [revealedClues, setRevealedClues] = useState<Record<number, boolean>>({ 0: true });
  const [revealKeyword, setRevealKeyword] = useState(false);

  useEffect(() => {
    setUnlockedPieces({});
    setJigsawPicks({});
    setRevealJigsawAnswer(false);
    setRevealFillMap({});
    setMythVotes({});
    setDuelPick(null);
    setRevealedClues({ 0: true });
    setRevealKeyword(false);
    setTimerActive(false);
    setSecondsLeft(20);
  }, [plan.id, preferredGame]);

  useEffect(() => {
    if (!timerActive) return;
    if (secondsLeft <= 0) {
      setTimerActive(false);
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timerActive, secondsLeft]);

  useEffect(() => {
    if (currentIdx >= slides.length) {
      setCurrentIdx(0);
    }
  }, [slides.length, currentIdx]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        setCurrentIdx((prev) => Math.min(slides.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIdx((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slides.length]);

  const activeSlide = slides[currentIdx] || slides[0];
  const methodsList = [
    ...(plan.input.teachingMethods || []),
    ...(plan.input.customMethod?.trim() ? [plan.input.customMethod.trim()] : []),
  ];

  const handleToggleFullscreen = async () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      await stageRef.current.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const renderSlideCanvas = (slide: DeckSlide, slideNum: number) => {
    switch (slide.kind) {
      case 'jigsaw_cover':
        return (
          <CreamGridBackdrop slideNum={slideNum} variant="cover">
            <div className="flex-1 flex items-center justify-center">
              <div className="bg-white/95 rounded-[56px] px-12 py-10 text-center shadow-2xs max-w-2xl border border-amber-100 space-y-3">
                <h2 className="text-4xl sm:text-5xl font-bold text-[#EE7660] leading-tight whitespace-pre-line">
                  {slide.gameTitle}
                </h2>
                <p className="text-sm sm:text-base italic text-slate-600">
                  {slide.subtitle}
                </p>
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(slides.length - 1, i + 1))}
                  className="inline-block mt-2 px-6 py-2 rounded-full bg-[#EE6C4D] hover:bg-[#DC5637] text-white text-sm font-bold transition-colors"
                >
                  Let&apos;s Start →
                </button>
              </div>
            </div>
          </CreamGridBackdrop>
        );

      case 'jigsaw_rules':
        return (
          <CreamGridBackdrop slideNum={slideNum} variant="rules">
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <div className="bg-[#EE6C4D] text-white px-12 py-2.5 rounded-2xl text-2xl sm:text-3xl font-bold tracking-wide shadow-xs">
                LUẬT CHƠI
              </div>
              <div className="w-[84%] bg-white rounded-[32px] border border-amber-200 px-8 py-6 space-y-2.5 shadow-2xs">
                {slide.rules.map((r, idx) => (
                  <p key={idx} className="text-base sm:text-xl text-[#D96B52] leading-relaxed">
                    - {r}
                  </p>
                ))}
              </div>
            </div>
          </CreamGridBackdrop>
        );

      case 'jigsaw_board': {
        const allOpen =
          showAnswers ||
          [1, 2, 3, 4, 5, 6].every((num) => Boolean(unlockedPieces[num]));
        const pieces = [
          { num: 1, color: '#F99BC0', row: 0, col: 0 },
          { num: 2, color: '#FCA854', row: 0, col: 1 },
          { num: 3, color: '#F99BC0', row: 0, col: 2 },
          { num: 4, color: '#FCA854', row: 1, col: 0 },
          { num: 5, color: '#F99BC0', row: 1, col: 1 },
          { num: 6, color: '#FCA854', row: 1, col: 2 },
        ];
        return (
          <CreamGridBackdrop slideNum={slideNum} variant="board">
            <div className="flex-1 flex flex-col items-center justify-between gap-2 py-1">
              <div className="flex items-center justify-between w-[82%] text-xs text-slate-600">
                <span className="italic">
                  Nhấn vào mảnh ghép số 1–6 để chuyển tới câu hỏi (trả lời đúng mảnh ghép tự động mở)
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setUnlockedPieces({ 1: true, 2: true, 3: true, 4: true, 5: true, 6: true })
                    }
                    className="px-2.5 py-1 rounded bg-white border border-amber-300 text-amber-900 font-semibold hover:bg-amber-50"
                  >
                    Mở hết
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUnlockedPieces({});
                      setRevealJigsawAnswer(false);
                    }}
                    className="px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                  >
                    Đặt lại
                  </button>
                </div>
              </div>

              {/* Hidden Picture + 3x2 Pink/Orange Jigsaw Puzzle Tiles */}
              <div className="relative w-[78%] aspect-[16/9] max-h-[290px] bg-white border-4 border-white shadow-sm overflow-hidden rounded-lg">
                {/* Underlying Phenomenon Diagram */}
                <div className="absolute inset-0 p-2 flex items-center justify-center bg-sky-50">
                  <SlideDiagramSvg type={slide.diagram} className="w-full h-full" />
                </div>

                {/* 3x2 Jigsaw Overlay */}
                <div className="relative z-10 grid grid-cols-3 grid-rows-2 w-full h-full">
                  {pieces.map((p) => {
                    const isOpen = showAnswers || Boolean(unlockedPieces[p.num]);
                    const targetSlideIdx = slides.findIndex(
                      (s) => s.kind === 'jigsaw_question' && s.pieceNumber === p.num
                    );
                    return (
                      <button
                        key={p.num}
                        type="button"
                        onClick={() => {
                          if (targetSlideIdx >= 0) {
                            setCurrentIdx(targetSlideIdx);
                          } else {
                            setUnlockedPieces((prev) => ({ ...prev, [p.num]: !prev[p.num] }));
                          }
                        }}
                        style={{
                          backgroundColor: isOpen ? 'transparent' : p.color,
                        }}
                        className={`relative border-2 border-white flex items-center justify-center transition-opacity ${
                          isOpen
                            ? 'opacity-0 pointer-events-none'
                            : 'hover:brightness-95 cursor-pointer'
                        }`}
                        title={`Mở câu hỏi mảnh ghép ${p.num}`}
                      >
                        <span className="text-3xl sm:text-4xl font-bold text-white drop-shadow-xs tabular-nums">
                          {p.num}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom "Đáp án:" + Cyan Dashed Answer Box */}
              <div className="flex items-center justify-center gap-4 w-[82%]">
                <button
                  type="button"
                  onClick={() => setRevealJigsawAnswer((v) => !v)}
                  className="bg-[#EE6C4D] hover:bg-[#DC5637] text-white px-6 py-1.5 rounded-xl text-lg font-bold shrink-0 transition-colors"
                >
                  Đáp án:
                </button>
                <div className="flex-1 max-w-md bg-white border-2 border-dashed border-[#0EA5E9] px-5 py-1.5 text-center text-lg sm:text-xl font-bold text-[#0284C7]">
                  {allOpen || revealJigsawAnswer ? slide.puzzleAnswer : '??? (Nhấn Đáp án hoặc mở 6 mảnh ghép)'}
                </div>
              </div>
            </div>
          </CreamGridBackdrop>
        );
      }

      case 'jigsaw_question':
        return (
          <CreamGridBackdrop slideNum={slideNum} variant="question">
            <div className="flex items-center justify-end gap-2 -mb-1">
              <button
                type="button"
                onClick={() => {
                  const boardIdx = slides.findIndex((s) => s.kind === 'jigsaw_board');
                  if (boardIdx >= 0) setCurrentIdx(boardIdx);
                }}
                className="px-3 py-1 rounded-lg bg-white border border-amber-300 text-xs font-bold text-amber-900 hover:bg-amber-50"
              >
                ← Về bảng 6 mảnh ghép
              </button>
            </div>
            <CoralMcqBoard
              questionLabel={slide.questionLabel}
              prompt={slide.prompt}
              options={slide.options}
              correctIndex={slide.correctIndex}
              explanation={slide.explanation}
              pickedIdx={jigsawPicks[slide.id]}
              showAnswers={showAnswers}
              onPick={(idx) => {
                setJigsawPicks((prev) => ({ ...prev, [slide.id]: idx }));
                if (idx === slide.correctIndex) {
                  setUnlockedPieces((prev) => ({ ...prev, [slide.pieceNumber]: true }));
                }
              }}
            />
          </CreamGridBackdrop>
        );

      case 'warmup_game': {
        const g = slide.game;
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="flex-1 flex flex-col justify-between gap-2.5 overflow-hidden">
              <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-base sm:text-lg font-bold text-amber-900 truncate">
                    {g.gameTitle}
                  </p>
                  <p className="text-xs italic text-slate-700 truncate">
                    Luật chơi: {g.ruleSummary}
                  </p>
                </div>
                <div
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                  className="flex items-center gap-2 shrink-0"
                >
                  <div className="flex items-center gap-1 bg-white border border-amber-300 rounded-lg px-2 py-1 text-xs">
                    <Timer className="w-3.5 h-3.5 text-amber-700" />
                    <span
                      className={`font-bold tabular-nums w-6 text-center ${
                        secondsLeft <= 5 && timerActive ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {secondsLeft}s
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (secondsLeft <= 0) setSecondsLeft(g.durationSec);
                        setTimerActive((v) => !v);
                      }}
                      className="px-1.5 py-0.5 rounded bg-amber-600 text-white font-semibold hover:bg-amber-700"
                    >
                      <Play className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerActive(false);
                        setSecondsLeft(g.durationSec);
                      }}
                      className="p-0.5 text-slate-500 hover:text-slate-900"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white border border-sky-200 rounded-lg px-2 py-1 text-xs">
                    <Trophy className="w-3.5 h-3.5 text-sky-700" />
                    <span className="font-semibold text-sky-900">Đội 1:</span>
                    <span className="font-bold tabular-nums text-sky-700">{teamA}</span>
                    <button
                      type="button"
                      onClick={() => setTeamA((s) => s + 10)}
                      className="px-1 bg-sky-100 hover:bg-sky-200 text-sky-900 rounded font-bold"
                    >
                      +
                    </button>
                    <span className="text-slate-300">|</span>
                    <span className="font-semibold text-teal-900">Đội 2:</span>
                    <span className="font-bold tabular-nums text-teal-700">{teamB}</span>
                    <button
                      type="button"
                      onClick={() => setTeamB((s) => s + 10)}
                      className="px-1 bg-teal-100 hover:bg-teal-200 text-teal-900 rounded font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {g.gameType === 'myth_buster' && g.myths && (
                <div className="space-y-2 my-auto">
                  {g.myths.slice(0, 3).map((m, idx) => {
                    const picked = mythVotes[idx];
                    const isRevealed = showAnswers || picked !== undefined;
                    return (
                      <div
                        key={idx}
                        className="bg-white rounded-xl border border-slate-300 px-4 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                            {idx + 1}. <MathText inline text={m.statement} />
                          </p>
                          {isRevealed && (
                            <p className={`text-xs italic ${m.isTrue ? 'text-emerald-700' : 'text-red-700'}`}>
                              <MathText inline text={m.reason} />
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setMythVotes((prev) => ({ ...prev, [idx]: true }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                              isRevealed && m.isTrue
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-emerald-50'
                            }`}
                          >
                            ĐÚNG
                          </button>
                          <button
                            type="button"
                            onClick={() => setMythVotes((prev) => ({ ...prev, [idx]: false }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                              isRevealed && !m.isTrue
                                ? 'bg-red-600 text-white border-red-600'
                                : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-red-50'
                            }`}
                          >
                            NGỘ NHẬN
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {g.gameType === 'mystery_clues' && g.clues && (
                <div className="flex-1 flex flex-col justify-between gap-2.5 my-auto">
                  <div className="grid grid-cols-2 gap-3 flex-1">
                    {g.clues.slice(0, 4).map((clue, idx) => {
                      const isOpen = showAnswers || Boolean(revealedClues[idx]);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setRevealedClues((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className={`rounded-xl border-2 p-4 text-left flex items-center ${
                            isOpen
                              ? 'bg-white border-[#1D4ED8] text-slate-900'
                              : 'bg-[#1E3A8A] border-[#1E3A8A] text-white justify-center'
                          }`}
                        >
                          {isOpen ? (
                            <span className="text-sm sm:text-base leading-snug">
                              <MathText inline text={clue} />
                            </span>
                          ) : (
                            <span className="text-lg font-bold">Nhấn mở Manh mối {idx + 1}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setRevealKeyword((v) => !v)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold shrink-0"
                    >
                      {showAnswers || revealKeyword ? 'Ẩn từ khóa' : 'Mở từ khóa'}
                    </button>
                    <div className="flex-1 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-500 text-center text-base font-bold text-emerald-800">
                      {showAnswers || revealKeyword ? g.mysteryKeyword : '???'}
                    </div>
                  </div>
                </div>
              )}

              {(g.gameType === 'prediction_duel' || g.gameType === 'engineer_auction') &&
                g.choices && (
                  <div className="grid grid-cols-12 gap-4 items-stretch flex-1">
                    <div className="col-span-7 flex flex-col justify-between gap-2">
                      <div className="bg-white rounded-xl border border-[#1D4ED8] px-4 py-2.5 text-sm sm:text-base font-bold text-slate-950">
                        <MathText inline text={g.duelPrompt || ''} />
                      </div>
                      <div className="space-y-2 my-auto">
                        {g.choices.slice(0, 3).map((ch) => {
                          const isPicked = duelPick === ch.label;
                          const isRevealed = showAnswers || duelPick !== null;
                          const isWinner = isRevealed && ch.isWinner;
                          return (
                            <button
                              key={ch.label}
                              type="button"
                              onClick={() => setDuelPick(ch.label)}
                              className={`w-full text-left rounded-xl border px-4 py-2 flex items-center gap-3 ${
                                isWinner
                                  ? 'bg-emerald-50 border-emerald-600 border-2'
                                  : isPicked
                                    ? 'bg-red-50 border-red-400'
                                    : 'bg-white border-slate-300'
                              }`}
                            >
                              <span className="text-lg font-bold text-[#1E3A8A]">{ch.label}.</span>
                              <span className="text-sm text-slate-900 flex-1">
                                <MathText inline text={ch.text} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="col-span-5 bg-white rounded-xl border border-[#BFDBFE] p-2 flex flex-col items-center justify-between">
                      <SlideDiagramSvg type={slide.diagram} className="w-full h-40" />
                      <p className="text-xs italic text-center text-slate-700">
                        {showAnswers || duelPick !== null ? (
                          <MathText inline text={g.duelExplanation || ''} />
                        ) : (
                          'Chọn phương án A / B / C để xem giải thích.'
                        )}
                      </p>
                    </div>
                  </div>
                )}
            </div>
          </SkyLotusChrome>
        );
      }

      case 'warmup_phenomenon': {
        const q = slide.drivingQuestion;
        const hl = slide.highlightPhrase;
        const idx = hl ? q.indexOf(hl) : -1;
        return (
          <NavyWaveHookChrome slideNum={slideNum}>
            <div className="grid grid-cols-12 gap-5 items-center">
              <div className="col-span-7 space-y-3 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1B3C73]">
                  {slide.kicker}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-[#13294B] leading-snug">
                  {idx >= 0 ? (
                    <>
                      <span>{q.slice(0, idx)}</span>
                      <span className="inline-block bg-[#FEF08A] text-[#1D63B8] italic px-3 py-0.5 rounded-xl mx-1">
                        {hl}
                      </span>
                      <span>{q.slice(idx + hl.length)}</span>
                    </>
                  ) : (
                    q
                  )}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <MathText inline text={slide.scenario} />
                </p>
              </div>
              <div className="col-span-5 bg-white rounded-2xl border border-[#BFDBFE] p-2">
                <SlideDiagramSvg type={slide.diagram} className="w-full h-52" />
              </div>
            </div>
          </NavyWaveHookChrome>
        );
      }

      case 'title_cover':
        return (
          <div
            style={{
              ...SERIF_STYLE,
              background: 'linear-gradient(180deg, #DDF0FD 0%, #EFF8FF 52%, #E1F5DF 100%)',
            }}
            className="relative w-full h-full flex flex-col items-center justify-center px-10 py-6 overflow-hidden"
          >
            {/* Soft Meadow Hills Bottom Backdrop (matching PDF Page 14) */}
            <svg
              viewBox="0 0 1200 180"
              preserveAspectRatio="none"
              className="absolute bottom-0 left-0 w-full h-28 pointer-events-none"
              aria-hidden="true"
            >
              <path d="M0,120 Q280,50 620,115 T1200,75 L1200,180 L0,180 Z" fill="#A3D977" opacity="0.6" />
              <path d="M0,145 Q380,95 760,135 T1200,110 L1200,180 L0,180 Z" fill="#77B954" opacity="0.55" />
            </svg>

            {/* Small Decorative Diagram Right Side */}
            <div className="relative z-10 w-full max-w-4xl flex flex-col items-center gap-4">
              <div className="relative bg-white rounded-[32px] px-10 pt-8 pb-7 shadow-xs border border-sky-100 text-center w-full max-w-2xl">
                {/* Warm Cream/Yellow "Bài ...:" Top Tab */}
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-[#EFE6B8] px-8 py-1.5 rounded-xl shadow-2xs">
                  <span className="text-xl sm:text-2xl font-bold text-[#3F1D0B]">
                    {slide.lessonCodeTag}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-bold uppercase text-[#B91C1C] leading-snug tracking-wide">
                  {slide.lessonTitle}
                </h2>
              </div>

              <div className="text-center space-y-1">
                <p className="text-base sm:text-lg font-bold text-[#0284C7]">
                  {slide.textbookLine} · {slide.gradeBadge}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#0F766E] bg-white/85 px-4 py-1 rounded-lg border border-teal-200 inline-block">
                  {slide.methodLine}
                </p>
              </div>
            </div>
          </div>
        );

      case 'lesson_outline':
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              <h3 className="text-2xl sm:text-3xl font-bold text-[#EF4444] tracking-wide">
                {slide.heading}
              </h3>

              {/* Royal Blue Bordered White Rounded Box (exact PDF Page 15) */}
              <div className="w-[82%] bg-white rounded-[28px] border-2 border-[#3B82F6] px-10 py-6 space-y-3 shadow-2xs">
                {slide.sections.map((sec, i) => (
                  <p key={i} className="text-lg sm:text-2xl font-bold text-slate-950">
                    {sec}
                  </p>
                ))}
              </div>

              <p className="text-xs sm:text-sm italic text-[#1E3A8A] bg-white/75 px-4 py-1.5 rounded-lg border border-sky-200">
                {slide.methodNote}
              </p>
            </div>
          </SkyLotusChrome>
        );

      case 'section_focus':
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="flex-1 flex flex-col items-center justify-center">
              {/* Octagon Frame with Fresh Lime-Green Gradient Border (exact PDF Pages 16 & 31) */}
              <div
                style={{
                  clipPath:
                    'polygon(4% 0%, 96% 0%, 100% 18%, 100% 82%, 96% 100%, 4% 100%, 0% 82%, 0% 18%)',
                  background: 'linear-gradient(90deg, #16A34A 0%, #84CC16 55%, #D9F99D 100%)',
                }}
                className="w-[84%] p-2 shadow-xs"
              >
                <div
                  style={{
                    clipPath:
                      'polygon(4% 0%, 96% 0%, 100% 18%, 100% 82%, 96% 100%, 4% 100%, 0% 82%, 0% 18%)',
                  }}
                  className="bg-white px-10 py-10 text-center space-y-2"
                >
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-950 leading-snug">
                    {slide.sectionTitle}
                  </h3>
                  <p className="text-sm italic text-slate-600">
                    <MathText inline text={slide.goalText} />
                  </p>
                </div>
              </div>
            </div>
          </SkyLotusChrome>
        );

      case 'inquiry_visual':
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="flex-1 flex flex-col justify-between gap-3">
              <h3 className="text-lg sm:text-xl font-bold text-slate-950">
                {slide.sectionTag}
              </h3>
              <div className="grid grid-cols-12 gap-5 items-center my-auto">
                <div className="col-span-7 bg-white rounded-xl border border-slate-300 p-2.5 flex flex-col items-center">
                  <SlideDiagramSvg type={slide.diagram} className="w-full h-56" />
                  <p className="text-xs italic text-slate-600 mt-1">
                    <MathText inline text={slide.caption} />
                  </p>
                </div>
                {/* Oval Speech Bubble Callout (matching PDF Page 18 & 20) */}
                <div className="col-span-5 relative bg-white rounded-[40px] border-2 border-[#3B82F6] p-6 text-center shadow-2xs space-y-3">
                  {slide.questions.map((q, i) => (
                    <div key={i} className="text-sm sm:text-base font-medium text-slate-950 leading-relaxed">
                      <MathText text={q} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SkyLotusChrome>
        );

      case 'core_concept':
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="flex-1 flex flex-col justify-between gap-3">
              <h3 className="text-lg sm:text-xl font-bold text-slate-950">
                {slide.sectionTitle}
              </h3>

              {/* Soft Ice-Blue Rounded Box with Royal-Blue Border (exact PDF Pages 19, 21, 26) */}
              <div className="my-auto mx-auto w-[92%] bg-[#E0F2FE] rounded-[28px] border-2 border-[#3B82F6] px-8 py-5 space-y-3">
                <div className="space-y-1.5 text-base sm:text-lg text-slate-950 leading-relaxed">
                  {slide.bullets.map((b, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="font-bold">-</span>
                      <div className="flex-1 min-w-0">
                        <MathText inline text={b} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-center text-lg sm:text-xl font-bold text-slate-950 py-0.5">
                  <MathText text={slide.formula} />
                </div>
                <div className="text-sm sm:text-base text-slate-800 flex items-start gap-2">
                  <span>-</span>
                  <div className="flex-1 min-w-0">
                    <MathText inline text={slide.variableNotes} />
                  </div>
                </div>
                <p className="text-xs sm:text-sm italic text-slate-700 border-t border-sky-300 pt-2">
                  Lưu ý: <MathText inline text={slide.scopeNote} />
                </p>
              </div>
            </div>
          </SkyLotusChrome>
        );

      case 'worksheet_task':
      case 'worksheet_solution': {
        const isTask = slide.kind === 'worksheet_task';
        return (
          <PlaidWorksheetChrome slideNum={slideNum}>
            <h3 className="text-center text-2xl sm:text-3xl font-normal tracking-wide text-[#5C4033]">
              {isTask ? slide.worksheetTitle : slide.solutionTitle}
            </h3>

            <div className="grid grid-cols-12 gap-4 items-center flex-1 my-auto">
              <div className="col-span-7 space-y-2.5 text-slate-950">
                {isTask ? (
                  slide.groups.map((grp, i) => (
                    <div key={i} className="space-y-1">
                      <p className="text-sm sm:text-base font-bold text-slate-950">{grp.label}</p>
                      {grp.tasks.map((t, j) => (
                        <div key={j} className="text-sm sm:text-base leading-snug pl-2">
                          <MathText text={t} />
                        </div>
                      ))}
                    </div>
                  ))
                ) : (
                  slide.sections.map((sec, i) => (
                    <div key={i} className="space-y-1">
                      <p className="text-sm sm:text-base font-bold text-[#5C4033]">{sec.label}</p>
                      {showAnswers ? (
                        sec.bullets.map((b, j) => (
                          <div key={j} className="text-sm sm:text-base leading-snug pl-2 flex items-start gap-1.5">
                            <span>-</span>
                            <div className="flex-1 min-w-0">
                              <MathText inline text={b} />
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm italic text-slate-500 pl-2">
                          Đang ẩn đáp án (nhấn &quot;Hiện đáp án khi chiếu&quot; để trình chiếu).
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="col-span-5 bg-white rounded-xl border border-slate-200 p-2 flex flex-col items-center">
                <SlideDiagramSvg type={slide.diagram} className="w-full h-48" />
                {slide.diagramCaption && (
                  <p className="text-xs italic text-slate-600 text-center mt-1">
                    <MathText inline text={slide.diagramCaption} />
                  </p>
                )}
              </div>
            </div>
          </PlaidWorksheetChrome>
        );
      }

      case 'experiment_design':
        return (
          <PlaidWorksheetChrome slideNum={slideNum}>
            <h3 className="text-center text-xl sm:text-2xl font-bold text-[#5C4033]">
              {slide.title}
            </h3>
            <div className="grid grid-cols-12 gap-3 items-stretch">
              <div className="col-span-7 space-y-1.5 text-xs text-slate-900">
                <p className="font-bold text-[#1E3A8A]">1. Dụng cụ:</p>
                {slide.apparatus.map((a, i) => (
                  <p key={i}>
                    • <MathText inline text={a} />
                  </p>
                ))}
                <p className="font-bold text-[#0F766E] pt-1">2. Các bước đo:</p>
                {slide.procedureSteps.map((p, i) => (
                  <p key={i}>
                    {i + 1}) <MathText inline text={p} />
                  </p>
                ))}
              </div>
              <div className="col-span-5 bg-white rounded-lg border border-slate-200 p-1.5 flex items-center justify-center">
                <SlideDiagramSvg type={slide.diagram} className="w-full h-32" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#5C4033]">{slide.tableTitle}</p>
              <table className="w-full text-xs border-collapse bg-white">
                <thead>
                  <tr className="bg-[#5C4033] text-white">
                    {slide.tableHeaders.map((h, i) => (
                      <th key={i} className="border border-slate-300 px-2 py-1 text-center">
                        <MathText inline text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {['Lần 1', 'Lần 2', 'Lần 3'].map((rowLabel) => (
                    <tr key={rowLabel}>
                      {slide.tableHeaders.map((_, cIdx) => (
                        <td key={cIdx} className="border border-slate-300 px-2 py-1.5 text-center">
                          {cIdx === 0 ? rowLabel : ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PlaidWorksheetChrome>
        );

      case 'paradox_resolution':
        return (
          <NavyWaveHookChrome slideNum={slideNum} topBadge={slide.title}>
            <div className="space-y-2.5 text-left">
              {slide.points.slice(0, 3).map((pt, i) => (
                <div key={i} className="text-sm sm:text-base text-[#13294B] leading-snug">
                  <p className="font-bold">
                    - <MathText inline text={pt.heading} />:
                  </p>
                  <div className="pl-3">
                    <MathText text={pt.detail} />
                  </div>
                </div>
              ))}
              <p className="text-sm font-bold text-[#1D63B8] pt-1">
                ⇒ <MathText inline text={slide.conclusion} />
              </p>
            </div>
          </NavyWaveHookChrome>
        );

      case 'secret_code_cover':
        return (
          <div
            style={{
              ...SERIF_STYLE,
              background: 'linear-gradient(135deg, #BAE6FD 0%, #D9F99D 55%, #FEF08A 100%)',
            }}
            className="relative w-full h-full flex flex-col items-center justify-center px-10 py-6 overflow-hidden"
          >
            <div className="bg-white/95 rounded-[36px] border-4 border-[#F59E0B] px-10 py-7 text-center max-w-2xl shadow-sm space-y-3">
              <h2 className="text-3xl sm:text-4xl font-black text-[#EA580C] whitespace-pre-line leading-tight">
                {slide.gameTitle}
              </h2>
              <p className="text-sm sm:text-base font-semibold text-slate-700">{slide.subtitle}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-left">
                {slide.codeSteps.map((st, idx) => (
                  <div
                    key={idx}
                    className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-amber-900"
                  >
                    <MathText inline text={st} />
                  </div>
                ))}
              </div>
            </div>
            <span className="absolute bottom-2 right-5 text-xs font-semibold text-slate-700 tabular-nums">
              {slideNum}
            </span>
          </div>
        );

      case 'secret_code_fill': {
        const isFillRevealed = showAnswers || Boolean(revealFillMap[slide.id]);
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="flex-1 flex flex-col justify-between gap-2">
              <div className="text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-950">
                  {slide.questionLabel}
                </h3>
                <p className="text-sm sm:text-base text-slate-800 text-left">
                  <MathText inline text={slide.instruction} />
                </p>
              </div>

              <div className="grid grid-cols-12 gap-5 items-center my-auto">
                <div className="col-span-6 bg-white rounded-xl border border-slate-300 p-2">
                  <SlideDiagramSvg type={slide.diagram} className="w-full h-52" />
                </div>

                {/* Pink Speech Bubble with Dotted Blanks & Red Answer Reveal (PDF Pages 40 & 42) */}
                <div className="col-span-6">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealFillMap((prev) => ({ ...prev, [slide.id]: !prev[slide.id] }))
                    }
                    className="w-full text-left bg-white rounded-[44px] border-2 border-[#F472B6] p-6 shadow-2xs hover:bg-pink-50/20 transition-colors"
                    title="Nhấn để ẩn/hiện từ điền khuyết"
                  >
                    <p className="text-base sm:text-lg text-slate-950 leading-relaxed">
                      <MathText inline text={slide.beforeBlank1} />
                      <span className="inline-block min-w-[90px] border-b-2 border-dotted border-slate-600 text-center font-bold text-[#DC2626] px-1">
                        {isFillRevealed ? <MathText inline text={slide.blank1Answer} /> : '…………'}
                      </span>
                      <MathText inline text={slide.betweenBlanks} />
                      <span className="inline-block min-w-[90px] border-b-2 border-dotted border-slate-600 text-center font-bold text-[#DC2626] px-1">
                        {isFillRevealed ? <MathText inline text={slide.blank2Answer} /> : '…………'}
                      </span>
                      <MathText inline text={slide.afterBlank2} />
                    </p>
                    <p className="text-xs italic text-pink-700 mt-3 text-center">
                      {isFillRevealed ? 'Nhấn lại để ẩn từ khóa' : 'Nhấn vào khung thoại để mở đáp án'}
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </SkyLotusChrome>
        );
      }

      case 'secret_code_mcq':
        return (
          <CreamGridBackdrop slideNum={slideNum} variant="question">
            <CoralMcqBoard
              questionLabel={slide.questionLabel}
              prompt={slide.prompt}
              options={slide.options}
              correctIndex={slide.correctIndex}
              explanation={slide.explanation}
              pickedIdx={jigsawPicks[slide.id]}
              showAnswers={showAnswers}
              onPick={(idx) =>
                setJigsawPicks((prev) => ({ ...prev, [slide.id]: idx }))
              }
            />
          </CreamGridBackdrop>
        );

      case 'practice_true_false':
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="flex-1 flex flex-col justify-between gap-2">
              <div className="bg-white rounded-xl border-2 border-[#3B82F6] px-4 py-2.5 text-sm sm:text-base font-bold text-slate-950">
                <MathText inline text={slide.contextPrompt} />
              </div>
              <div className="space-y-2 my-auto">
                {slide.statements.slice(0, 4).map((st) => (
                  <div
                    key={st.label}
                    className="bg-white rounded-xl border border-slate-300 px-4 py-2 flex items-center justify-between gap-4"
                  >
                    <div className="text-sm text-slate-950 flex-1">
                      <span className="font-bold mr-1">{st.label})</span>
                      <MathText inline text={st.statement} />
                    </div>
                    {showAnswers ? (
                      <span
                        className={`px-4 py-1 rounded-lg text-xs font-bold border shrink-0 ${
                          st.isTrue
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-600'
                            : 'bg-red-50 text-red-700 border-red-600'
                        }`}
                      >
                        {st.isTrue ? 'ĐÚNG' : 'SAI'}
                      </span>
                    ) : (
                      <span className="px-4 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-300 shrink-0">
                        Đ / S ?
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </SkyLotusChrome>
        );

      case 'stem_challenge':
        return (
          <SkyLotusChrome lessonBanner={slide.challengeTitle} slideNum={slideNum}>
            <div className="grid grid-cols-12 gap-5 items-stretch flex-1">
              <div className="col-span-7 bg-white rounded-2xl border-2 border-[#3B82F6] p-5 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-[#0F766E]">{slide.kicker}</p>
                  <div className="text-base text-slate-950 leading-relaxed">
                    <MathText text={slide.contextText} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-[#1E3A8A]">Tiêu chí sản phẩm:</p>
                  {slide.criteria.map((c, i) => (
                    <p key={i} className="text-sm text-slate-900">
                      {i + 1}. <MathText inline text={c} />
                    </p>
                  ))}
                </div>
              </div>
              <div className="col-span-5 bg-white rounded-2xl border border-[#BFDBFE] p-2.5 flex items-center justify-center">
                <SlideDiagramSvg type={slide.diagram} className="w-full h-56" />
              </div>
            </div>
          </SkyLotusChrome>
        );

      case 'stem_application':
        return (
          <SkyLotusChrome lessonBanner={slide.lessonBanner} slideNum={slideNum}>
            <div className="grid grid-cols-12 gap-5 items-stretch flex-1">
              <div className="col-span-7 bg-white rounded-2xl border-2 border-[#3B82F6] p-5 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <h3 className="text-lg font-bold text-[#0F766E]">{slide.taskTitle}</h3>
                  {slide.steps.map((st, i) => (
                    <p key={i} className="text-sm sm:text-base text-slate-900">
                      {i + 1}. <MathText inline text={st} />
                    </p>
                  ))}
                </div>
                <div className="rounded-xl bg-[#E0F2FE] border border-[#3B82F6] p-3 text-sm font-bold text-[#1E3A8A]">
                  Ý nghĩa thực tiễn: <MathText inline text={slide.takeaway} />
                </div>
              </div>
              <div className="col-span-5 bg-white rounded-2xl border border-[#BFDBFE] p-2.5 flex items-center justify-center">
                <SlideDiagramSvg type={slide.diagram} className="w-full h-56" />
              </div>
            </div>
          </SkyLotusChrome>
        );

      case 'lesson_roadmap':
      case 'warmup_diagnostic':
      case 'practice_mcq':
      default:
        return (
          <SkyLotusChrome lessonBanner={plan.input.lessonTitle} slideNum={slideNum}>
            <div className="my-auto text-center text-slate-900">
              <p className="text-xl font-bold">{slide.navLabel}</p>
            </div>
          </SkyLotusChrome>
        );
    }
  };

  const unlockedCount = Object.values(unlockedPieces).filter(Boolean).length;

  return (
    <section
      ref={stageRef}
      className="bg-white border border-sky-200 rounded-2xl shadow-xs p-5 sm:p-6 space-y-4"
    >
      {/* Top Control Deck */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="space-y-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-900">
            Slide bài giảng (Phong cách Thao giảng &amp; Trò chơi tương tác)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
            <span>
              Slide {currentIdx + 1} / {slides.length}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{activeSlide.navLabel}</span>
            <span aria-hidden="true"> · </span>
            <span>{methodsList[0] || 'Dạy học nêu và giải quyết vấn đề'}</span>
            {unlockedCount > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="text-emerald-700 font-semibold">
                  Đã mở {unlockedCount}/6 mảnh ghép
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAnswers((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAnswers ? 'Ẩn đáp án (Chiếu hỏi HS)' : 'Hiện đáp án khi chiếu'}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
            {isFullscreen ? 'Thu gọn' : 'Toàn màn hình'}
          </button>

          <button
            type="button"
            disabled={isExportingPptx}
            onClick={() => onExportPptx(preferredGame)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {isExportingPptx ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isExportingPptx ? 'Đang xuất Slide...' : 'Tải file PowerPoint (.pptx)'}
          </button>
        </div>
      </div>

      {/* Warmup Game Style Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/70 border border-amber-200 rounded-xl px-3.5 py-2.5">
        <span className="text-xs font-bold text-amber-950 whitespace-nowrap">
          Trò chơi Khởi động ({archetype === 'experimental' ? 'Thực nghiệm' : archetype === 'stem' ? 'STEM' : 'Giải quyết VĐ'}):
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {WARMUP_GAME_OPTIONS.map((opt) => {
            const isActive =
              (preferredGame === undefined && opt.id === 'jigsaw_puzzle') ||
              preferredGame === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPreferredGame(opt.id === 'jigsaw_puzzle' ? undefined : opt.id);
                  setCurrentIdx(0);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-amber-600 text-white font-semibold'
                    : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 16:9 Interactive Slide Stage */}
      <div className="relative mx-auto w-full max-w-5xl">
        <div className="w-full aspect-video rounded-2xl overflow-hidden border border-slate-300 shadow-sm bg-white">
          {renderSlideCanvas(activeSlide, currentIdx + 1)}
        </div>

        {/* Prev / Next Navigation Row */}
        <div className="mt-4 flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            Slide trước
          </button>

          <span className="text-xs text-slate-500 hidden sm:inline">
            Dùng phím mũi tên ← / → hoặc chọn trực tiếp ở thanh bên dưới
          </span>

          <button
            type="button"
            disabled={currentIdx >= slides.length - 1}
            onClick={() => setCurrentIdx((p) => Math.min(slides.length - 1, p + 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Slide tiếp theo
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Slide Strip Navigation */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {slides.map((s, idx) => {
            const isActive = idx === currentIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`px-3 py-2 rounded-xl border text-left transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  isActive
                    ? 'bg-sky-600 text-white border-sky-600 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                }`}
              >
                <span className="text-xs font-bold mr-1.5">{idx + 1}.</span>
                <span className="text-xs">{s.navLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
