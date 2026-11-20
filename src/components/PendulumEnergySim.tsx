import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw } from 'lucide-react';

export function PendulumEnergySim() {
  const [lengthM, setLengthM] = useState(1.2);
  const [massKg, setMassKg] = useState(1.0);
  const [angleDeg, setAngleDeg] = useState(35);
  const [damping, setDamping] = useState(0);
  const [hideValues, setHideValues] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const stateRef = useRef({ theta: (35 * Math.PI) / 180, omega: 0, t: 0 });
  const [readout, setReadout] = useState({ thetaDeg: 35, v: 0, ke: 0, pe: 0, total: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const g = 9.81;

  const resetSim = (newDeg = angleDeg) => {
    const rad = (newDeg * Math.PI) / 180;
    stateRef.current = { theta: rad, omega: 0, t: 0 };
    const h = lengthM * (1 - Math.cos(rad));
    const pe = massKg * g * h;
    setReadout({ thetaDeg: newDeg, v: 0, ke: 0, pe, total: pe });
  };

  useEffect(() => {
    resetSim(angleDeg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [angleDeg, lengthM, massKg]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;

      const s = stateRef.current;
      if (isPlaying) {
        const sub = 4;
        const hDt = dt / sub;
        for (let i = 0; i < sub; i++) {
          const alpha = -(g / lengthM) * Math.sin(s.theta) - damping * s.omega;
          s.omega += alpha * hDt;
          s.theta += s.omega * hDt;
        }
        s.t += dt;
      }

      const v = s.omega * lengthM;
      const h = lengthM * (1 - Math.cos(s.theta));
      const ke = 0.5 * massKg * v * v;
      const pe = massKg * g * h;
      setReadout({
        thetaDeg: (s.theta * 180) / Math.PI,
        v,
        ke,
        pe,
        total: ke + pe,
      });

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const w = canvas.clientWidth || 820;
          const ht = canvas.clientHeight || 310;
          if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(ht * dpr)) {
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(ht * dpr);
          }

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, w, ht);

          // Crisp lab background
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(0, 0, w, ht);

          const pivotX = Math.max(220, w * 0.36);
          const pivotY = 44;
          const pxLen = 88 + lengthM * 62;
          const bobX = pivotX + Math.sin(s.theta) * pxLen;
          const bobY = pivotY + Math.cos(s.theta) * pxLen;

          // Laboratory Retort Stand (vertical post left of arc + base + cross-clamp)
          const standX = pivotX - 165;
          const baseY = ht - 22;
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.roundRect(standX - 38, baseY, 150, 12, 3);
          ctx.fill();
          ctx.fillStyle = '#64748b';
          ctx.fillRect(standX - 4, 26, 8, baseY - 26);
          ctx.fillStyle = '#475569';
          ctx.fillRect(standX - 6, 36, 178, 8);
          // Clamp bosshead
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.roundRect(pivotX - 9, 32, 18, 16, 3);
          ctx.fill();

          // Semi-transparent 180-degree protractor at pivot
          ctx.save();
          ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(pivotX, pivotY, 46, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          for (let deg = -60; deg <= 60; deg += 15) {
            const radTick = ((90 - deg) * Math.PI) / 180;
            const r1 = deg % 30 === 0 ? 36 : 40;
            ctx.strokeStyle = '#0369a1';
            ctx.lineWidth = deg === 0 ? 1.5 : 1;
            ctx.beginPath();
            ctx.moveTo(pivotX + Math.cos(radTick) * r1, pivotY + Math.sin(radTick) * r1);
            ctx.lineTo(pivotX + Math.cos(radTick) * 46, pivotY + Math.sin(radTick) * 46);
            ctx.stroke();
          }
          ctx.restore();

          // Equilibrium vertical & trajectory arc
          ctx.strokeStyle = '#94a3b8';
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(pivotX, pivotY + pxLen + 26);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          const maxAngleRad = (angleDeg * Math.PI) / 180;
          ctx.arc(
            pivotX,
            pivotY,
            pxLen,
            Math.PI / 2 - maxAngleRad,
            Math.PI / 2 + maxAngleRad
          );
          ctx.stroke();

          // Angle sector highlight
          if (Math.abs(s.theta) > 0.03) {
            ctx.fillStyle = 'rgba(2, 132, 199, 0.14)';
            ctx.beginPath();
            ctx.moveTo(pivotX, pivotY);
            ctx.arc(
              pivotX,
              pivotY,
              44,
              Math.min(Math.PI / 2, Math.PI / 2 - s.theta),
              Math.max(Math.PI / 2, Math.PI / 2 - s.theta)
            );
            ctx.closePath();
            ctx.fill();
          }

          // String
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(bobX, bobY);
          ctx.stroke();

          // Pivot pin
          ctx.fillStyle = '#0284c7';
          ctx.beginPath();
          ctx.arc(pivotX, pivotY, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Metallic 3D-shaded spherical Bob
          const bobRadius = 13 + massKg * 4;
          const bobGrad = ctx.createRadialGradient(
            bobX - bobRadius * 0.35,
            bobY - bobRadius * 0.35,
            bobRadius * 0.15,
            bobX,
            bobY,
            bobRadius
          );
          bobGrad.addColorStop(0, '#7dd3fc');
          bobGrad.addColorStop(0.45, '#0284c7');
          bobGrad.addColorStop(1, '#0c4a6e');
          ctx.fillStyle = bobGrad;
          ctx.beginPath();
          ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Velocity tangential arrow with arrowhead
          if (Math.abs(v) > 0.08) {
            const vx = Math.cos(s.theta) * v * 20;
            const vy = -Math.sin(s.theta) * v * 20;
            const toX = bobX + vx;
            const toY = bobY + vy;
            const len = Math.hypot(vx, vy);
            const ux = vx / len;
            const uy = vy / len;

            ctx.strokeStyle = '#059669';
            ctx.fillStyle = '#059669';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(bobX, bobY);
            ctx.lineTo(toX, toY);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(toX, toY);
            ctx.lineTo(toX - ux * 8 - uy * 4, toY - uy * 8 + ux * 4);
            ctx.lineTo(toX - ux * 8 + uy * 4, toY - uy * 8 - ux * 4);
            ctx.closePath();
            ctx.fill();

            ctx.font = '700 11px "IBM Plex Mono", monospace';
            ctx.fillText('v', toX + ux * 10, toY + uy * 10);
          }

          // Energy Bar Graph Card on Right
          const panelX = Math.max(pivotX + 190, w - 255);
          const panelW = w - panelX - 20;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(panelX, 24, panelW, ht - 48, 10);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Biểu đồ chuyển hóa năng lượng', panelX + 14, 46);

          const maxE = Math.max(0.1, massKg * g * lengthM * (1 - Math.cos((angleDeg * Math.PI) / 180)));
          const barMaxH = ht - 125;
          const barTopY = 66;
          const barW = 36;
          const gap = Math.max(16, (panelW - 44 - 3 * barW) / 2);

          // Grid lines
          ctx.strokeStyle = '#f1f5f9';
          ctx.lineWidth = 1;
          for (let i = 0; i <= 4; i++) {
            const gy = barTopY + (barMaxH * i) / 4;
            ctx.beginPath();
            ctx.moveTo(panelX + 14, gy);
            ctx.lineTo(panelX + panelW - 14, gy);
            ctx.stroke();
          }

          const bars = [
            { label: 'Wđ', val: ke, color: '#059669', x: panelX + 22 },
            { label: 'Wt', val: pe, color: '#d97706', x: panelX + 22 + barW + gap },
            { label: 'Cơ năng', val: ke + pe, color: '#0284c7', x: panelX + 22 + 2 * (barW + gap) },
          ];
          bars.forEach((b) => {
            const bh = Math.min(barMaxH, (b.val / maxE) * barMaxH);
            ctx.fillStyle = '#f1f5f9';
            ctx.beginPath();
            ctx.roundRect(b.x, barTopY, barW, barMaxH, 4);
            ctx.fill();

            if (bh > 2) {
              ctx.fillStyle = b.color;
              ctx.beginPath();
              ctx.roundRect(b.x, barTopY + barMaxH - bh, barW, bh, 4);
              ctx.fill();
            }

            ctx.fillStyle = '#0f172a';
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(b.label, b.x + barW / 2, barTopY + barMaxH + 17);
            if (!hideValues) {
              ctx.fillStyle = '#475569';
              ctx.font = '600 10px "IBM Plex Mono", monospace';
              ctx.fillText(`${b.val.toFixed(2)}J`, b.x + barW / 2, barTopY + barMaxH + 31);
            }
          });

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, lengthM, massKg, damping, angleDeg, hideValues]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Con lắc đơn &amp; Định luật bảo toàn cơ năng (Lớp 10)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Quan sát sự chuyển hóa qua lại giữa động năng Wđ và thế năng Wt; kiểm nghiệm bảo toàn cơ năng khi không ma sát.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHideValues((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
          >
            {hideValues ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hideValues ? 'Hiện số liệu sư phạm' : 'Ẩn số liệu để HS dự đoán'}
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Tạm dừng' : 'Chạy'}
          </button>
          <button
            type="button"
            onClick={() => resetSim(angleDeg)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Chiều dài dây l</span>
            <span className="tabular-nums text-sky-700">{lengthM.toFixed(1)} m</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.0}
            step={0.1}
            value={lengthM}
            onChange={(e) => setLengthM(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Khối lượng m</span>
            <span className="tabular-nums text-sky-700">{massKg.toFixed(1)} kg</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.0}
            step={0.5}
            value={massKg}
            onChange={(e) => setMassKg(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Góc lệch ban đầu α₀</span>
            <span className="tabular-nums text-sky-700">{angleDeg}°</span>
          </div>
          <input
            type="range"
            min={10}
            max={50}
            step={5}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Ma sát không khí</span>
            <span className="tabular-nums text-amber-800">{damping === 0 ? 'Bỏ qua' : damping.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.4}
            step={0.05}
            value={damping}
            onChange={(e) => setDamping(Number(e.target.value))}
            className="w-full accent-amber-600"
          />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-[310px] border border-slate-200 rounded-xl bg-slate-50 block"
      />

      {!hideValues ? (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs sm:text-sm font-mono tabular-nums">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-[11px] font-sans text-slate-500">Góc lệch α</p>
            <p className="font-bold text-slate-900">{readout.thetaDeg.toFixed(1)}°</p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-[11px] font-sans text-slate-500">Vận tốc v</p>
            <p className="font-bold text-slate-900">{readout.v.toFixed(2)} m/s</p>
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
            <p className="text-[11px] font-sans text-emerald-800">Động năng Wđ</p>
            <p className="font-bold text-emerald-900">{readout.ke.toFixed(2)} J</p>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-[11px] font-sans text-amber-800">Thế năng Wt</p>
            <p className="font-bold text-amber-900">{readout.pe.toFixed(2)} J</p>
          </div>
          <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg">
            <p className="text-[11px] font-sans text-sky-800">Cơ năng W = Wđ + Wt</p>
            <p className="font-bold text-sky-900">{readout.total.toFixed(2)} J</p>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950">
          Chế độ sư phạm: Số liệu đã tạm ẩn để học sinh tự ước lượng vị trí Wđ cực đại, Wt cực đại và tính toán trước khi bật lại kết quả kiểm chứng.
        </div>
      )}
    </div>
  );
}
