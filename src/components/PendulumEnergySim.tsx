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

          // Bright sunlit lab backdrop
          const bgGrad = ctx.createLinearGradient(0, 0, 0, ht);
          bgGrad.addColorStop(0, '#f0f9ff');
          bgGrad.addColorStop(0.75, '#f8fcff');
          bgGrad.addColorStop(1, '#eef7ff');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, ht);

          const pivotX = Math.max(220, w * 0.36);
          const pivotY = 44;
          const pxLen = 84 + lengthM * 58;
          const bobX = pivotX + Math.sin(s.theta) * pxLen;
          const bobY = pivotY + Math.cos(s.theta) * pxLen;

          // Warm oak lab benchtop
          const standX = pivotX - 165;
          const baseY = ht - 26;
          const tableGrad = ctx.createLinearGradient(0, baseY + 6, 0, ht);
          tableGrad.addColorStop(0, '#fde68a');
          tableGrad.addColorStop(1, '#e7b974');
          ctx.fillStyle = tableGrad;
          ctx.beginPath();
          ctx.roundRect(12, baseY + 6, w - 24, ht - baseY - 8, [6, 6, 8, 8]);
          ctx.fill();

          // Soft cast shadow under stand base
          ctx.fillStyle = 'rgba(148, 86, 20, 0.16)';
          ctx.beginPath();
          ctx.ellipse(standX + 38, baseY + 9, 80, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          // Laboratory Retort Stand (powder-coated base, chrome vertical rod, horizontal arm, brass thumbscrews)
          const baseGrad = ctx.createLinearGradient(0, baseY - 4, 0, baseY + 8);
          baseGrad.addColorStop(0, '#334155');
          baseGrad.addColorStop(1, '#0f172a');
          ctx.fillStyle = baseGrad;
          ctx.beginPath();
          ctx.roundRect(standX - 38, baseY - 2, 152, 11, 4);
          ctx.fill();

          const rodGrad = ctx.createLinearGradient(standX - 4, 0, standX + 4, 0);
          rodGrad.addColorStop(0, '#94a3b8');
          rodGrad.addColorStop(0.45, '#f8fafc');
          rodGrad.addColorStop(1, '#475569');
          ctx.fillStyle = rodGrad;
          ctx.beginPath();
          ctx.roundRect(standX - 4, 24, 8, baseY - 24, 3);
          ctx.fill();

          // Horizontal support rod & bosshead clamp
          const armGrad = ctx.createLinearGradient(0, 35, 0, 43);
          armGrad.addColorStop(0, '#cbd5e1');
          armGrad.addColorStop(0.5, '#f8fafc');
          armGrad.addColorStop(1, '#64748b');
          ctx.fillStyle = armGrad;
          ctx.beginPath();
          ctx.roundRect(standX - 8, 35, 182, 8, 4);
          ctx.fill();

          // Bosshead clamps + brass knurled thumbscrews
          [standX, pivotX].forEach((cx) => {
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.roundRect(cx - 9, 31, 18, 16, 4);
            ctx.fill();
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(cx, 31, 3.2, 0, Math.PI * 2);
            ctx.fill();
          });

          // Translucent frosted-sky 180-degree acrylic protractor at pivot
          ctx.save();
          const protGrad = ctx.createRadialGradient(pivotX, pivotY, 8, pivotX, pivotY, 48);
          protGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
          protGrad.addColorStop(1, 'rgba(125, 211, 252, 0.45)');
          ctx.fillStyle = protGrad;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(pivotX, pivotY, 48, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          for (let deg = -60; deg <= 60; deg += 15) {
            const radTick = ((90 - deg) * Math.PI) / 180;
            const r1 = deg % 30 === 0 ? 37 : 42;
            ctx.strokeStyle = '#0369a1';
            ctx.lineWidth = deg === 0 ? 1.6 : 1;
            ctx.beginPath();
            ctx.moveTo(pivotX + Math.cos(radTick) * r1, pivotY + Math.sin(radTick) * r1);
            ctx.lineTo(pivotX + Math.cos(radTick) * 48, pivotY + Math.sin(radTick) * 48);
            ctx.stroke();
          }
          ctx.restore();

          // Equilibrium vertical & trajectory arc
          ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(pivotX, pivotY + pxLen + 26);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = 'rgba(14, 165, 233, 0.4)';
          ctx.lineWidth = 2;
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
            ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
            ctx.beginPath();
            ctx.moveTo(pivotX, pivotY);
            ctx.arc(
              pivotX,
              pivotY,
              46,
              Math.min(Math.PI / 2, Math.PI / 2 - s.theta),
              Math.max(Math.PI / 2, Math.PI / 2 - s.theta)
            );
            ctx.closePath();
            ctx.fill();
          }

          // Smooth braided string
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pivotX, pivotY);
          ctx.lineTo(bobX, bobY);
          ctx.stroke();

          // Brass pivot pin
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(pivotX, pivotY, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Glossy 3D-shaded spherical Bob with soft shadow & catchlight
          const bobRadius = 13 + massKg * 4;
          ctx.save();
          ctx.shadowColor = 'rgba(2, 132, 199, 0.28)';
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 4;
          const bobGrad = ctx.createRadialGradient(
            bobX - bobRadius * 0.35,
            bobY - bobRadius * 0.35,
            bobRadius * 0.1,
            bobX,
            bobY,
            bobRadius
          );
          bobGrad.addColorStop(0, '#e0f2fe');
          bobGrad.addColorStop(0.25, '#38bdf8');
          bobGrad.addColorStop(0.7, '#0284c7');
          bobGrad.addColorStop(1, '#075985');
          ctx.fillStyle = bobGrad;
          ctx.beginPath();
          ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = '#0c4a6e';
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();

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
            ctx.lineCap = 'round';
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
          ctx.save();
          ctx.shadowColor = 'rgba(14, 165, 233, 0.12)';
          ctx.shadowBlur = 12;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(panelX, 20, panelW, ht - 46, 14);
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#0c4a6e';
          ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('Biểu đồ chuyển hóa năng lượng', panelX + 14, 43);

          const maxE = Math.max(0.1, massKg * g * lengthM * (1 - Math.cos((angleDeg * Math.PI) / 180)));
          const barMaxH = ht - 125;
          const barTopY = 62;
          const barW = 36;
          const gap = Math.max(16, (panelW - 44 - 3 * barW) / 2);

          // Grid lines
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 1;
          for (let i = 0; i <= 4; i++) {
            const gy = barTopY + (barMaxH * i) / 4;
            ctx.beginPath();
            ctx.moveTo(panelX + 14, gy);
            ctx.lineTo(panelX + panelW - 14, gy);
            ctx.stroke();
          }

          const bars = [
            { label: 'Wđ', val: ke, c1: '#34d399', c2: '#059669', x: panelX + 22 },
            { label: 'Wt', val: pe, c1: '#fbbf24', c2: '#d97706', x: panelX + 22 + barW + gap },
            { label: 'Cơ năng', val: ke + pe, c1: '#38bdf8', c2: '#0284c7', x: panelX + 22 + 2 * (barW + gap) },
          ];
          bars.forEach((b) => {
            const bh = Math.min(barMaxH, (b.val / maxE) * barMaxH);
            ctx.fillStyle = '#f0f9ff';
            ctx.beginPath();
            ctx.roundRect(b.x, barTopY, barW, barMaxH, 6);
            ctx.fill();

            if (bh > 2) {
              const barGrad = ctx.createLinearGradient(0, barTopY + barMaxH - bh, 0, barTopY + barMaxH);
              barGrad.addColorStop(0, b.c1);
              barGrad.addColorStop(1, b.c2);
              ctx.fillStyle = barGrad;
              ctx.beginPath();
              ctx.roundRect(b.x, barTopY + barMaxH - bh, barW, bh, 6);
              ctx.fill();
            }

            ctx.fillStyle = '#0f172a';
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(b.label, b.x + barW / 2, barTopY + barMaxH + 17);
            if (!hideValues) {
              ctx.fillStyle = '#0369a1';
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
    <div className="bg-white border border-sky-300 rounded-2xl shadow-xs p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div>
          <h2 className="text-lg font-bold text-sky-950">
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-amber-300 bg-amber-100/85 text-amber-950 hover:bg-amber-200/85"
          >
            {hideValues ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hideValues ? 'Hiện số liệu sư phạm' : 'Ẩn số liệu để HS dự đoán'}
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-xs"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Tạm dừng' : 'Chạy'}
          </button>
          <button
            type="button"
            onClick={() => resetSim(angleDeg)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-sky-50 border border-sky-200 rounded-xl"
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
