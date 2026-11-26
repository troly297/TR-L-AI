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

    // Soft bright daylight backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#f0f9ff');
    bgGrad.addColorStop(0.7, '#f8fcff');
    bgGrad.addColorStop(1, '#eef7ff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const x = amplitude * Math.cos(omega * t);
    const v = -amplitude * omega * Math.sin(omega * t);
    const eqX = Math.max(195, width * 0.37);
    const scalePx = 560; // px per meter
    const blockCenterX = eqX + x * scalePx;
    const trackY = height * 0.48;
    const ampPx = amplitude * scalePx;

    // Warm oak workbench top below guide track
    const tableY = trackY + 34;
    const tableGrad = ctx.createLinearGradient(0, tableY, 0, height);
    tableGrad.addColorStop(0, '#fde68a');
    tableGrad.addColorStop(1, '#e7b974');
    ctx.fillStyle = tableGrad;
    ctx.beginPath();
    ctx.roundRect(12, tableY, eqX + 165, height - tableY - 12, [6, 6, 8, 8]);
    ctx.fill();

    // Brushed steel mounting bracket with hex bolts on left
    const wallGrad = ctx.createLinearGradient(16, 0, 38, 0);
    wallGrad.addColorStop(0, '#475569');
    wallGrad.addColorStop(0.5, '#94a3b8');
    wallGrad.addColorStop(1, '#334155');
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.roundRect(22, trackY - 58, 16, 94, 4);
    ctx.fill();
    // Anchor bolts
    [trackY - 44, trackY + 20].forEach((by) => {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(30, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Chrome guide track & axis line
    const railGrad = ctx.createLinearGradient(0, trackY + 24, 0, trackY + 33);
    railGrad.addColorStop(0, '#f8fafc');
    railGrad.addColorStop(0.5, '#cbd5e1');
    railGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = railGrad;
    ctx.beginPath();
    ctx.roundRect(22, trackY + 24, eqX + 150, 9, 3);
    ctx.fill();

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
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
      ctx.strokeStyle = mk.color === '#0369a1' ? '#0284c7' : '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(mk.px, 24);
      ctx.lineTo(mk.px, trackY + 52);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = mk.color;
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(mk.lbl, mk.px, trackY + 68);
    });

    // 3D shaded sinusoidal helical steel spring
    const startX = 38;
    const endX = blockCenterX - 28;
    const lead = 12;
    const coilStart = startX + lead;
    const coilSpan = Math.max(24, endX - lead - coilStart);
    const turns = 11;
    const samples = 160;

    // Soft shadow under spring
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, trackY + 3);
    ctx.lineTo(startX + lead, trackY + 3);
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      ctx.lineTo(coilStart + u * coilSpan, trackY + 3 + Math.sin(u * turns * Math.PI * 2) * 13);
    }
    ctx.lineTo(endX, trackY + 3);
    ctx.stroke();
    ctx.restore();

    const springGrad = ctx.createLinearGradient(0, trackY - 14, 0, trackY + 14);
    springGrad.addColorStop(0, '#0284c7');
    springGrad.addColorStop(0.45, '#7dd3fc');
    springGrad.addColorStop(1, '#0369a1');
    ctx.strokeStyle = springGrad;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, trackY);
    ctx.lineTo(startX + lead, trackY);
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const px = coilStart + u * coilSpan;
      const py = trackY + Math.sin(u * turns * Math.PI * 2) * 13;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(endX, trackY);
    ctx.stroke();

    // Spring hook eyelet on block
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(endX, trackY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Glossy emerald-teal mass block with specular reflection & roller bearings
    const blockW = 56;
    const blockH = 44;
    ctx.save();
    ctx.shadowColor = 'rgba(16, 185, 129, 0.25)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    const blockGrad = ctx.createLinearGradient(endX, trackY - 24, endX, trackY + 20);
    blockGrad.addColorStop(0, '#34d399');
    blockGrad.addColorStop(0.45, '#10b981');
    blockGrad.addColorStop(1, '#047857');
    ctx.fillStyle = blockGrad;
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(endX, trackY - 24, blockW, blockH, 10);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.roundRect(endX + 5, trackY - 21, blockW - 10, 6, 3);
    ctx.fill();
    ctx.restore();

    // Linear bearing rollers
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(endX + 13, trackY + 22, 4, 0, Math.PI * 2);
    ctx.arc(endX + blockW - 13, trackY + 22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(endX + 13, trackY + 22, 1.6, 0, Math.PI * 2);
    ctx.arc(endX + blockW - 13, trackY + 22, 1.6, 0, Math.PI * 2);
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
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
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

    // Energy Card on Right Side
    const cardW = 195;
    const cardX = width - cardW - 16;
    ctx.save();
    ctx.shadowColor = 'rgba(14, 165, 233, 0.14)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cardX, 18, cardW, height - 36, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#0c4a6e';
    ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Năng lượng dao động', cardX + 14, 38);

    const barBaseY = height - 46;
    const barMaxH = height - 102;
    const drawBar = (bx: number, ratio: number, c1: string, c2: string, lbl: string) => {
      const bh = Math.max(2, ratio * barMaxH);
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.roundRect(bx, barBaseY - barMaxH, 32, barMaxH, 6);
      ctx.fill();
      const grad = ctx.createLinearGradient(0, barBaseY - bh, 0, barBaseY);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx, barBaseY - bh, 32, bh, 6);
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
    drawBar(cardX + 20, kinE / eMax, '#38bdf8', '#0284c7', 'Wđ');
    drawBar(cardX + 80, potE / eMax, '#fbbf24', '#d97706', 'Wt');
    drawBar(cardX + 140, 1, '#34d399', '#059669', 'W');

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
      <div className="xl:col-span-8 bg-white border border-sky-300 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 bg-gradient-to-r from-sky-100/85 via-cyan-50/70 to-emerald-50/70 border-b border-sky-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-sky-950">
              Mô phỏng: Con lắc lò xo – Dao động điều hòa và Chuyển hóa năng lượng
            </h2>
            <p className="text-xs text-slate-700 font-mono tabular-nums">
              T = {period.toFixed(2)} s · ω = {omega.toFixed(2)} rad/s · t = {time.toFixed(2)} s
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-xs"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Tạm dừng' : 'Chạy'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-sky-50 border border-sky-200 rounded-xl"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại
            </button>
          </div>
        </div>

        <div className="p-4">
          <canvas
            ref={canvasRef}
            className="w-full h-[265px] rounded-xl border border-sky-200 block"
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
