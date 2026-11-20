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

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // Left Stage: Shielded Sample Chamber (20x10 lattice)
      const cols = 20;
      const cell = 17;
      const chamberX = 18;
      const chamberY = 34;
      const chamberW = cols * cell + 16;
      const chamberH = 10 * cell + 16;

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`BUỒNG MẪU PHÓNG XẠ (N₀ = ${TOTAL_NUCLEI} hạt nhân)`, chamberX, 22);

      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(chamberX, chamberY, chamberW, chamberH, 8);
      ctx.fill();
      ctx.stroke();

      const startX = chamberX + 8;
      const startY = chamberY + 8;

      decayTimesRef.current.forEach((mult, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = startX + col * cell + cell / 2;
        const cy = startY + row * cell + cell / 2;
        const isDecayed = mult * halfLife <= elapsed;

        if (!isDecayed) {
          const grad = ctx.createRadialGradient(cx - 1.5, cy - 1.5, 1, cx, cy, 5.5);
          grad.addColorStop(0, '#7dd3fc');
          grad.addColorStop(0.55, '#0284c7');
          grad.addColorStop(1, '#0369a1');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, 5.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#e2e8f0';
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });

      // Clean legend below chamber
      const legY = chamberY + chamberH + 22;
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(chamberX + 6, legY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Hạt nhân mẹ (${remainingCount})`, chamberX + 16, legY + 4);

      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(chamberX + 168, legY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillText(`Hạt nhân con (${TOTAL_NUCLEI - remainingCount})`, chamberX + 178, legY + 4);

      // Right Stage: Gridded Decay Curve N(t)
      const gx = 424;
      const gy = 36;
      const gw = 372;
      const gh = 200;

      // Horizontal reference grid lines (200, 100, 50, 25)
      [1, 0.5, 0.25, 0.125].forEach((frac) => {
        const yLine = gy + gh * (1 - frac);
        ctx.strokeStyle = frac === 1 ? '#f1f5f9' : '#e2e8f0';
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
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx, gy);
        ctx.lineTo(tx, gy + gh);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${k}T`, tx, gy + gh + 15);
      });

      // Shaded area under theoretical curve
      ctx.fillStyle = 'rgba(2, 132, 199, 0.08)';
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
      ctx.lineWidth = 2.6;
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
      ctx.fillText('N(t)', gx - 16, gy - 10);
      ctx.textAlign = 'right';
      ctx.fillText('Thời gian t (chu kì T)', gx + gw, gy + gh + 29);

      // Current sample state crosshair & amber dot
      const curRatio = Math.min(4, elapsed / halfLife);
      const curX = gx + (curRatio / 4) * gw;
      const curY = gy + gh * (1 - remainingCount / TOTAL_NUCLEI);

      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(curX, gy + gh);
      ctx.lineTo(curX, curY);
      ctx.lineTo(gx, curY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#d97706';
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
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Mô phỏng Phóng xạ hạt nhân &amp; Chu kì bán rã N(t) = N₀ · 2^(-t/T)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Quan sát sự suy giảm ngẫu nhiên của số hạt nhân mẹ trong buồng mẫu theo thời gian và đối chiếu với đường cong lý thuyết.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại (t = 0)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <canvas
            ref={canvasRef}
            className="w-full aspect-[820/275] bg-white rounded-lg border border-slate-200 block"
          />
        </div>

        <div className="lg:col-span-4 space-y-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Chu kì bán rã T</span>
              <span className="font-mono tabular-nums text-sky-700">{halfLife.toFixed(1)} s</span>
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
              <span className="font-mono tabular-nums text-sky-700">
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
              className="w-full accent-amber-600"
            />
          </div>

          <div className="p-3 bg-white border border-sky-200 rounded-lg space-y-1.5 text-xs font-mono tabular-nums">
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
