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

    // Subtle lab grid backdrop
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.8;
    for (let gx = 40; gx < w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }

    const trackStart = 52;
    const trackEnd = w - 105;
    const trackLen = trackEnd - trackStart;
    const trackY = h - 68;

    // Aluminum optical bench support legs
    ctx.fillStyle = '#475569';
    ctx.fillRect(trackStart + 18, trackY + 12, 12, 34);
    ctx.fillRect(trackEnd - 30, trackY + 12, 12, 34);
    ctx.fillStyle = '#334155';
    ctx.fillRect(trackStart + 8, trackY + 44, 32, 6);
    ctx.fillRect(trackEnd - 40, trackY + 44, 32, 6);

    // Metallic aluminum track rail
    const railGrad = ctx.createLinearGradient(0, trackY, 0, trackY + 14);
    railGrad.addColorStop(0, '#cbd5e1');
    railGrad.addColorStop(0.5, '#f1f5f9');
    railGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = railGrad;
    ctx.fillRect(trackStart, trackY, trackLen, 14);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(trackStart, trackY, trackLen, 14);

    // Ruler ticks (0m to 12m)
    const usableSpan = trackLen - 90;
    for (let m = 0; m <= 12; m += 1) {
      const rx = trackStart + 16 + (m / 12) * usableSpan;
      const major = m % 2 === 0;
      ctx.fillStyle = major ? '#334155' : '#94a3b8';
      ctx.fillRect(rx, trackY + 1, 1.4, major ? 8 : 5);
      if (major) {
        ctx.font = '600 10.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#475569';
        ctx.fillText(`${m}m`, rx, trackY + 28);
      }
    }

    // Photogate sensor at x = 6m
    const gateX = trackStart + 16 + (6 / 12) * usableSpan;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(gateX - 5, trackY - 62, 10, 62);
    ctx.fillStyle = state.x >= 6 ? '#10b981' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(gateX, trackY - 54, 3, 0, Math.PI * 2);
    ctx.fill();

    // Pulley at right end of bench
    const pulleyX = trackEnd + 16;
    const pulleyY = trackY - 12;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(trackEnd - 4, trackY + 4);
    ctx.lineTo(pulleyX, pulleyY);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pulleyX, pulleyY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(pulleyX, pulleyY, 3, 0, Math.PI * 2);
    ctx.fill();

    // Cart position
    const cartW = 84;
    const cartH = 38;
    const cartX = trackStart + 16 + (state.x / 12) * usableSpan;
    const cartTop = trackY - cartH - 8;

    // String from cart through pulley to hanging force weight
    const hookY = cartTop + cartH / 2;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cartX + cartW, hookY);
    ctx.lineTo(pulleyX, pulleyY - 12);
    ctx.stroke();

    const hangDrop = Math.min(h - pulleyY - 38, 22 + (state.x / 12) * 58);
    const weightY = pulleyY + 12 + hangDrop;
    ctx.beginPath();
    ctx.moveTo(pulleyX + 12, pulleyY);
    ctx.lineTo(pulleyX + 12, weightY);
    ctx.stroke();

    // Hanging force mass block
    const weightH = 18 + forceN * 1.4;
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pulleyX + 1, weightY, 22, weightH, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = '700 10.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${forceN.toFixed(1)}N`, pulleyX + 12, weightY + weightH + 13);

    // Stacked brass mass plates inside cart proportional to massKg
    const plateCount = Math.round(massKg * 2);
    for (let i = 0; i < plateCount; i++) {
      const py = cartTop - 5 - i * 4.5;
      ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#d97706';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.8;
      ctx.fillRect(cartX + 14, py, cartW - 28, 4);
      ctx.strokeRect(cartX + 14, py, cartW - 28, 4);
    }

    // Cart body with gradient
    const cartGrad = ctx.createLinearGradient(cartX, cartTop, cartX, cartTop + cartH);
    cartGrad.addColorStop(0, '#0284c7');
    cartGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = cartGrad;
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(cartX, cartTop, cartW, cartH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`m = ${massKg.toFixed(1)} kg`, cartX + cartW / 2, cartTop + 23);

    // Metallic spoked wheels
    [cartX + 18, cartX + cartW - 18].forEach((wx) => {
      const wy = trackY - 5;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, wy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(wx, wy, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Force & Acceleration Vectors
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

    // Top-left status tag
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11.5px "IBM Plex Mono", monospace';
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
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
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
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Tạm dừng' : 'Thả xe chạy'}
          </button>
          <button
            type="button"
            onClick={recordTrial}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Ghi nhận lần đo
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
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
