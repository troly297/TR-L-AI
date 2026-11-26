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

      // Sunlit lab backdrop & warm oak benchtop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#f4faff');
      bgGrad.addColorStop(1, '#e8f4fc');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const benchY = H - 24;
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, H);
      benchGrad.addColorStop(0, '#eab676');
      benchGrad.addColorStop(0.25, '#d99b52');
      benchGrad.addColorStop(1, '#b77935');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, W, 24);
      ctx.strokeStyle = '#925b22';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(W, benchY);
      ctx.stroke();

      // Left stage: Borosilicate Glass Piston Cylinder
      const cylX = 36;
      const cylY = 46;
      const cylW = 216;
      const cylH = 222;
      const maxVol = 8.0;
      const pistonTop = cylY + cylH * (1 - volumeLiters / maxVol) - 10;
      const speedScale = Math.sqrt(temperatureK / 300) * 1.15;

      // Temperature tint for gas chamber & thermal base plate
      const tempNorm = Math.min(1, Math.max(0, (temperatureK - 200) / 400));
      const gasR = Math.round(218 + tempNorm * 37);
      const gasG = Math.round(244 - tempNorm * 28);
      const gasB = Math.round(255 - tempNorm * 82);

      // Thermal heating/cooling base plate under cylinder
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cylX + cylW / 2, benchY + 3, cylW * 0.56, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const plateGrad = ctx.createLinearGradient(cylX - 10, cylY + cylH, cylX + cylW + 10, cylY + cylH + 16);
      if (temperatureK >= 400) {
        plateGrad.addColorStop(0, '#f97316');
        plateGrad.addColorStop(0.5, '#fb923c');
        plateGrad.addColorStop(1, '#ea580c');
      } else if (temperatureK <= 250) {
        plateGrad.addColorStop(0, '#06b6d4');
        plateGrad.addColorStop(0.5, '#38bdf8');
        plateGrad.addColorStop(1, '#0284c7');
      } else {
        plateGrad.addColorStop(0, '#64748b');
        plateGrad.addColorStop(0.5, '#94a3b8');
        plateGrad.addColorStop(1, '#475569');
      }
      ctx.fillStyle = plateGrad;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(cylX - 10, cylY + cylH, cylW + 20, 16, 4);
      ctx.fill();
      ctx.stroke();

      // Borosilicate glass cylinder background
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.roundRect(cylX, cylY, cylW, cylH, [0, 0, 8, 8]);
      ctx.fill();

      // Compressed gas fill
      ctx.fillStyle = `rgb(${gasR}, ${gasG}, ${gasB})`;
      ctx.fillRect(cylX + 3, pistonTop + 16, cylW - 6, cylY + cylH - (pistonTop + 16) - 2);

      // Graduated volume scale ticks etched on glass wall
      ctx.strokeStyle = '#0369a1';
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      for (let v = 1; v <= 8; v++) {
        const ty = cylY + cylH * (1 - v / maxVol);
        ctx.lineWidth = v % 2 === 0 ? 1.4 : 0.9;
        ctx.beginPath();
        ctx.moveTo(cylX - 6, ty);
        ctx.lineTo(cylX + 6, ty);
        ctx.stroke();
        if (v % 2 === 0) {
          ctx.fillText(`${v}L`, cylX - 9, ty + 3);
        }
      }

      // Glossy 3D radial-shaded gas molecules
      const minY = pistonTop + 22;
      const maxY = cylY + cylH - 9;
      const isHot = temperatureK >= 425;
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
        const mGrad = ctx.createRadialGradient(p.x - 1.4, p.y - 1.4, 0.8, p.x, p.y, 4.8);
        if (isHot) {
          mGrad.addColorStop(0, '#fed7aa');
          mGrad.addColorStop(0.5, '#f97316');
          mGrad.addColorStop(1, '#c2410c');
        } else {
          mGrad.addColorStop(0, '#bae6fd');
          mGrad.addColorStop(0.5, '#0ea5e9');
          mGrad.addColorStop(1, '#0369a1');
        }
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vertical borosilicate glass highlight reflection strips
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.fillRect(cylX + 10, cylY + 4, 14, cylH - 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(cylX + cylW - 20, cylY + 4, 7, cylH - 10);

      // Thick glass cylinder rim & flanged top edge
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cylX - 5, cylY);
      ctx.lineTo(cylX, cylY);
      ctx.lineTo(cylX, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY);
      ctx.lineTo(cylX + cylW + 5, cylY);
      ctx.stroke();

      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Chrome piston rod & knurled T-handle
      const rodX = cylX + cylW / 2;
      const rodGrad = ctx.createLinearGradient(rodX - 7, 0, rodX + 7, 0);
      rodGrad.addColorStop(0, '#64748b');
      rodGrad.addColorStop(0.5, '#f1f5f9');
      rodGrad.addColorStop(1, '#475569');
      ctx.fillStyle = rodGrad;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.1;
      ctx.fillRect(rodX - 7, 18, 14, Math.max(8, pistonTop - 18));
      ctx.strokeRect(rodX - 7, 18, 14, Math.max(8, pistonTop - 18));

      const handleGrad = ctx.createLinearGradient(rodX - 34, 10, rodX - 34, 20);
      handleGrad.addColorStop(0, '#475569');
      handleGrad.addColorStop(0.5, '#1e293b');
      handleGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = handleGrad;
      ctx.beginPath();
      ctx.roundRect(rodX - 34, 10, 68, 10, 5);
      ctx.fill();

      // Machined piston head with dual black O-ring seals
      const headGrad = ctx.createLinearGradient(cylX + 3, pistonTop, cylX + 3, pistonTop + 16);
      headGrad.addColorStop(0, '#94a3b8');
      headGrad.addColorStop(0.45, '#e2e8f0');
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
      ctx.fillText(`V = ${volumeLiters.toFixed(1)} L`, cylX + 10, cylY + cylH - 9);
      ctx.textAlign = 'right';
      ctx.fillText(`T = ${temperatureK} K`, cylX + cylW - 10, cylY + cylH - 9);

      // Middle: Curved Copper Manifold Pipe + Brass-Bezel Bourdon Pressure Gauge (Áp kế)
      const gaugeCx = 326;
      const gaugeCy = 166;
      const gaugeR = 44;

      // Smooth curved copper pipe from cylinder bottom-right to gauge stem
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cylX + cylW, cylY + cylH - 22);
      ctx.bezierCurveTo(gaugeCx - 8, cylY + cylH - 22, gaugeCx, cylY + cylH - 22, gaugeCx, gaugeCy + gaugeR + 4);
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Brass hex union nut at cylinder exit & gauge base
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(cylX + cylW - 2, cylY + cylH - 29, 10, 14, 2);
      ctx.roundRect(gaugeCx - 7, gaugeCy + gaugeR - 1, 14, 10, 2);
      ctx.fill();
      ctx.stroke();

      // Gauge bezel with soft drop shadow & brass ring
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(gaugeCx, gaugeCy, gaugeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const bezelGrad = ctx.createLinearGradient(gaugeCx - gaugeR, gaugeCy - gaugeR, gaugeCx + gaugeR, gaugeCy + gaugeR);
      bezelGrad.addColorStop(0, '#fbbf24');
      bezelGrad.addColorStop(0.5, '#d97706');
      bezelGrad.addColorStop(1, '#92400e');
      ctx.strokeStyle = bezelGrad;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(gaugeCx, gaugeCy, gaugeR, 0, Math.PI * 2);
      ctx.stroke();

      // Glossy glass dial arc highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(gaugeCx, gaugeCy, gaugeR - 6, Math.PI * 1.15, Math.PI * 1.65);
      ctx.stroke();

      // Gauge scale ticks (0..6 atm)
      const startAngle = Math.PI * 0.78;
      const spanAngle = Math.PI * 1.44;
      for (let p = 0; p <= 6; p++) {
        const ang = startAngle + (p / 6) * spanAngle;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gaugeCx + Math.cos(ang) * (gaugeR - 10), gaugeCy + Math.sin(ang) * (gaugeR - 10));
        ctx.lineTo(gaugeCx + Math.cos(ang) * (gaugeR - 4), gaugeCy + Math.sin(ang) * (gaugeR - 4));
        ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.font = '700 9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          String(p),
          gaugeCx + Math.cos(ang) * (gaugeR - 17),
          gaugeCy + Math.sin(ang) * (gaugeR - 17)
        );
      }

      if (!hideValues) {
        const clampedP = Math.min(6, Math.max(0, pressureAtm));
        const pAng = startAngle + (clampedP / 6) * spanAngle;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gaugeCx, gaugeCy);
        ctx.lineTo(gaugeCx + Math.cos(pAng) * (gaugeR - 11), gaugeCy + Math.sin(pAng) * (gaugeR - 11));
        ctx.stroke();
      } else {
        ctx.fillStyle = '#d97706';
        ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', gaugeCx, gaugeCy);
      }

      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(gaugeCx, gaugeCy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.textBaseline = 'alphabetic';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText('ÁP KẾ (atm)', gaugeCx, gaugeCy - gaugeR - 10);
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#0369a1';
      ctx.fillText(hideValues ? '??? atm' : `${pressureAtm.toFixed(2)} atm`, gaugeCx, gaugeCy + 28);

      // Right stage: Rounded Sky-Tinted Card for Isothermal p-V Curve
      const cardX = 398;
      const cardY = 14;
      const cardW = 406;
      const cardH = 264;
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

      const gx = 434;
      const gy = 38;
      const gw = 352;
      const gh = 212;
      const maxPlotP = 6.0;

      // Grid lines + numeric ticks
      ctx.strokeStyle = '#e0f2fe';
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
      ctx.fillText('p (atm)', gx - 18, gy - 8);
      ctx.textAlign = 'right';
      ctx.fillText('V (L)', gx + gw, gy + gh + 24);

      // Soft sky gradient area fill under hyperbola + crisp curve
      const areaGrad = ctx.createLinearGradient(0, gy, 0, gy + gh);
      areaGrad.addColorStop(0, 'rgba(14, 165, 233, 0.22)');
      areaGrad.addColorStop(1, 'rgba(14, 165, 233, 0.02)');
      ctx.fillStyle = areaGrad;
      ctx.beginPath();
      let started = false;
      let firstX = gx;
      let lastX = gx;
      for (let v = 0.7; v <= 8.2; v += 0.08) {
        const pVal = (moles * 0.08206 * temperatureK) / v;
        if (pVal > maxPlotP) continue;
        const px = gx + (v / 8.5) * gw;
        const py = gy + gh - (pVal / maxPlotP) * gh;
        if (!started) {
          firstX = px;
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
        lastX = px;
      }
      if (started) {
        ctx.lineTo(lastX, gy + gh);
        ctx.lineTo(firstX, gy + gh);
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      started = false;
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

      // Operating point crosshair & glowing amber dot
      const curPx = gx + (volumeLiters / 8.5) * gw;
      const curPy = gy + gh - Math.min(1, pressureAtm / maxPlotP) * gh;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(curPx, gy + gh);
      ctx.lineTo(curPx, curPy);
      ctx.lineTo(gx, curPy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.beginPath();
      ctx.arc(curPx, curPy, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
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
    <div className="bg-white/95 border border-sky-300 rounded-2xl p-6 space-y-5 shadow-sm shadow-sky-200/50">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Mô phỏng Khí lí tưởng · Định luật Boyle &amp; Đồ thị đẳng nhiệt (p–V)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Thay đổi thể tích V ở nhiệt độ không đổi T để quan sát chuyển động phân tử khí trong xi-lanh thủy tinh, kim áp kế và đường đẳng nhiệt p·V = const.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHideValues((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition-colors"
          >
            {hideValues ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hideValues ? 'Hiện số đo p' : 'Ẩn số đo để HS dự đoán'}
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-sm transition-all"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-sky-50/50 border border-sky-200 rounded-2xl p-3">
          <canvas
            ref={canvasRef}
            className="w-full aspect-[820/310] bg-white rounded-xl border border-sky-200 block shadow-inner"
          />
        </div>

        <div className="lg:col-span-4 space-y-4 bg-gradient-to-br from-sky-50/80 via-white to-cyan-50/70 border border-sky-200 rounded-2xl p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Thể tích xi-lanh V</span>
              <span className="font-mono tabular-nums text-sky-700 font-bold">{volumeLiters.toFixed(1)} L</span>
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
              <span className="font-mono tabular-nums text-orange-600 font-bold">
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
              className="w-full accent-orange-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Số mol khí n</span>
              <span className="font-mono tabular-nums text-emerald-700 font-bold">{moles.toFixed(2)} mol</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.4}
              step={0.05}
              value={moles}
              onChange={(e) => setMoles(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div className="p-3.5 bg-white border border-sky-300 rounded-xl space-y-1.5 text-xs font-mono tabular-nums shadow-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Áp suất p:</span>
              <span className="font-bold text-sky-900">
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
