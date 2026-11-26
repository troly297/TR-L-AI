import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function WaveInterferenceSim() {
  const [wavelengthPx, setWavelengthPx] = useState(40);
  const [sourceDistPx, setSourceDistPx] = useState(140);
  const [probe, setProbe] = useState({ x: 460, y: 110 });
  const [isPlaying, setIsPlaying] = useState(true);
  const [showCrestRings, setShowCrestRings] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);

  const logicalW = 800;
  const logicalH = 320;
  const s1 = { x: logicalW / 2 - sourceDistPx / 2, y: 190 };
  const s2 = { x: logicalW / 2 + sourceDistPx / 2, y: 190 };

  const d1 = Math.hypot(probe.x - s1.x, probe.y - s1.y);
  const d2 = Math.hypot(probe.x - s2.x, probe.y - s2.y);
  const pathDiffLambda = (d2 - d1) / wavelengthPx;
  const nearestInt = Math.round(pathDiffLambda);
  const nearestHalf = Math.round(pathDiffLambda - 0.5) + 0.5;
  const isMax = Math.abs(pathDiffLambda - nearestInt) < 0.18;
  const isMin = Math.abs(pathDiffLambda - nearestHalf) < 0.18;

  useEffect(() => {
    let rafId = 0;

    const render = () => {
      if (isPlaying) {
        phaseRef.current += 0.085;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const cw = canvas.clientWidth || logicalW;
          const ch = canvas.clientHeight || logicalH;
          if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
            canvas.width = Math.floor(cw * dpr);
            canvas.height = Math.floor(ch * dpr);
          }

          // Fast high-resolution offscreen ImageData buffer (320x128 upscaled smoothly)
          const bufW = 320;
          const bufH = 128;
          if (!offscreenRef.current) {
            offscreenRef.current = document.createElement('canvas');
            offscreenRef.current.width = bufW;
            offscreenRef.current.height = bufH;
          }
          const off = offscreenRef.current;
          const octx = off.getContext('2d');
          if (octx) {
            const img = octx.createImageData(bufW, bufH);
            const data = img.data;
            const k = (2 * Math.PI) / wavelengthPx;
            const ph = phaseRef.current;
            const sxRatio = logicalW / bufW;
            const syRatio = logicalH / bufH;

            let p = 0;
            for (let by = 0; by < bufH; by++) {
              const ly = by * syRatio;
              const dy1 = ly - s1.y;
              const dy2 = ly - s2.y;
              const dy1Sq = dy1 * dy1;
              const dy2Sq = dy2 * dy2;
              for (let bx = 0; bx < bufW; bx++) {
                const lx = bx * sxRatio;
                const r1 = Math.sqrt((lx - s1.x) * (lx - s1.x) + dy1Sq);
                const r2 = Math.sqrt((lx - s2.x) * (lx - s2.x) + dy2Sq);
                const amp = Math.cos(k * r1 - ph) + Math.cos(k * r2 - ph);
                const t = (amp + 2) * 0.25; // 0..1

                // Luminous, crystal-clear aqua -> bright cyan -> sunlit pearl crest palette
                data[p++] = Math.round(14 + Math.pow(t, 1.65) * 205);
                data[p++] = Math.round(126 + t * 120);
                data[p++] = Math.round(182 + Math.sqrt(t) * 72);
                data[p++] = 255;
              }
            }
            octx.putImageData(img, 0, 0);
          }

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(off, 0, 0, cw, ch);

          const scaleX = cw / logicalW;
          const scaleY = ch / logicalH;

          // Subtle concentric wavefront crest rings from S1 & S2
          if (showCrestRings) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.lineWidth = 1.1;
            const offset = ((phaseRef.current / (2 * Math.PI)) * wavelengthPx) % wavelengthPx;
            for (let r = offset; r < 560; r += wavelengthPx) {
              if (r <= 2) continue;
              ctx.beginPath();
              ctx.arc(s1.x * scaleX, s1.y * scaleY, r * scaleX, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(s2.x * scaleX, s2.y * scaleY, r * scaleX, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // Translucent Acrylic Ripple Tank Walls & Corner Brackets (Khay sóng thí nghiệm)
          const tankRim = 8;
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
          ctx.lineWidth = tankRim * 2;
          ctx.strokeRect(0, 0, cw, ch);

          ctx.strokeStyle = 'rgba(14, 165, 233, 0.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(tankRim, tankRim, cw - tankRim * 2, ch - tankRim * 2);

          // Brushed steel corner brackets on the acrylic tank
          const brk = 20;
          ctx.fillStyle = '#94a3b8';
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1;
          [
            [2, 2],
            [cw - brk - 2, 2],
            [2, ch - brk - 2],
            [cw - brk - 2, ch - brk - 2],
          ].forEach(([bx, by]) => {
            ctx.beginPath();
            ctx.roundRect(bx, by, brk, 7, 2);
            ctx.fill();
            ctx.stroke();
          });

          // Lines from S1, S2 to Probe M
          const p1x = s1.x * scaleX;
          const p1y = s1.y * scaleY;
          const p2x = s2.x * scaleX;
          const p2y = s2.y * scaleY;
          const pmx = probe.x * scaleX;
          const pmy = probe.y * scaleY;

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(pmx, pmy);
          ctx.moveTo(p2x, p2y);
          ctx.lineTo(pmx, pmy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Mechanical Vibrator Crossbeam at bottom + Dual Articulated Dipper Arms
          const barW = Math.max(180 * scaleX, Math.abs(p2x - p1x) + 64);
          const barX = (p1x + p2x) / 2 - barW / 2;
          const barY = ch - 18;
          const barGrad = ctx.createLinearGradient(barX, barY, barX, barY + 13);
          barGrad.addColorStop(0, '#e2e8f0');
          barGrad.addColorStop(0.5, '#cbd5e1');
          barGrad.addColorStop(1, '#64748b');
          ctx.fillStyle = barGrad;
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, 13, 5);
          ctx.fill();
          ctx.stroke();

          // Dipper arms extending smoothly from vibrator bar up to S1 & S2
          [
            { x: p1x, y: p1y, label: 'S₁' },
            { x: p2x, y: p2y, label: 'S₂' },
          ].forEach((pt) => {
            // Soft shadow under dipper arm on water surface
            ctx.strokeStyle = 'rgba(12, 74, 110, 0.28)';
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(pt.x + 4, barY + 4);
            ctx.quadraticCurveTo(pt.x + 5, (barY + pt.y) / 2, pt.x + 3, pt.y + 3);
            ctx.stroke();

            // Chrome articulated arm
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(pt.x, barY + 2);
            ctx.quadraticCurveTo(pt.x + 1, (barY + pt.y) / 2, pt.x, pt.y);
            ctx.stroke();

            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(pt.x - 1.5, barY + 2);
            ctx.lineTo(pt.x - 1.5, pt.y);
            ctx.stroke();

            // Brass clamping collar on the bottom crossbeam
            ctx.fillStyle = '#f59e0b';
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(pt.x - 7, barY - 3, 14, 11, 3);
            ctx.fill();
            ctx.stroke();

            // Glowing vibrator tip touching water
            ctx.fillStyle = 'rgba(249, 115, 22, 0.32)';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 13, 0, Math.PI * 2);
            ctx.fill();

            const tipGrad = ctx.createRadialGradient(pt.x - 2, pt.y - 2, 1, pt.x, pt.y, 7);
            tipGrad.addColorStop(0, '#fed7aa');
            tipGrad.addColorStop(0.45, '#f97316');
            tipGrad.addColorStop(1, '#c2410c');
            ctx.fillStyle = tipGrad;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 6.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Crisp pill label for S1 / S2
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.beginPath();
            ctx.roundRect(pt.x - 13, pt.y + 11, 26, 17, 5);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(pt.label, pt.x, pt.y + 23);
          });

          // Precision Probe Target Crosshair M with soft emerald halo
          ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
          ctx.beginPath();
          ctx.arc(pmx, pmy, 15, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(pmx, pmy, 11, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#34d399';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(pmx, pmy, 4.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Probe pill badge
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.beginPath();
          ctx.roundRect(pmx + 14, pmy - 14, 34, 22, 6);
          ctx.fill();
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 11.5px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('M', pmx + 31, pmy + 1);

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, wavelengthPx, sourceDistPx, probe, showCrestRings, s1.x, s1.y, s2.x, s2.y]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * logicalW;
    const ly = ((e.clientY - rect.top) / rect.height) * logicalH;
    setProbe({
      x: Math.round(Math.max(16, Math.min(logicalW - 16, lx))),
      y: Math.round(Math.max(16, Math.min(logicalH - 16, ly))),
    });
  };

  return (
    <div className="bg-white/95 border border-sky-300 rounded-2xl p-6 space-y-5 shadow-sm shadow-sky-200/50">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Giao thoa Sóng cơ 2 nguồn kết hợp (Lớp 11)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Nhấn chuột vào bất kỳ vị trí nào trên mặt nước khay thí nghiệm để đặt đầu dò M và kiểm chứng điều kiện cực đại d₂ - d₁ = kλ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-900 bg-sky-50 border border-sky-200 px-3 py-2 rounded-xl cursor-pointer hover:bg-sky-100 transition-colors">
            <input
              type="checkbox"
              checked={showCrestRings}
              onChange={(e) => setShowCrestRings(e.target.checked)}
              className="rounded border-sky-300 text-sky-600"
            />
            <span>Hiện vòng gợn sóng</span>
          </label>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-sm transition-all"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Tạm dừng sóng' : 'Chạy sóng'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3 bg-sky-50/70 border border-sky-200 rounded-xl space-y-1">
          <div className="flex justify-between font-semibold text-slate-800">
            <span>Bước sóng λ (quy ước)</span>
            <span className="tabular-nums text-sky-700 font-bold">{(wavelengthPx / 20).toFixed(1)} cm</span>
          </div>
          <input
            type="range"
            min={24}
            max={70}
            step={4}
            value={wavelengthPx}
            onChange={(e) => setWavelengthPx(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="p-3 bg-cyan-50/70 border border-cyan-200 rounded-xl space-y-1">
          <div className="flex justify-between font-semibold text-slate-800">
            <span>Khoảng cách 2 nguồn S₁S₂</span>
            <span className="tabular-nums text-cyan-700 font-bold">{(sourceDistPx / 20).toFixed(1)} cm</span>
          </div>
          <input
            type="range"
            min={80}
            max={260}
            step={10}
            value={sourceDistPx}
            onChange={(e) => setSourceDistPx(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="w-full h-[320px] border-2 border-sky-200 rounded-2xl cursor-crosshair block shadow-inner"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm font-mono tabular-nums">
        <div className="p-3 bg-sky-50/60 border border-sky-200 rounded-xl">
          <p className="text-[11px] font-sans text-slate-600">Khoảng cách d₁ = S₁M</p>
          <p className="font-bold text-slate-900">{(d1 / 20).toFixed(2)} cm</p>
        </div>
        <div className="p-3 bg-cyan-50/60 border border-cyan-200 rounded-xl">
          <p className="text-[11px] font-sans text-slate-600">Khoảng cách d₂ = S₂M</p>
          <p className="font-bold text-slate-900">{(d2 / 20).toFixed(2)} cm</p>
        </div>
        <div className="p-3 bg-sky-100/70 border border-sky-300 rounded-xl">
          <p className="text-[11px] font-sans text-sky-900">Tỉ số (d₂ - d₁) / λ</p>
          <p className="font-bold text-sky-950">{pathDiffLambda.toFixed(2)}</p>
        </div>
        <div
          className={`p-3 border rounded-xl font-sans ${
            isMax
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : isMin
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          <p className="text-[11px] opacity-80">Trạng thái tại điểm M</p>
          <p className="font-bold text-xs sm:text-sm">
            {isMax
              ? `Gần cực đại (k ≈ ${nearestInt})`
              : isMin
                ? `Gần cực tiểu (k+0,5 ≈ ${nearestHalf})`
                : 'Điểm dao động trung gian'}
          </p>
        </div>
      </div>
    </div>
  );
}
