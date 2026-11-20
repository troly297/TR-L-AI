import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';

interface TrialRecord {
  id: string;
  modeLabel: string;
  m1: number;
  v1Init: number;
  m2: number;
  v2Init: number;
  v1After: number;
  v2After: number;
  pTotalBefore: number;
  pTotalAfter: number;
  keBefore: number;
  keAfter: number;
}

interface MomentumCollisionSimProps {
  onAttachToWorksheet?: (promptText: string) => void;
  hasPlan?: boolean;
}

// Physical laboratory air-track geometry: 0.00 m .. 1.60 m (160 cm)
const TRACK_MIN_M = 0.0;
const TRACK_MAX_M = 1.6;
const GATE_A_M = 0.45;
const GATE_B_M = 1.15;
const FLAG_WIDTH_M = 0.05; // Standard Vietnamese physics lab light-blocking flag d = 0.05 m (5 cm)

export function MomentumCollisionSim({
  onAttachToWorksheet,
  hasPlan,
}: MomentumCollisionSimProps) {
  // Physics parameters tailored for real high-school physics lab air track
  const [m1, setM1] = useState(0.4);
  const [v1Init, setV1Init] = useState(0.6);
  const [m2, setM2] = useState(0.4);
  const [v2Init, setV2Init] = useState(0.0);
  const [restitution, setRestitution] = useState(1.0); // 1 = elastic, 0 = perfectly inelastic
  const [slowMotion, setSlowMotion] = useState(false);
  const [showVelocityVectors, setShowVelocityVectors] = useState(true);
  const [showMomentumVectors, setShowMomentumVectors] = useState(true);

  // Simulation playback state
  const [isRunning, setIsRunning] = useState(false);
  const [hasCollided, setHasCollided] = useState(false);
  const [simTime, setSimTime] = useState(0);
  const [gateADt, setGateADt] = useState<number | null>(null);
  const [gateBDt, setGateBDt] = useState<number | null>(null);
  const [gateAActive, setGateAActive] = useState(false);
  const [gateBActive, setGateBActive] = useState(false);
  const [trials, setTrials] = useState<TrialRecord[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    x1: 0.22,
    x2: 0.80,
    v1: 0.6,
    v2: 0.0,
    collided: false,
    time: 0,
    gateADt: null as number | null,
    gateBDt: null as number | null,
  });

  // Exact analytical post-collision velocities in 1D isolated system
  const v1Post =
    (m1 * v1Init + m2 * v2Init - m2 * restitution * (v1Init - v2Init)) / (m1 + m2);
  const v2Post =
    (m1 * v1Init + m2 * v2Init + m1 * restitution * (v1Init - v2Init)) / (m1 + m2);

  const willCollide = v1Init > v2Init;
  const p1Before = m1 * v1Init;
  const p2Before = m2 * v2Init;
  const pTotalBefore = p1Before + p2Before;
  const p1After = willCollide ? m1 * v1Post : p1Before;
  const p2After = willCollide ? m2 * v2Post : p2Before;
  const pTotalAfter = p1After + p2After;

  const keBefore = 0.5 * m1 * v1Init * v1Init + 0.5 * m2 * v2Init * v2Init;
  const keAfter = willCollide
    ? 0.5 * m1 * v1Post * v1Post + 0.5 * m2 * v2Post * v2Post
    : keBefore;

  const getInitialPositions = (nv1: number, nv2: number) => {
    // If colliding head-on (v1 > 0, v2 < 0), start outside respective gates so both pass gates cleanly
    if (nv1 > 0 && nv2 < 0) {
      return { x1: 0.2, x2: 1.38 };
    }
    return { x1: 0.2, x2: 0.8 };
  };

  const resetSimulation = (nextV1 = v1Init, nextV2 = v2Init) => {
    const pos = getInitialPositions(nextV1, nextV2);
    setIsRunning(false);
    setHasCollided(false);
    setSimTime(0);
    setGateADt(null);
    setGateBDt(null);
    setGateAActive(false);
    setGateBActive(false);
    stateRef.current = {
      x1: pos.x1,
      x2: pos.x2,
      v1: nextV1,
      v2: nextV2,
      collided: false,
      time: 0,
      gateADt: null,
      gateBDt: null,
    };
  };

  useEffect(() => {
    if (!isRunning && simTime === 0) {
      const pos = getInitialPositions(v1Init, v2Init);
      stateRef.current = {
        x1: pos.x1,
        x2: pos.x2,
        v1: v1Init,
        v2: v2Init,
        collided: false,
        time: 0,
        gateADt: null,
        gateBDt: null,
      };
    }
  }, [m1, m2, v1Init, v2Init, restitution, isRunning, simTime]);

  const drawVectorArrow = (
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    lengthPx: number,
    color: string,
    label: string
  ) => {
    if (Math.abs(lengthPx) < 4) return;
    const dir = lengthPx >= 0 ? 1 : -1;
    const toX = fromX + lengthPx;
    const headLen = 7;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, fromY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, fromY);
    ctx.lineTo(toX - dir * headLen, fromY - 4);
    ctx.lineTo(toX - dir * headLen, fromY + 4);
    ctx.closePath();
    ctx.fill();

    ctx.font = '600 10.5px "IBM Plex Mono", monospace';
    const textW = ctx.measureText(label).width + 8;
    const labelX = fromX + lengthPx / 2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillRect(labelX - textW / 2, fromY - 19, textW, 13);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(label, labelX, fromY - 9);
    ctx.restore();
  };

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth || 840;
    const cssH = canvas.clientHeight || 340;
    const targetW = Math.floor(cssW * dpr);
    const targetH = Math.floor(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const W = 840;
    const H = 340;
    ctx.save();
    ctx.scale(targetW / W, targetH / H);
    ctx.clearRect(0, 0, W, H);

    // Clean bright lab workbench background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    // Geometry mappings for 0 .. 1.60 m (160 cm) track
    const trackLeft = 68;
    const trackRight = 796;
    const trackSpanPx = trackRight - trackLeft;
    const toPxX = (meters: number) =>
      trackLeft + ((meters - TRACK_MIN_M) / (TRACK_MAX_M - TRACK_MIN_M)) * trackSpanPx;
    const pxPerMeter = trackSpanPx / (TRACK_MAX_M - TRACK_MIN_M);

    const benchY = 266; // Top of air track beam
    const gateAX = toPxX(GATE_A_M);
    const gateBX = toPxX(GATE_B_M);

    // Subtle millimeter/grid lines in lab stage
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.8;
    for (let cm = 0; cm <= 160; cm += 20) {
      const gx = toPxX(cm / 100);
      ctx.beginPath();
      ctx.moveTo(gx, 78);
      ctx.lineTo(gx, benchY);
      ctx.stroke();
    }

    // ---------------------------------------------------------
    // 1. TOP DIGITAL PHOTOGATE TIMERS (Đồng hồ đo hiện số)
    // ---------------------------------------------------------
    const drawDigitalTimer = (
      boxX: number,
      title: string,
      dtVal: number | null,
      accentHex: string,
      gateX: number,
      isBlocked: boolean
    ) => {
      const boxY = 12;
      const boxW = 248;
      const boxH = 54;

      // Coaxial sensor cable from timer down to photogate head
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX + boxW / 2, boxY + boxH);
      ctx.bezierCurveTo(
        boxX + boxW / 2,
        boxY + boxH + 14,
        gateX,
        boxY + boxH + 8,
        gateX,
        118
      );
      ctx.stroke();

      // Brushed metal instrument housing
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = isBlocked ? '#10b981' : '#334155';
      ctx.lineWidth = isBlocked ? 2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 7);
      ctx.fill();
      ctx.stroke();

      // Label + live status LED
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, boxX + 12, boxY + 18);

      ctx.fillStyle = isBlocked ? '#22c55e' : dtVal !== null ? accentHex : '#64748b';
      ctx.beginPath();
      ctx.arc(boxX + boxW - 16, boxY + 15, 4, 0, Math.PI * 2);
      ctx.fill();

      // LCD readout window
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(boxX + 10, boxY + 24, boxW - 20, 22, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accentHex;
      ctx.font = '700 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      const timeStr = dtVal !== null ? `Δt = ${dtVal.toFixed(4)} s` : 'Δt = --- s';
      ctx.fillText(timeStr, boxX + 18, boxY + 39);

      if (dtVal !== null && dtVal > 0) {
        const calcV = FLAG_WIDTH_M / dtVal;
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 10.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`v=${calcV.toFixed(2)} m/s`, boxX + boxW - 18, boxY + 39);
      }
    };

    const s = stateRef.current;
    drawDigitalTimer(
      68,
      'ĐỒNG HỒ ĐO HIỆN SỐ · CỔNG A',
      s.gateADt,
      '#38bdf8',
      gateAX,
      gateAActive
    );
    drawDigitalTimer(
      490,
      'ĐỒNG HỒ ĐO HIỆN SỐ · CỔNG B',
      s.gateBDt,
      '#fbbf24',
      gateBX,
      gateBActive
    );

    // ---------------------------------------------------------
    // 2. AIR TRACK BENCH, AIR HOSE & LEVELING TRIPOD FEET
    // ---------------------------------------------------------
    // Lab table base line
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(16, benchY + 48, W - 32, 6);

    // Heavy cast-iron tripod feet with knurled brass leveling screws
    [135, 725].forEach((fx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(fx - 12, benchY + 22, 24, 18);
      ctx.beginPath();
      ctx.moveTo(fx - 26, benchY + 48);
      ctx.lineTo(fx - 12, benchY + 36);
      ctx.lineTo(fx + 12, benchY + 36);
      ctx.lineTo(fx + 26, benchY + 48);
      ctx.closePath();
      ctx.fill();
      // Knurled brass screw
      ctx.fillStyle = '#d97706';
      ctx.fillRect(fx - 18, benchY + 42, 7, 6);
      ctx.fillRect(fx + 11, benchY + 42, 7, 6);
    });

    // Left compressed-air supply nozzle & flexible hose
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(14, benchY + 38);
    ctx.quadraticCurveTo(32, benchY + 38, 44, benchY + 12);
    ctx.lineTo(trackLeft, benchY + 12);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(trackLeft - 10, benchY + 2, 10, 20);
    ctx.fillStyle = '#0369a1';
    ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Khí nén', 12, benchY + 25);

    // Anodized Aluminum Air-Track Rail (top gliding ridge + metric ruler face)
    const railGrad = ctx.createLinearGradient(0, benchY, 0, benchY + 24);
    railGrad.addColorStop(0, '#e2e8f0');
    railGrad.addColorStop(0.25, '#94a3b8');
    railGrad.addColorStop(0.3, '#1e293b');
    railGrad.addColorStop(1, '#334155');
    ctx.fillStyle = railGrad;
    ctx.fillRect(trackLeft, benchY, trackSpanPx, 24);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(trackLeft, benchY, trackSpanPx, 24);

    // Air-cushion orifices along top rail
    ctx.fillStyle = '#38bdf8';
    for (let cm = 4; cm < 160; cm += 5) {
      ctx.fillRect(toPxX(cm / 100), benchY + 2, 2.5, 2);
    }

    // Precision cm ruler ticks (0 .. 160 cm)
    ctx.strokeStyle = '#cbd5e1';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 9.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    for (let cm = 0; cm <= 160; cm += 5) {
      const rx = toPxX(cm / 100);
      const isMajor = cm % 20 === 0;
      ctx.lineWidth = isMajor ? 1.3 : 0.7;
      ctx.beginPath();
      ctx.moveTo(rx, benchY + 8);
      ctx.lineTo(rx, benchY + (isMajor ? 16 : 12));
      ctx.stroke();
      if (isMajor) {
        ctx.fillText(`${cm}`, rx, benchY + 23);
      }
    }
    ctx.fillStyle = '#475569';
    ctx.font = '600 9.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('cm', trackRight, benchY + 35);

    // ---------------------------------------------------------
    // 3. TWO OPTICAL PHOTOGATES (Cổng quang điện A & B)
    // ---------------------------------------------------------
    const drawPhotogatePost = (gx: number, label: string, active: boolean) => {
      // Mounting clamp on track bottom
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gx - 8, benchY + 22, 16, 10);

      // Vertical optical support post behind rail
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx - 3, 122, 6, benchY - 122);

      // U-shaped optical fork head aligned at flag height
      const headY = 176;
      ctx.fillStyle = '#0369a1';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(gx - 15, headY - 38, 30, 22, 4);
      ctx.fill();
      ctx.stroke();

      // IR Laser beam across fork gap (down to cart flag)
      ctx.setLineDash([3, 2]);
      ctx.strokeStyle = active ? '#22c55e' : '#ef4444';
      ctx.lineWidth = active ? 2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(gx, headY - 16);
      ctx.lineTo(gx, headY + 26);
      ctx.stroke();
      ctx.setLineDash([]);

      // Indicator LED on fork head
      ctx.fillStyle = active ? '#4ade80' : '#fca5a5';
      ctx.beginPath();
      ctx.arc(gx, headY - 27, 4, 0, Math.PI * 2);
      ctx.fill();

      // Clean non-overlapping label above fork head
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, gx, 114);
    };

    drawPhotogatePost(gateAX, `CỔNG A (${GATE_A_M.toFixed(2)} m)`, gateAActive);
    drawPhotogatePost(gateBX, `CỔNG B (${GATE_B_M.toFixed(2)} m)`, gateBActive);

    // ---------------------------------------------------------
    // 4. REALISTIC DYNAMICS GLIDER CARTS WITH LIGHT-BLOCKING FLAGS
    // ---------------------------------------------------------
    const drawLabCart = (
      centerM: number,
      massKg: number,
      primaryHex: string,
      darkHex: string,
      label: string
    ) => {
      const cx = toPxX(centerM);
      const cartW = Math.max(54, Math.min(84, 50 + massKg * 26));
      const cartH = 26;
      const left = cx - cartW / 2;
      const top = benchY - cartH - 3;

      // Air cushion thin gap highlight
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.fillRect(left + 4, benchY - 3, cartW - 8, 3);

      // Slotted brass mass discs seated on central pin
      const discCount = Math.max(1, Math.min(5, Math.round(massKg * 5)));
      const pinTop = top - discCount * 4.5 - 6;
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 2, pinTop, 4, top - pinTop);
      for (let d = 0; d < discCount; d++) {
        ctx.fillStyle = d % 2 === 0 ? '#f59e0b' : '#d97706';
        ctx.fillRect(cx - 12, top - 4.5 * (d + 1), 24, 3.8);
      }

      // Light-blocking U-flag (Tấm chắn sáng d = 0.05 m) mounted cleanly beside weights
      const flagW = Math.max(18, FLAG_WIDTH_M * pxPerMeter);
      const flagH = 24;
      const flagX = cx - flagW / 2;
      const flagTop = top - 58;
      // Brass support stem for flag
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 15, top);
      ctx.lineTo(cx + 15, flagTop + flagH);
      ctx.lineTo(cx, flagTop + flagH);
      ctx.stroke();

      // Matte black anodized U-interrupter flag
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.fillRect(flagX, flagTop, flagW, flagH);
      ctx.strokeRect(flagX, flagTop, flagW, flagH);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 9.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`d=${FLAG_WIDTH_M.toFixed(2)}m`, cx, flagTop - 4);

      // Brushed metal glider saddle
      const bodyGrad = ctx.createLinearGradient(left, top, left, top + cartH);
      bodyGrad.addColorStop(0, primaryHex);
      bodyGrad.addColorStop(1, darkHex);
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(left, top, cartW, cartH, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${label} (${massKg.toFixed(1)}kg)`, cx, top + 16);

      return { left, right: left + cartW, top, cx, flagTop: flagTop - 16 };
    };

    const c1 = drawLabCart(s.x1, m1, '#0284c7', '#0369a1', 'Xe 1');
    const c2 = drawLabCart(s.x2, m2, '#f97316', '#c2410c', 'Xe 2');

    // Steel leaf-spring bumper (e > 0.3) vs magnetic/Velcro coupling plug (e <= 0.3)
    const bumperY = benchY - 16;
    if (restitution > 0.3) {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(c1.right, bumperY - 5);
      ctx.lineTo(c1.right + 6, bumperY);
      ctx.lineTo(c1.right, bumperY + 5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(c2.left, bumperY - 5);
      ctx.lineTo(c2.left - 6, bumperY);
      ctx.lineTo(c2.left, bumperY + 5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(c1.right - 1, bumperY - 6, 5, 12);
      ctx.fillRect(c2.left - 4, bumperY - 6, 5, 12);
    }

    // ---------------------------------------------------------
    // 5. VELOCITY & MOMENTUM VECTORS ABOVE FLAGS
    // ---------------------------------------------------------
    if (showVelocityVectors) {
      drawVectorArrow(
        ctx,
        c1.cx,
        c1.flagTop - 4,
        s.v1 * 55,
        '#0369a1',
        `v₁=${s.v1.toFixed(2)} m/s`
      );
      drawVectorArrow(
        ctx,
        c2.cx,
        c2.flagTop - 4,
        s.v2 * 55,
        '#c2410c',
        `v₂=${s.v2.toFixed(2)} m/s`
      );
    }

    if (showMomentumVectors) {
      const p1Now = m1 * s.v1;
      const p2Now = m2 * s.v2;
      drawVectorArrow(
        ctx,
        c1.cx,
        c1.flagTop - 28,
        p1Now * 90,
        '#059669',
        `p₁=${p1Now.toFixed(3)}`
      );
      drawVectorArrow(
        ctx,
        c2.cx,
        c2.flagTop - 28,
        p2Now * 90,
        '#b45309',
        `p₂=${p2Now.toFixed(3)}`
      );
    }

    // Status pill bottom-left
    ctx.fillStyle = s.collided ? '#047857' : '#334155';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      s.collided ? 'Trạng thái: Đã xảy ra va chạm' : 'Trạng thái: Đang chuyển động trước va chạm',
      trackLeft,
      benchY + 42
    );

    ctx.restore();
  };

  useEffect(() => {
    renderCanvas();
  });

  useEffect(() => {
    if (!isRunning) return;
    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const rawDt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;
      const dt = rawDt * (slowMotion ? 0.45 : 1);

      const cart1HalfM = Math.max(0.054, Math.min(0.084, 0.05 + m1 * 0.026));
      const cart2HalfM = Math.max(0.054, Math.min(0.084, 0.05 + m2 * 0.026));
      const minGap = cart1HalfM + cart2HalfM;

      const s = stateRef.current;
      s.x1 += s.v1 * dt;
      s.x2 += s.v2 * dt;
      s.time += dt;

      // Photogate detection: flag [x - FLAG_WIDTH_M/2, x + FLAG_WIDTH_M/2] overlaps GATE_M
      const halfFlag = FLAG_WIDTH_M / 2;
      const c1InA = Math.abs(s.x1 - GATE_A_M) <= halfFlag;
      const c2InA = Math.abs(s.x2 - GATE_A_M) <= halfFlag;
      const c1InB = Math.abs(s.x1 - GATE_B_M) <= halfFlag;
      const c2InB = Math.abs(s.x2 - GATE_B_M) <= halfFlag;

      setGateAActive(c1InA || c2InA);
      setGateBActive(c1InB || c2InB);

      if (c1InA && Math.abs(s.v1) > 0.01) {
        const measured = FLAG_WIDTH_M / Math.abs(s.v1);
        s.gateADt = measured;
        setGateADt(measured);
      } else if (c2InA && Math.abs(s.v2) > 0.01) {
        const measured = FLAG_WIDTH_M / Math.abs(s.v2);
        s.gateADt = measured;
        setGateADt(measured);
      }

      if (c2InB && Math.abs(s.v2) > 0.01) {
        const measured = FLAG_WIDTH_M / Math.abs(s.v2);
        s.gateBDt = measured;
        setGateBDt(measured);
      } else if (c1InB && Math.abs(s.v1) > 0.01) {
        const measured = FLAG_WIDTH_M / Math.abs(s.v1);
        s.gateBDt = measured;
        setGateBDt(measured);
      }

      // Collision check
      if (!s.collided && s.x2 - s.x1 <= minGap && s.v1 > s.v2) {
        s.x1 = (s.x1 + s.x2) / 2 - minGap / 2;
        s.x2 = s.x1 + minGap;
        s.v1 = v1Post;
        s.v2 = v2Post;
        s.collided = true;
        setHasCollided(true);
      }

      if (s.collided && restitution === 0) {
        s.x2 = s.x1 + minGap;
      }

      // Auto stop near track bumpers (0.04m .. 1.56m)
      if (s.x1 < 0.04 || s.x2 > 1.56 || s.x1 > 1.56 || s.x2 < 0.04) {
        setIsRunning(false);
        setGateAActive(false);
        setGateBActive(false);
        setSimTime(s.time);
        renderCanvas();
        return;
      }

      setSimTime(s.time);
      renderCanvas();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, slowMotion, m1, m2, v1Post, v2Post, restitution]);

  const applyScenario = (
    nm1: number,
    nv1: number,
    nm2: number,
    nv2: number,
    ne: number
  ) => {
    setM1(nm1);
    setV1Init(nv1);
    setM2(nm2);
    setV2Init(nv2);
    setRestitution(ne);
    resetSimulation(nv1, nv2);
  };

  const recordTrial = () => {
    const modeLabel =
      restitution === 1
        ? 'Đàn hồi (e = 1)'
        : restitution === 0
          ? 'Va chạm mềm (e = 0)'
          : `Không đàn hồi (e = ${restitution.toFixed(1)})`;
    const rec: TrialRecord = {
      id: `trial-${Date.now()}`,
      modeLabel,
      m1,
      v1Init,
      m2,
      v2Init,
      v1After: willCollide ? v1Post : v1Init,
      v2After: willCollide ? v2Post : v2Init,
      pTotalBefore,
      pTotalAfter,
      keBefore,
      keAfter,
    };
    setTrials((prev) => [rec, ...prev]);
  };

  const buildWorksheetTaskFromSim = () => {
    if (!onAttachToWorksheet) return;
    const text = `Sử dụng mô phỏng bộ thí nghiệm đệm không khí & 2 cổng quang điện (d = 0,05 m): Tiến hành 3 phép thử (đàn hồi cùng khối lượng, đàn hồi khác khối lượng, va chạm mềm e=0). Đọc thời gian chắn sáng Δt trên Đồng hồ đo hiện số ở Cổng A và Cổng B, tính vận tốc v = d/Δt và lập bảng kiểm chứng Σp trước = Σp sau.`;
    onAttachToWorksheet(text);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-white border border-sky-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-sky-50/70 border-b border-sky-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Bộ thí nghiệm Đệm không khí &amp; Cổng quang điện: Bảo toàn động lượng
                </h2>
                <p className="text-xs text-slate-600">
                  Băng đệm dài 160 cm · Tấm chắn sáng d = 0,05 m · Thời gian mô phỏng:{' '}
                  <span className="font-mono tabular-nums font-semibold">{simTime.toFixed(2)} s</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isRunning ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        simTime > 0 &&
                        (stateRef.current.x1 < 0.06 || stateRef.current.x2 > 1.54)
                      ) {
                        resetSimulation();
                        setTimeout(() => setIsRunning(true), 20);
                      } else {
                        setIsRunning(true);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    {simTime > 0 && !hasCollided ? 'Tiếp tục' : 'Chạy thí nghiệm'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsRunning(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors"
                  >
                    <Pause className="w-4 h-4" />
                    Tạm dừng
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => resetSimulation()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Đặt lại
                </button>
              </div>
            </div>

            <div className="p-4">
              <canvas
                ref={canvasRef}
                className="w-full aspect-[840/340] rounded-lg border border-slate-200 block"
              />
            </div>

            {!willCollide && (
              <div className="mx-4 mb-4 px-3.5 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                Lưu ý: Với vận tốc ban đầu <span className="font-mono">v₁ ≤ v₂</span>, hai xe không tiến lại gần nhau nên sẽ không va chạm. Hãy tăng <span className="font-mono">v₁</span> hoặc cho <span className="font-mono">v₂ ≤ 0</span>.
              </div>
            )}

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={showVelocityVectors}
                    onChange={(e) => setShowVelocityVectors(e.target.checked)}
                    className="rounded border-slate-300 text-sky-600"
                  />
                  <span>Vectơ vận tốc (v₁, v₂)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={showMomentumVectors}
                    onChange={(e) => setShowMomentumVectors(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600"
                  />
                  <span>Vectơ động lượng (p₁, p₂)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={slowMotion}
                    onChange={(e) => setSlowMotion(e.target.checked)}
                    className="rounded border-slate-300 text-sky-600"
                  />
                  <span>Chuyển động chậm (0.45×)</span>
                </label>
              </div>

              <button
                type="button"
                onClick={recordTrial}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Ghi nhận lần thử vào bảng so sánh
              </button>
            </div>
          </div>

          {/* Telemetry & Photogate Readouts */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Bảng đối chiếu đại lượng vật lí &amp; Số đo Cổng quang điện
              </h3>
              <span className="text-xs text-slate-500 font-mono">
                {gateADt ? `Cổng A: Δt=${gateADt.toFixed(4)}s` : 'Cổng A: chờ chắn sáng'} ·{' '}
                {gateBDt ? `Cổng B: Δt=${gateBDt.toFixed(4)}s` : 'Cổng B: chờ chắn sáng'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-lg bg-sky-50/60 border border-sky-200 space-y-1.5 tabular-nums font-mono">
                <p className="font-sans font-bold text-sky-900 text-xs">TRƯỚC VA CHẠM</p>
                <p>p₁ = m₁·v₁ = {p1Before.toFixed(3)} kg·m/s</p>
                <p>p₂ = m₂·v₂ = {p2Before.toFixed(3)} kg·m/s</p>
                <p className="pt-1 border-t border-sky-200 font-bold text-sky-900">
                  Tổng động lượng Σp = {pTotalBefore.toFixed(3)} kg·m/s
                </p>
                <p className="text-slate-600">Tổng động năng Wđ = {keBefore.toFixed(3)} J</p>
              </div>

              <div className="p-4 rounded-lg bg-emerald-50/60 border border-emerald-200 space-y-1.5 tabular-nums font-mono">
                <p className="font-sans font-bold text-emerald-900 text-xs">
                  SAU VA CHẠM {hasCollided ? '(ĐÃ XẢY RA)' : '(DỰ BÁO LÝ THUYẾT)'}
                </p>
                <p>
                  v₁′ = {(willCollide ? v1Post : v1Init).toFixed(2)} m/s → p₁′ = {p1After.toFixed(3)} kg·m/s
                </p>
                <p>
                  v₂′ = {(willCollide ? v2Post : v2Init).toFixed(2)} m/s → p₂′ = {p2After.toFixed(3)} kg·m/s
                </p>
                <p className="pt-1 border-t border-emerald-200 font-bold text-emerald-900">
                  Tổng động lượng Σp′ = {pTotalAfter.toFixed(3)} kg·m/s
                </p>
                <p className="text-slate-600">Tổng động năng Wđ′ = {keAfter.toFixed(3)} J</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Zone: Control & Concept Deck */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <h3 className="text-base font-bold text-slate-900">Bảng điều khiển bộ thí nghiệm</h3>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">Kịch bản chuẩn SGK Vật lí 10:</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyScenario(0.4, 0.6, 0.4, 0.0, 1.0)}
                  className="px-2.5 py-1.5 text-xs font-medium bg-sky-50 hover:bg-sky-100 text-sky-900 rounded-md border border-sky-200"
                >
                  Đàn hồi (m₁=m₂, v₂=0)
                </button>
                <button
                  type="button"
                  onClick={() => applyScenario(0.6, 0.7, 0.3, -0.4, 1.0)}
                  className="px-2.5 py-1.5 text-xs font-medium bg-sky-50 hover:bg-sky-100 text-sky-900 rounded-md border border-sky-200"
                >
                  Đàn hồi ngược chiều
                </button>
                <button
                  type="button"
                  onClick={() => applyScenario(0.5, 0.7, 0.5, 0.0, 0.0)}
                  className="px-2.5 py-1.5 text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-md border border-amber-200"
                >
                  Va chạm mềm (dính nhau)
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-sky-50/60 border border-sky-200 space-y-3">
              <p className="text-xs font-bold text-sky-900">Thông số Xe 1 (Xanh dương)</p>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1 tabular-nums">
                  <span>Khối lượng m₁</span>
                  <span className="font-mono font-semibold">{m1.toFixed(1)} kg</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={1.0}
                  step={0.1}
                  value={m1}
                  onChange={(e) => {
                    setM1(Number(e.target.value));
                    resetSimulation();
                  }}
                  className="w-full accent-sky-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1 tabular-nums">
                  <span>Vận tốc ban đầu v₁₀</span>
                  <span className="font-mono font-semibold">{v1Init.toFixed(2)} m/s</span>
                </div>
                <input
                  type="range"
                  min={-1.0}
                  max={1.2}
                  step={0.1}
                  value={v1Init}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setV1Init(val);
                    resetSimulation(val, v2Init);
                  }}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-orange-50/60 border border-orange-200 space-y-3">
              <p className="text-xs font-bold text-orange-900">Thông số Xe 2 (Cam)</p>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1 tabular-nums">
                  <span>Khối lượng m₂</span>
                  <span className="font-mono font-semibold">{m2.toFixed(1)} kg</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={1.0}
                  step={0.1}
                  value={m2}
                  onChange={(e) => {
                    setM2(Number(e.target.value));
                    resetSimulation();
                  }}
                  className="w-full accent-orange-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1 tabular-nums">
                  <span>Vận tốc ban đầu v₂₀</span>
                  <span className="font-mono font-semibold">{v2Init.toFixed(2)} m/s</span>
                </div>
                <input
                  type="range"
                  min={-1.0}
                  max={1.0}
                  step={0.1}
                  value={v2Init}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setV2Init(val);
                    resetSimulation(v1Init, val);
                  }}
                  className="w-full accent-orange-600"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium text-slate-700 tabular-nums">
                <span>Hệ số hồi phục e (loại va chạm)</span>
                <span className="font-mono font-semibold">{restitution.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={restitution}
                onChange={(e) => {
                  setRestitution(Number(e.target.value));
                  resetSimulation();
                }}
                className="w-full accent-amber-600"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRestitution(1);
                    resetSimulation();
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md border ${
                    restitution === 1
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Đàn hồi (e = 1)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestitution(0);
                    resetSimulation();
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md border ${
                    restitution === 0
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Va chạm mềm (e = 0)
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs sm:text-sm">
            <h3 className="font-bold text-slate-900">Hướng dẫn đo bằng Cổng quang điện</h3>
            <ol className="list-decimal pl-4 space-y-1.5 text-slate-700 leading-relaxed">
              <li>
                Xe 1 đi qua <strong>Cổng A (0,45 m)</strong> trước va chạm → Đồng hồ A hiển thị thời gian chắn sáng <span className="font-mono">Δt_A</span> giúp tính <span className="font-mono">v₁ = d / Δt_A</span>.
              </li>
              <li>
                Sau va chạm ở giữa băng đệm, xe chuyển động qua <strong>Cổng B (1,15 m)</strong> → Đồng hồ B đo <span className="font-mono">Δt_B</span> giúp tính vận tốc sau va chạm.
              </li>
              <li>
                So sánh tổng động lượng trước và sau va chạm trong trường hợp đàn hồi và va chạm mềm.
              </li>
            </ol>

            {hasPlan && onAttachToWorksheet && (
              <button
                type="button"
                onClick={buildWorksheetTaskFromSim}
                className="w-full py-2 px-3 text-xs font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
              >
                + Thêm nhiệm vụ mô phỏng này vào Phiếu học tập
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Recorded Simulation Trials Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Bảng so sánh các lần thử nghiệm mô phỏng ({trials.length})
            </h3>
            <p className="text-xs text-slate-500">
              Học sinh ghi lại kết quả các lần chạy mô phỏng để đối chiếu tính bảo toàn động lượng.
            </p>
          </div>
          {trials.length > 0 && (
            <button
              type="button"
              onClick={() => setTrials([])}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa bảng
            </button>
          )}
        </div>

        {trials.length === 0 ? (
          <div className="p-6 text-center text-xs sm:text-sm text-slate-500">
            Chưa có lần thử nào được ghi lại. Hãy nhấn nút <strong>“Ghi nhận lần thử vào bảng so sánh”</strong> ở thanh công cụ mô phỏng để lưu kết quả.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="p-3 border-r border-slate-200">Loại va chạm</th>
                  <th className="p-3 border-r border-slate-200">m₁ / m₂ (kg)</th>
                  <th className="p-3 border-r border-slate-200">v₁₀ / v₂₀ (m/s)</th>
                  <th className="p-3 border-r border-slate-200">v₁′ / v₂′ (m/s)</th>
                  <th className="p-3 border-r border-slate-200">Σp trước (kg·m/s)</th>
                  <th className="p-3 border-r border-slate-200">Σp sau (kg·m/s)</th>
                  <th className="p-3">Wđ trước → sau (J)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs font-mono tabular-nums">
                {trials.map((t) => (
                  <tr key={t.id}>
                    <td className="p-3 border-r border-slate-200 font-sans font-medium text-slate-800">
                      {t.modeLabel}
                    </td>
                    <td className="p-3 border-r border-slate-200">
                      {t.m1.toFixed(1)} / {t.m2.toFixed(1)}
                    </td>
                    <td className="p-3 border-r border-slate-200">
                      {t.v1Init.toFixed(2)} / {t.v2Init.toFixed(2)}
                    </td>
                    <td className="p-3 border-r border-slate-200">
                      {t.v1After.toFixed(2)} / {t.v2After.toFixed(2)}
                    </td>
                    <td className="p-3 border-r border-slate-200 font-semibold text-sky-800">
                      {t.pTotalBefore.toFixed(3)}
                    </td>
                    <td className="p-3 border-r border-slate-200 font-semibold text-emerald-800">
                      {t.pTotalAfter.toFixed(3)}
                    </td>
                    <td className="p-3 text-slate-700">
                      {t.keBefore.toFixed(3)} → {t.keAfter.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
