import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

const TOTAL_NUCLEI = 200;

export function RadioactiveDecaySim() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [halfLife, setHalfLife] = useState(4.0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);

  const decayTimesRef = useRef<number[]>(
    Array.from({ length: TOTAL_NUCLEI }, (_, idx) => {
      const seed = Math.sin(idx * 12.9898 + 78.233) * 43758.5453;
      const u = Math.max(0.015, Math.min(0.995, seed - Math.floor(seed)));
      return -Math.log2(u);
    })
  );

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setElapsed((prev) => {
        const next = prev + dt;
        if (next >= halfLife * 4) {
          setRunning(false);
          return halfLife * 4;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running, halfLife]);

  const remainingCount = decayTimesRef.current.filter(
    (mult) => mult * halfLife > elapsed
  ).length;
  const theoreticalRemaining = TOTAL_NUCLEI * Math.pow(2, -elapsed / halfLife);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || 820;
      const cssH = canvas.clientHeight || 275;
      const targetW = Math.floor(cssW * dpr);
      const targetH = Math.floor(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const W = 820;
      const H = 275;
      ctx.save();
      ctx.scale(targetW / W, targetH / H);
      ctx.clearRect(0, 0, W, H);

      // Sunlit lab backdrop & warm oak benchtop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#f4faff');
      bgGrad.addColorStop(1, '#e8f4fc');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const benchY = H - 22;
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, H);
      benchGrad.addColorStop(0, '#eab676');
      benchGrad.addColorStop(0.25, '#d99b52');
      benchGrad.addColorStop(1, '#b77935');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, W, 22);
      ctx.strokeStyle = '#925b22';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(W, benchY);
      ctx.stroke();

      // Left Stage: Realistic Shielded Lead-Glass Sample Chamber (20x10 lattice)
      const cols = 20;
      const cell = 16.5;
      const chamberX = 18;
      const chamberY = 34;
      const chamberW = cols * cell + 18;
      const chamberH = 10 * cell + 18;

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`BUỒNG MẪU PHÓNG XẠ (N₀ = ${TOTAL_NUCLEI} hạt nhân)`, chamberX, 21);

      // Soft drop shadow under chamber on workbench
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(chamberX + chamberW / 2, benchY + 2, chamberW * 0.52, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outer protective chamfered lead-alloy chassis
      const frameGrad = ctx.createLinearGradient(chamberX - 6, chamberY - 6, chamberX + chamberW + 6, chamberY + chamberH + 6);
      frameGrad.addColorStop(0, '#475569');
      frameGrad.addColorStop(0.5, '#64748b');
      frameGrad.addColorStop(1, '#334155');
      ctx.fillStyle = frameGrad;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(chamberX - 5, chamberY - 5, chamberW + 10, chamberH + 10, 11);
      ctx.fill();
      ctx.stroke();

      // Amber radiation-safety corner trim
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(chamberX + 12, chamberY - 5);
      ctx.lineTo(chamberX - 5, chamberY - 5);
      ctx.lineTo(chamberX - 5, chamberY + 12);
      ctx.moveTo(chamberX + chamberW - 12, chamberY + chamberH + 5);
      ctx.lineTo(chamberX + chamberW + 5, chamberY + chamberH + 5);
      ctx.lineTo(chamberX + chamberW + 5, chamberY + chamberH - 12);
      ctx.stroke();

      // Lead-glass viewport interior
      ctx.fillStyle = '#f0f9ff';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(chamberX, chamberY, chamberW, chamberH, 7);
      ctx.fill();
      ctx.stroke();

      // Geiger-Müller detector probe mounted on right wall of chamber
      const probeX = chamberX + chamberW + 5;
      const probeY = chamberY + chamberH / 2 - 14;
      const probeGrad = ctx.createLinearGradient(probeX, probeY, probeX, probeY + 28);
      probeGrad.addColorStop(0, '#cbd5e1');
      probeGrad.addColorStop(0.5, '#f8fafc');
      probeGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = probeGrad;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(probeX, probeY, 26, 28, [0, 6, 6, 0]);
      ctx.fill();
      ctx.stroke();

      // Indicator LED on Geiger probe
      ctx.fillStyle = running ? '#10b981' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(probeX + 13, probeY + 14, 4, 0, Math.PI * 2);
      ctx.fill();

      // Curved sensor cable down to benchtop
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(probeX + 26, probeY + 14);
      ctx.bezierCurveTo(probeX + 42, probeY + 14, probeX + 42, benchY - 6, probeX + 16, benchY - 2);
      ctx.stroke();

      const startX = chamberX + 9;
      const startY = chamberY + 9;

      decayTimesRef.current.forEach((mult, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = startX + col * cell + cell / 2;
        const cy = startY + row * cell + cell / 2;
        const isDecayed = mult * halfLife <= elapsed;

        if (!isDecayed) {
          // Luminous glossy cyan-teal parent nucleus
          const grad = ctx.createRadialGradient(cx - 1.6, cy - 1.6, 0.9, cx, cy, 5.8);
          grad.addColorStop(0, '#a5f3fc');
          grad.addColorStop(0.5, '#0ea5e9');
          grad.addColorStop(1, '#0369a1');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Soft pearlescent silver-lavender daughter nucleus
          const dGrad = ctx.createRadialGradient(cx - 1.2, cy - 1.2, 0.8, cx, cy, 4.6);
          dGrad.addColorStop(0, '#ffffff');
          dGrad.addColorStop(0.65, '#cbd5e1');
          dGrad.addColorStop(1, '#94a3b8');
          ctx.fillStyle = dGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Diagonal glass sheen reflection across viewport
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.moveTo(chamberX + 14, chamberY);
      ctx.lineTo(chamberX + 68, chamberY);
      ctx.lineTo(chamberX + 22, chamberY + chamberH);
      ctx.lineTo(chamberX, chamberY + chamberH);
      ctx.lineTo(chamberX, chamberY + 26);
      ctx.closePath();
      ctx.fill();

      // Clean legend below chamber
      const legY = chamberY + chamberH + 22;
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(chamberX + 6, legY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Hạt nhân mẹ (${remainingCount})`, chamberX + 16, legY + 4);

      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(chamberX + 168, legY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillText(`Hạt nhân con (${TOTAL_NUCLEI - remainingCount})`, chamberX + 178, legY + 4);

      // Right Stage: Rounded Sky-Tinted Card for Gridded Decay Curve N(t)
      const cardX = 408;
      const cardY = 12;
      const cardW = 398;
      const cardH = 236;
      ctx.save();
      ctx.shadowColor = 'rgba(14, 165, 233, 0.1)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#f8fcff';
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 12);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 12);
      ctx.stroke();

      const gx = 442;
      const gy = 34;
      const gw = 348;
      const gh = 178;

      // Horizontal reference grid lines (200, 100, 50, 25)
      [1, 0.5, 0.25, 0.125].forEach((frac) => {
        const yLine = gy + gh * (1 - frac);
        ctx.strokeStyle = frac === 1 ? '#e0f2fe' : '#bae6fd';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, yLine);
        ctx.lineTo(gx + gw, yLine);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(TOTAL_NUCLEI * frac)}`, gx - 6, yLine + 3);
      });

      // Vertical T, 2T, 3T, 4T grid lines
      [1, 2, 3, 4].forEach((k) => {
        const tx = gx + (k / 4) * gw;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx, gy);
        ctx.lineTo(tx, gy + gh);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${k}T`, tx, gy + gh + 14);
      });

      // Sky-teal gradient area under theoretical curve
      const areaGrad = ctx.createLinearGradient(0, gy, 0, gy + gh);
      areaGrad.addColorStop(0, 'rgba(14, 165, 233, 0.24)');
      areaGrad.addColorStop(1, 'rgba(20, 184, 166, 0.03)');
      ctx.fillStyle = areaGrad;
      ctx.beginPath();
      ctx.moveTo(gx, gy + gh);
      for (let i = 0; i <= 100; i++) {
        const ratio = (i / 100) * 4;
        const nVal = Math.pow(2, -ratio);
        ctx.lineTo(gx + (ratio / 4) * gw, gy + gh * (1 - nVal));
      }
      ctx.lineTo(gx + gw, gy + gh);
      ctx.closePath();
      ctx.fill();

      // Theoretical curve N = N0 * 2^(-t/T)
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const ratio = (i / 100) * 4;
        const nVal = Math.pow(2, -ratio);
        const px = gx + (ratio / 4) * gw;
        const py = gy + gh * (1 - nVal);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Main axes
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('N(t)', gx - 16, gy - 8);
      ctx.textAlign = 'right';
      ctx.fillText('Thời gian t (chu kì T)', gx + gw, gy + gh + 27);

      // Current sample state crosshair & glowing amber dot
      const curRatio = Math.min(4, elapsed / halfLife);
      const curX = gx + (curRatio / 4) * gw;
      const curY = gy + gh * (1 - remainingCount / TOTAL_NUCLEI);

      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(curX, gy + gh);
      ctx.lineTo(curX, curY);
      ctx.lineTo(gx, curY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.beginPath();
      ctx.arc(curX, curY, 10.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curX, curY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#92400e';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `N=${remainingCount}`,
        Math.min(curX + 8, gx + gw - 52),
        Math.max(curY - 8, gy + 14)
      );

      ctx.restore();
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [elapsed, halfLife, remainingCount]);

  return (
    <div className="bg-white/95 border border-sky-300 rounded-2xl p-6 space-y-5 shadow-sm shadow-sky-200/50">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Mô phỏng Phóng xạ hạt nhân &amp; Chu kì bán rã N(t) = N₀ · 2^(-t/T)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Quan sát sự suy giảm ngẫu nhiên của số hạt nhân mẹ trong buồng mẫu chì-thủy tinh kèm đầu dò Geiger-Müller và đối chiếu với đường cong lý thuyết.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-sm transition-all"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Tạm dừng' : 'Bắt đầu phân rã'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setElapsed(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại (t = 0)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-sky-50/50 border border-sky-200 rounded-2xl p-3">
          <canvas
            ref={canvasRef}
            className="w-full aspect-[820/275] bg-white rounded-xl border border-sky-200 block shadow-inner"
          />
        </div>

        <div className="lg:col-span-4 space-y-4 bg-gradient-to-br from-sky-50/80 via-white to-amber-50/60 border border-sky-200 rounded-2xl p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Chu kì bán rã T</span>
              <span className="font-mono tabular-nums text-sky-700 font-bold">{halfLife.toFixed(1)} s</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={8.0}
              step={0.5}
              value={halfLife}
              onChange={(e) => {
                setRunning(false);
                setElapsed(0);
                setHalfLife(Number(e.target.value));
              }}
              className="w-full accent-sky-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Kéo nhanh thời gian t</span>
              <span className="font-mono tabular-nums text-amber-700 font-bold">
                {elapsed.toFixed(1)} s ({(elapsed / halfLife).toFixed(2)} T)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={halfLife * 4}
              step={0.2}
              value={elapsed}
              onChange={(e) => {
                setRunning(false);
                setElapsed(Number(e.target.value));
              }}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="p-3.5 bg-white border border-sky-300 rounded-xl space-y-1.5 text-xs font-mono tabular-nums shadow-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Số hạt còn lại N(mẫu):</span>
              <span className="font-bold text-sky-700">{remainingCount} / {TOTAL_NUCLEI}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Theo công thức N₀·2^(-t/T):</span>
              <span className="font-bold text-slate-900">{theoreticalRemaining.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Đã phân rã ΔN:</span>
              <span className="font-bold text-amber-700">{TOTAL_NUCLEI - remainingCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
