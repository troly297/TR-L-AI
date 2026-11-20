import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

export function SpringOscillatorSim() {
  const [mass, setMass] = useState(0.5); // kg
  const [stiffness, setStiffness] = useState(20); // N/m
  const [amplitude, setAmplitude] = useState(0.12); // m
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);

  const omega = Math.sqrt(stiffness / mass);
  const period = (2 * Math.PI) / omega;
  const totalEnergy = 0.5 * stiffness * amplitude * amplitude;

  const currentX = amplitude * Math.cos(omega * time);
  const currentV = -amplitude * omega * Math.sin(omega * time);
  const potentialE = 0.5 * stiffness * currentX * currentX;
  const kineticE = Math.max(0, totalEnergy - potentialE);

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 760;
    const height = canvas.clientHeight || 265;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    const x = amplitude * Math.cos(omega * t);
    const v = -amplitude * omega * Math.sin(omega * t);
    const eqX = Math.max(195, width * 0.38);
    const scalePx = 560; // px per meter
    const blockCenterX = eqX + x * scalePx;
    const trackY = height * 0.48;
    const ampPx = amplitude * scalePx;

    // Concrete hatched wall left
    ctx.fillStyle = '#334155';
    ctx.fillRect(24, trackY - 58, 14, 96);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    for (let hy = trackY - 54; hy < trackY + 34; hy += 10) {
      ctx.beginPath();
      ctx.moveTo(14, hy + 8);
      ctx.lineTo(24, hy);
      ctx.stroke();
    }

    // Horizontal track bench & ruler axis
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(24, trackY + 24, eqX + 140, 8);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(eqX - ampPx - 18, trackY + 52);
    ctx.lineTo(eqX + ampPx + 24, trackY + 52);
    ctx.stroke();

    // -A, O, +A position markers
    [
      { px: eqX - ampPx, lbl: '-A', color: '#d97706' },
      { px: eqX, lbl: 'O (x=0)', color: '#0369a1' },
      { px: eqX + ampPx, lbl: '+A', color: '#d97706' },
    ].forEach((mk) => {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = mk.color === '#0369a1' ? '#64748b' : '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(mk.px, 28);
      ctx.lineTo(mk.px, trackY + 52);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = mk.color;
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(mk.lbl, mk.px, trackY + 68);
    });

    // Smooth sinusoidal helical spring coils
    const startX = 38;
    const endX = blockCenterX - 28;
    const springGrad = ctx.createLinearGradient(0, trackY - 14, 0, trackY + 14);
    springGrad.addColorStop(0, '#0284c7');
    springGrad.addColorStop(0.5, '#38bdf8');
    springGrad.addColorStop(1, '#0369a1');
    ctx.strokeStyle = springGrad;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const lead = 12;
    ctx.moveTo(startX, trackY);
    ctx.lineTo(startX + lead, trackY);
    const coilStart = startX + lead;
    const coilSpan = Math.max(24, endX - lead - coilStart);
    const turns = 11;
    const samples = 140;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const px = coilStart + u * coilSpan;
      const py = trackY + Math.sin(u * turns * Math.PI * 2) * 13;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(endX, trackY);
    ctx.stroke();

    // Mass block with metallic emerald gradient and roller wheels
    const blockW = 54;
    const blockH = 44;
    const blockGrad = ctx.createLinearGradient(endX, trackY - 22, endX, trackY + 22);
    blockGrad.addColorStop(0, '#10b981');
    blockGrad.addColorStop(1, '#047857');
    ctx.fillStyle = blockGrad;
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(endX, trackY - 24, blockW, blockH, 7);
    ctx.fill();
    ctx.stroke();

    // Small rollers
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(endX + 12, trackY + 22, 3.5, 0, Math.PI * 2);
    ctx.arc(endX + blockW - 12, trackY + 22, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`m`, blockCenterX, trackY + 2);

    // Velocity vector above block
    if (Math.abs(v) > 0.03) {
      const vLen = Math.max(-72, Math.min(72, v * 58));
      const dir = vLen >= 0 ? 1 : -1;
      const vx1 = blockCenterX;
      const vx2 = blockCenterX + vLen;
      const vy = trackY - 38;
      ctx.strokeStyle = '#0284c7';
      ctx.fillStyle = '#0284c7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(vx1, vy);
      ctx.lineTo(vx2, vy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(vx2, vy);
      ctx.lineTo(vx2 - dir * 8, vy - 4);
      ctx.lineTo(vx2 - dir * 8, vy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillText(`v`, vx1 + vLen / 2, vy - 7);
    }

    // Energy Card on Right Side (spacious, non-overlapping)
    const cardW = 195;
    const cardX = width - cardW - 16;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cardX, 18, cardW, height - 36, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Năng lượng dao động', cardX + 14, 38);

    const barBaseY = height - 46;
    const barMaxH = height - 102;
    const drawBar = (bx: number, ratio: number, color: string, lbl: string) => {
      const bh = Math.max(2, ratio * barMaxH);
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.roundRect(bx, barBaseY - barMaxH, 32, barMaxH, 4);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(bx, barBaseY - bh, 32, bh, 4);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, bx + 16, barBaseY + 16);
    };

    const eMax = Math.max(0.001, totalEnergy);
    const curX = amplitude * Math.cos(omega * t);
    const potE = 0.5 * stiffness * curX * curX;
    const kinE = Math.max(0, totalEnergy - potE);
    drawBar(cardX + 20, kinE / eMax, '#0284c7', 'Wđ');
    drawBar(cardX + 80, potE / eMax, '#d97706', 'Wt');
    drawBar(cardX + 140, 1, '#059669', 'W');

    ctx.restore();
  };

  useEffect(() => {
    draw(timeRef.current);
  });

  useEffect(() => {
    if (!isRunning) return;
    let raf = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - prev) / 1000);
      prev = now;
      timeRef.current += dt;
      setTime(timeRef.current);
      draw(timeRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isRunning, omega, totalEnergy]);

  const reset = () => {
    setIsRunning(false);
    timeRef.current = 0;
    setTime(0);
    draw(0);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-8 bg-white border border-sky-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-sky-50/70 border-b border-sky-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Mô phỏng: Con lắc lò xo – Dao động điều hòa và Chuyển hóa năng lượng
            </h2>
            <p className="text-xs text-slate-600 font-mono tabular-nums">
              T = {period.toFixed(2)} s · ω = {omega.toFixed(2)} rad/s · t = {time.toFixed(2)} s
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Tạm dừng' : 'Chạy'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại
            </button>
          </div>
        </div>

        <div className="p-4">
          <canvas
            ref={canvasRef}
            className="w-full h-[265px] rounded-lg border border-slate-200 block"
          />
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-500">Li độ x:</span>{' '}
            <span className="font-semibold text-slate-900">{(currentX * 100).toFixed(1)} cm</span>
          </div>
          <div>
            <span className="text-slate-500">Vận tốc v:</span>{' '}
            <span className="font-semibold text-slate-900">{currentV.toFixed(2)} m/s</span>
          </div>
          <div>
            <span className="text-slate-500">Động năng Wđ:</span>{' '}
            <span className="font-semibold text-sky-700">{kineticE.toFixed(3)} J</span>
          </div>
          <div>
            <span className="text-slate-500">Thế năng Wt:</span>{' '}
            <span className="font-semibold text-amber-700">{potentialE.toFixed(3)} J</span>
          </div>
        </div>
      </div>

      <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Thông số con lắc lò xo</h3>
        <div>
          <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
            <span>Khối lượng m</span>
            <span className="font-mono font-semibold">{mass.toFixed(2)} kg</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={2.0}
            step={0.05}
            value={mass}
            onChange={(e) => {
              setMass(Number(e.target.value));
              reset();
            }}
            className="w-full accent-sky-600"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
            <span>Độ cứng lò xo k</span>
            <span className="font-mono font-semibold">{stiffness} N/m</span>
          </div>
          <input
            type="range"
            min={5}
            max={60}
            step={1}
            value={stiffness}
            onChange={(e) => {
              setStiffness(Number(e.target.value));
              reset();
            }}
            className="w-full accent-emerald-600"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
            <span>Biên độ A</span>
            <span className="font-mono font-semibold">{(amplitude * 100).toFixed(0)} cm</span>
          </div>
          <input
            type="range"
            min={0.04}
            max={0.18}
            step={0.01}
            value={amplitude}
            onChange={(e) => {
              setAmplitude(Number(e.target.value));
              reset();
            }}
            className="w-full accent-amber-600"
          />
        </div>
        <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1.5 leading-relaxed">
          <p className="font-semibold text-slate-800">Câu hỏi gợi mở:</p>
          <p>1. Khi tăng khối lượng m lên 4 lần, chu kì dao động T thay đổi thế nào?</p>
          <p>2. Tại vị trí biên và vị trí cân bằng, động năng và thế năng có giá trị ra sao?</p>
        </div>
      </div>
    </div>
  );
}
