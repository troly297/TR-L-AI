import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw } from 'lucide-react';

export function IdealGasBoyleSim() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Array<{ x: number; y: number; vx: number; vy: number }>>([]);

  const [volumeLiters, setVolumeLiters] = useState(4.0);
  const [temperatureK, setTemperatureK] = useState(300);
  const [moles, setMoles] = useState(0.2);
  const [running, setRunning] = useState(true);
  const [hideValues, setHideValues] = useState(false);

  // R = 0.08206 L·atm/(mol·K) -> pressure in atm
  const pressureAtm = (moles * 0.08206 * temperatureK) / volumeLiters;
  const pvProduct = pressureAtm * volumeLiters;

  useEffect(() => {
    const count = 42;
    particlesRef.current = Array.from({ length: count }, (_, i) => ({
      x: 50 + ((i * 37) % 190),
      y: 80 + ((i * 53) % 140),
      vx: (i % 2 === 0 ? 1 : -1) * (1.1 + (i % 5) * 0.32),
      vy: (i % 3 === 0 ? 1 : -1) * (1.0 + (i % 4) * 0.36),
    }));
  }, []);

  useEffect(() => {
    let rafId = 0;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || 820;
      const cssH = canvas.clientHeight || 310;
      const targetW = Math.floor(cssW * dpr);
      const targetH = Math.floor(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const W = 820;
      const H = 310;
      ctx.save();
      ctx.scale(targetW / W, targetH / H);
      ctx.clearRect(0, 0, W, H);

      // Clean lab background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // Left stage: Piston Cylinder
      const cylX = 34;
      const cylY = 52;
      const cylW = 220;
      const cylH = 228;
      const maxVol = 8.0;
      const pistonTop = cylY + cylH * (1 - volumeLiters / maxVol) - 10;
      const speedScale = Math.sqrt(temperatureK / 300) * 1.15;

      // Temperature tint for gas chamber
      const tempNorm = Math.min(1, Math.max(0, (temperatureK - 200) / 400));
      const gasR = Math.round(224 + tempNorm * 30);
      const gasG = Math.round(242 - tempNorm * 24);
      const gasB = Math.round(254 - tempNorm * 72);

      // Empty upper cylinder interior
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cylX, cylY, cylW, cylH);

      // Compressed gas fill
      ctx.fillStyle = `rgb(${gasR}, ${gasG}, ${gasB})`;
      ctx.fillRect(cylX + 3, pistonTop + 16, cylW - 6, cylY + cylH - (pistonTop + 16));

      // Graduated volume scale ticks on left outside of cylinder
      ctx.strokeStyle = '#64748b';
      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      for (let v = 1; v <= 8; v++) {
        const ty = cylY + cylH * (1 - v / maxVol);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cylX - 6, ty);
        ctx.lineTo(cylX, ty);
        ctx.stroke();
        if (v % 2 === 0) {
          ctx.fillText(`${v}L`, cylX - 8, ty + 3);
        }
      }

      // Gas particles with radial gradient glow
      const minY = pistonTop + 22;
      const maxY = cylY + cylH - 8;
      const particleColor = temperatureK >= 425 ? '#ea580c' : '#0284c7';
      for (const p of particlesRef.current) {
        if (running) {
          p.x += p.vx * speedScale;
          p.y += p.vy * speedScale;
        }
        if (p.x < cylX + 10) {
          p.x = cylX + 10;
          p.vx = Math.abs(p.vx);
        } else if (p.x > cylX + cylW - 10) {
          p.x = cylX + cylW - 10;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y < minY) {
          p.y = minY;
          p.vy = Math.abs(p.vy);
        } else if (p.y > maxY) {
          p.y = maxY;
          p.vy = -Math.abs(p.vy);
        }
        ctx.fillStyle = particleColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(p.x - 1.2, p.y - 1.2, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Brushed-steel cylinder walls (U-shape open top)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cylX, cylY);
      ctx.lineTo(cylX, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY);
      ctx.stroke();

      // Piston rod & T-handle
      const rodX = cylX + cylW / 2;
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.fillRect(rodX - 7, 18, 14, Math.max(8, pistonTop - 18));
      ctx.strokeRect(rodX - 7, 18, 14, Math.max(8, pistonTop - 18));
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(rodX - 32, 12, 64, 9, 4);
      ctx.fill();

      // Piston head with O-ring seals
      const headGrad = ctx.createLinearGradient(cylX + 3, pistonTop, cylX + 3, pistonTop + 16);
      headGrad.addColorStop(0, '#64748b');
      headGrad.addColorStop(0.5, '#94a3b8');
      headGrad.addColorStop(1, '#475569');
      ctx.fillStyle = headGrad;
      ctx.fillRect(cylX + 3, pistonTop, cylW - 6, 16);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cylX + 3, pistonTop + 2, 5, 12);
      ctx.fillRect(cylX + cylW - 8, pistonTop + 2, 5, 12);

      // Chamber telemetry strip at bottom of cylinder
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`V = ${volumeLiters.toFixed(1)} L`, cylX + 10, cylY + cylH - 10);
      ctx.textAlign = 'right';
      ctx.fillText(`T = ${temperatureK} K`, cylX + cylW - 10, cylY + cylH - 10);

      // Middle: Manifold Pipe + Analog Bourdon Pressure Gauge (Áp kế)
      const gaugeCx = 326;
      const gaugeCy = 175;
      const gaugeR = 44;

      // Manifold copper pipe from bottom-right of cylinder to gauge
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cylX + cylW, cylY + cylH - 22);
      ctx.lineTo(gaugeCx, cylY + cylH - 22);
      ctx.lineTo(gaugeCx, gaugeCy + gaugeR);
      ctx.stroke();

      // Gauge bezel
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gaugeCx, gaugeCy, gaugeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gauge scale ticks (0..6 atm spanning 240 deg)
      const startAngle = Math.PI * 0.78;
      const spanAngle = Math.PI * 1.44;
      for (let p = 0; p <= 6; p++) {
        const ang = startAngle + (p / 6) * spanAngle;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gaugeCx + Math.cos(ang) * (gaugeR - 9), gaugeCy + Math.sin(ang) * (gaugeR - 9));
        ctx.lineTo(gaugeCx + Math.cos(ang) * (gaugeR - 3), gaugeCy + Math.sin(ang) * (gaugeR - 3));
        ctx.stroke();

        ctx.fillStyle = '#475569';
        ctx.font = '600 9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          String(p),
          gaugeCx + Math.cos(ang) * (gaugeR - 16),
          gaugeCy + Math.sin(ang) * (gaugeR - 16)
        );
      }

      if (!hideValues) {
        const clampedP = Math.min(6, Math.max(0, pressureAtm));
        const pAng = startAngle + (clampedP / 6) * spanAngle;
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(gaugeCx, gaugeCy);
        ctx.lineTo(gaugeCx + Math.cos(pAng) * (gaugeR - 10), gaugeCy + Math.sin(pAng) * (gaugeR - 10));
        ctx.stroke();
      } else {
        ctx.fillStyle = '#d97706';
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', gaugeCx, gaugeCy);
      }

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(gaugeCx, gaugeCy, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.textBaseline = 'alphabetic';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText('ÁP KẾ (atm)', gaugeCx, gaugeCy - gaugeR - 10);
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#0369a1';
      ctx.fillText(hideValues ? '??? atm' : `${pressureAtm.toFixed(2)} atm`, gaugeCx, gaugeCy + 28);

      // Right stage: Isothermal p-V Curve
      const gx = 428;
      const gy = 38;
      const gw = 360;
      const gh = 232;
      const maxPlotP = 6.0;

      // Grid lines + numeric ticks
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (let p = 1; p <= 6; p++) {
        const yGrid = gy + gh - (p / maxPlotP) * gh;
        ctx.beginPath();
        ctx.moveTo(gx, yGrid);
        ctx.lineTo(gx + gw, yGrid);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(String(p), gx - 6, yGrid + 3);
      }
      for (let v = 2; v <= 8; v += 2) {
        const xGrid = gx + (v / 8.5) * gw;
        ctx.beginPath();
        ctx.moveTo(xGrid, gy);
        ctx.lineTo(xGrid, gy + gh);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'center';
        ctx.fillText(String(v), xGrid, gy + gh + 14);
      }

      // Axes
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
      ctx.fillText('p (atm)', gx - 18, gy - 10);
      ctx.textAlign = 'right';
      ctx.fillText('V (L)', gx + gw, gy + gh + 26);

      // Hyperbola p(V) = nRT / V
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      let started = false;
      for (let v = 0.7; v <= 8.2; v += 0.08) {
        const pVal = (moles * 0.08206 * temperatureK) / v;
        if (pVal > maxPlotP) continue;
        const px = gx + (v / 8.5) * gw;
        const py = gy + gh - (pVal / maxPlotP) * gh;
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      // Operating point crosshair & dot
      const curPx = gx + (volumeLiters / 8.5) * gw;
      const curPy = gy + gh - Math.min(1, pressureAtm / maxPlotP) * gh;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(curPx, gy + gh);
      ctx.lineTo(curPx, curPy);
      ctx.lineTo(gx, curPy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curPx, curPy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#92400e';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        hideValues ? '(V, p)' : `(${volumeLiters.toFixed(1)} L, ${pressureAtm.toFixed(2)} atm)`,
        Math.min(curPx + 10, gx + gw - 128),
        Math.max(curPy - 10, gy + 16)
      );

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [volumeLiters, temperatureK, moles, running, hideValues, pressureAtm]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Mô phỏng Khí lí tưởng · Định luật Boyle &amp; Đồ thị đẳng nhiệt (p–V)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Thay đổi thể tích V ở nhiệt độ không đổi T để quan sát chuyển động phân tử khí, kim áp kế và đường đẳng nhiệt p·V = const.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHideValues((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg"
          >
            {hideValues ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hideValues ? 'Hiện số đo p' : 'Ẩn số đo để HS dự đoán'}
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'Tạm dừng' : 'Chạy'}
          </button>
          <button
            type="button"
            onClick={() => {
              setVolumeLiters(4.0);
              setTemperatureK(300);
              setMoles(0.2);
              setRunning(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <canvas
            ref={canvasRef}
            className="w-full aspect-[820/310] bg-white rounded-lg border border-slate-200 block"
          />
        </div>

        <div className="lg:col-span-4 space-y-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Thể tích xi-lanh V</span>
              <span className="font-mono tabular-nums text-sky-700">{volumeLiters.toFixed(1)} L</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={8.0}
              step={0.5}
              value={volumeLiters}
              onChange={(e) => setVolumeLiters(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Nhiệt độ tuyệt đối T</span>
              <span className="font-mono tabular-nums text-sky-700">
                {temperatureK} K ({temperatureK - 273} °C)
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={600}
              step={25}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Số mol khí n</span>
              <span className="font-mono tabular-nums text-sky-700">{moles.toFixed(2)} mol</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.4}
              step={0.05}
              value={moles}
              onChange={(e) => setMoles(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </div>

          <div className="p-3 bg-white border border-sky-200 rounded-lg space-y-1.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-600">Áp suất p:</span>
              <span className="font-bold text-slate-900">
                {hideValues ? '??? atm' : `${pressureAtm.toFixed(2)} atm`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Tích p·V:</span>
              <span className="font-bold text-emerald-700">
                {hideValues ? '??? L·atm' : `${pvProduct.toFixed(2)} L·atm`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
