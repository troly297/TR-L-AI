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

                // Smooth deep ocean -> bright aqua ripple palette
                data[p++] = Math.round(12 + t * t * 185);
                data[p++] = Math.round(74 + t * 155);
                data[p++] = Math.round(110 + t * 142);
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
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.lineWidth = 1;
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

          // Lines from S1, S2 to Probe M
          const p1x = s1.x * scaleX;
          const p1y = s1.y * scaleY;
          const p2x = s2.x * scaleX;
          const p2y = s2.y * scaleY;
          const pmx = probe.x * scaleX;
          const pmy = probe.y * scaleY;

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(pmx, pmy);
          ctx.moveTo(p2x, p2y);
          ctx.lineTo(pmx, pmy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Source emitters with glow
          [
            { x: p1x, y: p1y, label: 'S₁' },
            { x: p2x, y: p2y, label: 'S₂' },
          ].forEach((pt) => {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 13, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ef4444';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(pt.label, pt.x, pt.y + 22);
          });

          // Precision Probe Target Crosshair M
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pmx, pmy, 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(pmx, pmy, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Probe pill badge
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
          ctx.beginPath();
          ctx.roundRect(pmx + 14, pmy - 14, 34, 22, 5);
          ctx.fill();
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
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Giao thoa Sóng cơ 2 nguồn kết hợp (Lớp 11)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Nhấn chuột vào bất kỳ vị trí nào trên mặt nước để đặt đầu dò M và kiểm chứng điều kiện cực đại d₂ - d₁ = kλ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={showCrestRings}
              onChange={(e) => setShowCrestRings(e.target.checked)}
              className="rounded border-slate-300 text-sky-600"
            />
            <span>Hiện vòng gợn sóng</span>
          </label>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Tạm dừng sóng' : 'Chạy sóng'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Bước sóng λ (quy ước)</span>
            <span className="tabular-nums text-sky-700">{(wavelengthPx / 20).toFixed(1)} cm</span>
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
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Khoảng cách 2 nguồn S₁S₂</span>
            <span className="tabular-nums text-sky-700">{(sourceDistPx / 20).toFixed(1)} cm</span>
          </div>
          <input
            type="range"
            min={80}
            max={260}
            step={10}
            value={sourceDistPx}
            onChange={(e) => setSourceDistPx(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="w-full h-[320px] border border-slate-200 rounded-xl cursor-crosshair block"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm font-mono tabular-nums">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <p className="text-[11px] font-sans text-slate-500">Khoảng cách d₁ = S₁M</p>
          <p className="font-bold text-slate-900">{(d1 / 20).toFixed(2)} cm</p>
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <p className="text-[11px] font-sans text-slate-500">Khoảng cách d₂ = S₂M</p>
          <p className="font-bold text-slate-900">{(d2 / 20).toFixed(2)} cm</p>
        </div>
        <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg">
          <p className="text-[11px] font-sans text-sky-800">Tỉ số (d₂ - d₁) / λ</p>
          <p className="font-bold text-sky-900">{pathDiffLambda.toFixed(2)}</p>
        </div>
        <div
          className={`p-3 border rounded-lg font-sans ${
            isMax
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : isMin
                ? 'bg-amber-50 border-amber-200 text-amber-900'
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
