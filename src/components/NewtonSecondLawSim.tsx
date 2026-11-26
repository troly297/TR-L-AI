import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, RotateCcw } from 'lucide-react';

interface TrialRow {
  id: number;
  force: number;
  mass: number;
  accel: number;
  vAt2s: number;
}

function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label: string,
  labelOffsetY = -10
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len;
  const uy = dy / len;
  const head = 9;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - ux * 4, y2 - uy * 4);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * head - uy * 4.5, y2 - uy * head + ux * 4.5);
  ctx.lineTo(x2 - ux * head + uy * 4.5, y2 - uy * head - ux * 4.5);
  ctx.closePath();
  ctx.fill();

  ctx.font = '700 11.5px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, (x1 + x2) / 2, y1 + labelOffsetY);
  ctx.restore();
}

export function NewtonSecondLawSim() {
  const [forceN, setForceN] = useState(4.0);
  const [massKg, setMassKg] = useState(2.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trials, setTrials] = useState<TrialRow[]>([]);
  const [state, setState] = useState({ t: 0, x: 0, v: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const accel = forceN / massKg;

  const reset = () => {
    setIsPlaying(false);
    setState({ t: 0, x: 0, v: 0 });
  };

  useEffect(() => {
    reset();
  }, [forceN, massKg]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;

      setState((prev) => {
        if (!isPlaying) return prev;
        const nt = prev.t + dt;
        const nv = accel * nt;
        const nx = 0.5 * accel * nt * nt;
        if (nx >= 12 || nt >= 4.5) {
          setIsPlaying(false);
        }
        return { t: nt, x: Math.min(12, nx), v: nv };
      });

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, accel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 235;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Warm daylight physics lab backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#f0f9ff');
    bgGrad.addColorStop(0.7, '#f8fcff');
    bgGrad.addColorStop(1, '#eef7ff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(14, 165, 233, 0.08)';
    ctx.lineWidth = 0.8;
    for (let gx = 40; gx < w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }

    const trackStart = 52;
    const trackEnd = w - 115;
    const trackLen = trackEnd - trackStart;
    const trackY = h - 72;
    const tableY = trackY + 46;

    // Warm maple-oak lab benchtop
    const tableGrad = ctx.createLinearGradient(0, tableY, 0, h);
    tableGrad.addColorStop(0, '#fde68a');
    tableGrad.addColorStop(0.25, '#f5d08a');
    tableGrad.addColorStop(1, '#e7b974');
    ctx.fillStyle = tableGrad;
    ctx.beginPath();
    ctx.roundRect(10, tableY, w - 76, h - tableY - 4, [6, 6, 8, 8]);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Aluminum optical bench support legs with rubber feet
    [trackStart + 20, trackEnd - 32].forEach((lx) => {
      const legGrad = ctx.createLinearGradient(lx, 0, lx + 12, 0);
      legGrad.addColorStop(0, '#64748b');
      legGrad.addColorStop(0.5, '#cbd5e1');
      legGrad.addColorStop(1, '#475569');
      ctx.fillStyle = legGrad;
      ctx.fillRect(lx, trackY + 13, 12, 30);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(lx - 10, tableY - 5, 32, 6, 3);
      ctx.fill();
    });

    // Metallic aluminum track rail with glossy edge
    const railGrad = ctx.createLinearGradient(0, trackY, 0, trackY + 15);
    railGrad.addColorStop(0, '#f8fafc');
    railGrad.addColorStop(0.35, '#cbd5e1');
    railGrad.addColorStop(0.55, '#0369a1');
    railGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = railGrad;
    ctx.beginPath();
    ctx.roundRect(trackStart, trackY, trackLen, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();

    // End bumper left
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.roundRect(trackStart, trackY - 12, 6, 27, 2);
    ctx.fill();

    // Ruler ticks (0m to 12m)
    const usableSpan = trackLen - 90;
    for (let m = 0; m <= 12; m += 1) {
      const rx = trackStart + 18 + (m / 12) * usableSpan;
      const major = m % 2 === 0;
      ctx.fillStyle = major ? '#e0f2fe' : '#94a3b8';
      ctx.fillRect(rx, trackY + 2, 1.4, major ? 8 : 5);
      if (major) {
        ctx.font = '700 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0c4a6e';
        ctx.fillText(`${m}m`, rx, trackY + 29);
      }
    }

    // Photogate sensor arch at x = 6m
    const gateX = trackStart + 18 + (6 / 12) * usableSpan;
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.roundRect(gateX - 6, trackY - 64, 12, 64, [5, 5, 0, 0]);
    ctx.fill();
    ctx.fillStyle = state.x >= 6 ? '#22c55e' : '#fde047';
    ctx.beginPath();
    ctx.arc(gateX, trackY - 54, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Brass clamp & spoked pulley at right end of bench
    const pulleyX = trackEnd + 18;
    const pulleyY = trackY - 12;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(trackEnd - 4, trackY + 5);
    ctx.lineTo(pulleyX, pulleyY);
    ctx.stroke();

    const pulGrad = ctx.createRadialGradient(pulleyX - 3, pulleyY - 3, 2, pulleyX, pulleyY, 14);
    pulGrad.addColorStop(0, '#ffffff');
    pulGrad.addColorStop(0.65, '#bae6fd');
    pulGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = pulGrad;
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(pulleyX, pulleyY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating spokes tied to state.x
    const pulAngle = state.x * 3.5;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.3;
    for (let k = 0; k < 3; k++) {
      const a = pulAngle + (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(pulleyX - Math.cos(a) * 10, pulleyY - Math.sin(a) * 10);
      ctx.lineTo(pulleyX + Math.cos(a) * 10, pulleyY + Math.sin(a) * 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(pulleyX, pulleyY, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Cart position
    const cartW = 88;
    const cartH = 38;
    const cartX = trackStart + 18 + (state.x / 12) * usableSpan;
    const cartTop = trackY - cartH - 8;

    // Braided cord from cart through pulley to hanging weight hanger
    const hookY = cartTop + cartH / 2;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cartX + cartW, hookY);
    ctx.lineTo(pulleyX, pulleyY - 13);
    ctx.stroke();

    const hangDrop = Math.min(h - pulleyY - 46, 20 + (state.x / 12) * 58);
    const weightY = pulleyY + 13 + hangDrop;
    ctx.beginPath();
    ctx.moveTo(pulleyX + 13, pulleyY);
    ctx.lineTo(pulleyX + 13, weightY);
    ctx.stroke();

    // Hanging slotted brass weight discs
    const discNum = Math.max(1, Math.min(5, Math.round(forceN / 2)));
    const weightH = 12 + discNum * 4.2;
    // Hanger hook & stem
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pulleyX + 13, weightY);
    ctx.lineTo(pulleyX + 13, weightY + weightH);
    ctx.stroke();
    for (let d = 0; d < discNum; d++) {
      const wg = ctx.createLinearGradient(pulleyX + 1, 0, pulleyX + 25, 0);
      wg.addColorStop(0, '#d97706');
      wg.addColorStop(0.5, '#fde047');
      wg.addColorStop(1, '#b45309');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(pulleyX + 1, weightY + 6 + d * 4.4, 24, 3.8, 1.5);
      ctx.fill();
    }
    ctx.fillStyle = '#92400e';
    ctx.font = '700 10.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${forceN.toFixed(1)}N`, pulleyX + 13, weightY + weightH + 14);

    // Stacked brass mass plates inside cart proportional to massKg
    const plateCount = Math.round(massKg * 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cartX + cartW / 2 - 2, cartTop - plateCount * 4.5 - 6, 4, plateCount * 4.5 + 6);
    for (let i = 0; i < plateCount; i++) {
      const py = cartTop - 5 - i * 4.5;
      const pg = ctx.createLinearGradient(cartX + 14, 0, cartX + cartW - 14, 0);
      pg.addColorStop(0, '#d97706');
      pg.addColorStop(0.5, '#fde047');
      pg.addColorStop(1, '#b45309');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(cartX + 16, py, cartW - 32, 4, 1.5);
      ctx.fill();
    }

    // Cart body with smooth glossy gradient & soft shadow
    ctx.save();
    ctx.shadowColor = 'rgba(2, 132, 199, 0.22)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    const cartGrad = ctx.createLinearGradient(cartX, cartTop, cartX, cartTop + cartH);
    cartGrad.addColorStop(0, '#38bdf8');
    cartGrad.addColorStop(0.45, '#0284c7');
    cartGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = cartGrad;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cartX, cartTop, cartW, cartH, 10);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Glossy specular strip
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.roundRect(cartX + 5, cartTop + 3, cartW - 10, 6, 3);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`m = ${massKg.toFixed(1)} kg`, cartX + cartW / 2, cartTop + 24);

    // Metallic spoked wheels spinning with distance x
    const wheelAngle = state.x * 4;
    [cartX + 19, cartX + cartW - 19].forEach((wx) => {
      const wy = trackY - 5;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, wy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(wheelAngle) * 4, wy - Math.sin(wheelAngle) * 4);
      ctx.lineTo(wx + Math.cos(wheelAngle) * 4, wy + Math.sin(wheelAngle) * 4);
      ctx.stroke();
    });

    // Force & Velocity Vectors
    const fArrowLen = 28 + forceN * 10;
    drawVectorArrow(
      ctx,
      cartX + cartW + 2,
      hookY - 12,
      Math.min(pulleyX - 18, cartX + cartW + fArrowLen),
      hookY - 12,
      '#d97706',
      `F = ${forceN.toFixed(1)} N`,
      -10
    );

    if (state.v > 0.15) {
      drawVectorArrow(
        ctx,
        cartX + cartW / 2,
        cartTop - plateCount * 4.5 - 18,
        cartX + cartW / 2 + Math.min(95, state.v * 11),
        cartTop - plateCount * 4.5 - 18,
        '#059669',
        `v = ${state.v.toFixed(2)} m/s`,
        -8
      );
    }

    // Top-left crisp readout
    ctx.fillStyle = '#0c4a6e';
    ctx.font = '700 11.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`a = F/m = ${accel.toFixed(2)} m/s²`, 16, 22);

    ctx.restore();
  }, [state, forceN, massKg, accel]);

  const recordTrial = () => {
    setTrials((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        force: forceN,
        mass: massKg,
        accel,
        vAt2s: accel * 2,
      },
    ]);
  };

  return (
    <div className="bg-white border border-sky-300 rounded-2xl shadow-xs p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div>
          <h2 className="text-lg font-bold text-sky-950">
            Khảo sát Định luật II Newton: a = F / m (Lớp 10)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Thay đổi lực kéo F và khối lượng xe m để thu thập bảng số liệu kiểm chứng mối liên hệ giữa gia tốc a, F và m.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-xs"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Tạm dừng' : 'Thả xe chạy'}
          </button>
          <button
            type="button"
            onClick={recordTrial}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-950 bg-emerald-100/85 hover:bg-emerald-200/85 border border-emerald-300 rounded-xl"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-700" />
            Ghi nhận lần đo
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-sky-50 border border-sky-200 rounded-xl"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg space-y-1.5">
          <div className="flex justify-between font-semibold text-amber-950">
            <span>Hợp lực kéo F (quả nặng qua ròng rọc)</span>
            <span className="tabular-nums">{forceN.toFixed(1)} N</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={0.5}
            value={forceN}
            onChange={(e) => setForceN(Number(e.target.value))}
            className="w-full accent-amber-600"
          />
        </div>
        <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-lg space-y-1.5">
          <div className="flex justify-between font-semibold text-sky-950">
            <span>Khối lượng xe m (chồng gia trọng)</span>
            <span className="tabular-nums">{massKg.toFixed(1)} kg</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={0.5}
            value={massKg}
            onChange={(e) => setMassKg(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-[235px] border border-slate-200 rounded-xl bg-slate-50 block"
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm font-mono tabular-nums">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <p className="text-[11px] font-sans text-slate-500">Thời gian t</p>
          <p className="font-bold text-slate-900">{state.t.toFixed(2)} s</p>
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <p className="text-[11px] font-sans text-slate-500">Quãng đường x</p>
          <p className="font-bold text-slate-900">{state.x.toFixed(2)} m</p>
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
          <p className="text-[11px] font-sans text-slate-500">Vận tốc tức thời v</p>
          <p className="font-bold text-slate-900">{state.v.toFixed(2)} m/s</p>
        </div>
        <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg">
          <p className="text-[11px] font-sans text-sky-800">Gia tốc a = F / m</p>
          <p className="font-bold text-sky-900">{accel.toFixed(2)} m/s²</p>
        </div>
      </div>

      {trials.length > 0 && (
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="p-2.5 border-r border-slate-200">Lần đo</th>
                <th className="p-2.5 border-r border-slate-200">Lực F (N)</th>
                <th className="p-2.5 border-r border-slate-200">Khối lượng m (kg)</th>
                <th className="p-2.5 border-r border-slate-200">Gia tốc a (m/s²)</th>
                <th className="p-2.5">Vận tốc sau 2 s (m/s)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              {trials.map((tr) => (
                <tr key={tr.id}>
                  <td className="p-2.5 border-r border-slate-200">{tr.id}</td>
                  <td className="p-2.5 border-r border-slate-200">{tr.force.toFixed(1)}</td>
                  <td className="p-2.5 border-r border-slate-200">{tr.mass.toFixed(1)}</td>
                  <td className="p-2.5 border-r border-slate-200 font-semibold text-sky-800">
                    {tr.accel.toFixed(2)}
                  </td>
                  <td className="p-2.5">{tr.vAt2s.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
