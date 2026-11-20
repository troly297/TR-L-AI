import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw } from 'lucide-react';

export function MagneticFluxSim() {
  const [bTesla, setBTesla] = useState(0.5);
  const [areaCm2, setAreaCm2] = useState(200);
  const [turnsN, setTurnsN] = useState(10);
  const [angleDeg, setAngleDeg] = useState(30);
  const [autoRotate, setAutoRotate] = useState(false);
  const [hideValues, setHideValues] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const areaM2 = areaCm2 / 10000;
  const rad = (angleDeg * Math.PI) / 180;
  const fluxWb = turnsN * bTesla * areaM2 * Math.cos(rad);
  const maxFluxWb = turnsN * bTesla * areaM2;
  // Instantaneous normalized induced EMF indicator during continuous rotation (e ~ sin(alpha))
  const normalizedEmf = autoRotate ? Math.sin(rad) * (bTesla / 1.2) * (areaCm2 / 400) : 0;

  useEffect(() => {
    if (!autoRotate) return;
    const id = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 2) % 360);
    }, 40);
    return () => clearInterval(id);
  }, [autoRotate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || 820;
      const cssH = canvas.clientHeight || 280;
      const targetW = Math.floor(cssW * dpr);
      const targetH = Math.floor(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const W = 820;
      const H = 280;
      ctx.save();
      ctx.scale(targetW / W, targetH / H);
      ctx.clearRect(0, 0, W, H);

      // Clean lab background & subtle technical grid
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 0.75;
      for (let gx = 40; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 40; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Magnet Poles: Left (N) and Right (S)
      const poleY = 38;
      const poleH = 204;
      const poleW = 54;

      const nGrad = ctx.createLinearGradient(18, poleY, 18 + poleW, poleY);
      nGrad.addColorStop(0, '#991b1b');
      nGrad.addColorStop(1, '#dc2626');
      ctx.fillStyle = nGrad;
      ctx.beginPath();
      ctx.roundRect(18, poleY, poleW, poleH, 6);
      ctx.fill();
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', 18 + poleW / 2, poleY + poleH / 2);

      const sX = 564;
      const sGrad = ctx.createLinearGradient(sX, poleY, sX + poleW, poleY);
      sGrad.addColorStop(0, '#0284c7');
      sGrad.addColorStop(1, '#0369a1');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.roundRect(sX, poleY, poleW, poleH, 6);
      ctx.fill();
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillText('S', sX + poleW / 2, poleY + poleH / 2);

      // Uniform magnetic field lines between N and S
      const fieldLeft = 18 + poleW + 6;
      const fieldRight = sX - 6;
      const lineCount = Math.max(4, Math.min(11, Math.round(bTesla * 9)));
      for (let i = 0; i < lineCount; i++) {
        const y = poleY + 18 + (i * (poleH - 36)) / Math.max(1, lineCount - 1);
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(fieldLeft, y);
        ctx.lineTo(fieldRight, y);
        ctx.stroke();

        // Two intermediate arrowheads per line
        [fieldLeft + (fieldRight - fieldLeft) * 0.22, fieldRight - 14].forEach((ax) => {
          ctx.fillStyle = '#0284c7';
          ctx.beginPath();
          ctx.moveTo(ax + 8, y);
          ctx.lineTo(ax - 2, y - 4);
          ctx.lineTo(ax - 2, y + 4);
          ctx.closePath();
          ctx.fill();
        });
      }

      // Field caption badge
      ctx.fillStyle = '#0369a1';
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`Cảm ứng từ đều B = ${bTesla.toFixed(2)} T`, fieldLeft + 4, 24);

      // Central rotating coil frame (perspective 3D loop)
      const cx = (fieldLeft + fieldRight) / 2;
      const cy = H / 2;
      const loopH = 104 + (areaCm2 / 400) * 60;
      const loopW = 72;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);

      // Rotating axis shaft (top & bottom bearings)
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - loopH / 2 - 22);
      ctx.lineTo(cx, cy + loopH / 2 + 22);
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - 8, cy - loopH / 2 - 24, 16, 6);
      ctx.fillRect(cx - 8, cy + loopH / 2 + 18, 16, 6);

      // Projected corner offsets
      const dx = sinA * loopW;
      const halfY = loopH / 2;
      const skewY = 16 * cosA;
      const p1 = { x: cx - dx, y: cy - halfY - skewY * 0.4 };
      const p2 = { x: cx + dx, y: cy - halfY + skewY * 0.6 };
      const p3 = { x: cx + dx, y: cy + halfY + skewY * 0.6 };
      const p4 = { x: cx - dx, y: cy + halfY - skewY * 0.4 };

      // Translucent flux window inside coil
      const fluxStrength = Math.abs(cosA);
      ctx.fillStyle =
        cosA >= 0
          ? `rgba(16, 185, 129, ${0.12 + 0.16 * fluxStrength})`
          : `rgba(245, 158, 11, ${0.12 + 0.16 * fluxStrength})`;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();

      // Multi-turn copper frame outline
      const coilThickness = Math.min(8, 3 + Math.floor(turnsN / 10));
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = coilThickness + 2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = coilThickness;
      ctx.stroke();

      // Reference dashed B vector from center for angle alpha
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 96, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Angle arc alpha between reference B (angle 0) and normal vector n (angle -rad)
      const arcR = 34;
      ctx.strokeStyle = '#d97706';
      ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, arcR, 0, -rad, true);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, arcR, 0, -rad, true);
      ctx.stroke();

      // Normal vector n arrow
      const nLen = 88;
      const nx = cx + cosA * nLen;
      const ny = cy - sinA * nLen;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Arrowhead for n
      const nAngle = Math.atan2(ny - cy, nx - cx);
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(nx - 10 * Math.cos(nAngle - 0.38), ny - 10 * Math.sin(nAngle - 0.38));
      ctx.lineTo(nx - 10 * Math.cos(nAngle + 0.38), ny - 10 * Math.sin(nAngle + 0.38));
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#b45309';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('n⃗', nx + 14 * cosA, ny - 14 * sinA + 4);
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`α=${angleDeg}°`, cx + 52, cy + 16);

      // Right Panel: Analog Galvanometer (Điện kế cảm ứng G)
      const gPanelX = 638;
      const gPanelY = 20;
      const gPanelW = 166;
      const gPanelH = 240;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(gPanelX, gPanelY, gPanelW, gPanelH, 10);
      ctx.fill();
      ctx.stroke();

      // Galvanometer title
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ĐIỆN KẾ CẢM ỨNG (G)', gPanelX + gPanelW / 2, gPanelY + 24);

      // Dial arc
      const dialCx = gPanelX + gPanelW / 2;
      const dialCy = gPanelY + 132;
      const dialR = 58;

      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dialCx, dialCy, dialR + 8, Math.PI * 0.88, Math.PI * 2.12);
      ctx.stroke();
      ctx.fill();

      // Dial tick marks (-5 to +5)
      for (let t = -5; t <= 5; t++) {
        const theta = -Math.PI / 2 + (t / 5) * (Math.PI * 0.42);
        const rInner = t === 0 ? dialR - 14 : dialR - 9;
        ctx.strokeStyle = t === 0 ? '#0f172a' : '#64748b';
        ctx.lineWidth = t === 0 ? 2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(dialCx + Math.cos(theta) * rInner, dialCy + Math.sin(theta) * rInner);
        ctx.lineTo(dialCx + Math.cos(theta) * (dialR - 1), dialCy + Math.sin(theta) * (dialR - 1));
        ctx.stroke();
      }

      ctx.fillStyle = '#64748b';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText('-', dialCx - 44, dialCy - 18);
      ctx.fillText('0', dialCx, dialCy - dialR + 18);
      ctx.fillText('+', dialCx + 44, dialCy - 18);

      // Galvanometer needle
      const needleTheta = -Math.PI / 2 + normalizedEmf * (Math.PI * 0.4);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(dialCx, dialCy);
      ctx.lineTo(
        dialCx + Math.cos(needleTheta) * (dialR - 6),
        dialCy + Math.sin(needleTheta) * (dialR - 6)
      );
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(dialCx, dialCy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Bottom readout on panel
      ctx.fillStyle = autoRotate ? '#047857' : '#64748b';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        autoRotate ? 'e_cư ≠ 0 (Có dòng i)' : 'e_cư = 0 (Khung đứng yên)',
        dialCx,
        gPanelY + 184
      );
      ctx.fillStyle = '#334155';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(
        hideValues ? 'Φ = ??? mWb' : `Φ = ${(fluxWb * 1000).toFixed(1)} mWb`,
        dialCx,
        gPanelY + 208
      );
      ctx.fillText(`N = ${turnsN} vòng · S = ${areaCm2} cm²`, dialCx, gPanelY + 225);

      ctx.restore();
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [bTesla, areaCm2, turnsN, angleDeg, rad, autoRotate, hideValues, fluxWb, normalizedEmf]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Từ thông &amp; Cảm ứng điện từ: Φ = N·B·S·cos(α) (Lớp 11–12)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Điều chỉnh cảm ứng từ B, diện tích S, số vòng N và góc α để quan sát số đường sức xuyên qua khung dây và kim điện kế G.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHideValues((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
          >
            {hideValues ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hideValues ? 'Hiện kết quả từ thông' : 'Ẩn số liệu để HS tự tính'}
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg"
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoRotate ? 'Dừng quay khung' : 'Quay khung liên tục'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoRotate(false);
              setAngleDeg(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            α = 0°
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Cảm ứng từ B</span>
            <span className="tabular-nums text-sky-700">{bTesla.toFixed(2)} T</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1.2}
            step={0.05}
            value={bTesla}
            onChange={(e) => setBTesla(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Diện tích khung S</span>
            <span className="tabular-nums text-sky-700">{areaCm2} cm²</span>
          </div>
          <input
            type="range"
            min={50}
            max={400}
            step={25}
            value={areaCm2}
            onChange={(e) => setAreaCm2(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold">
            <span>Số vòng dây N</span>
            <span className="tabular-nums text-sky-700">{turnsN} vòng</span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            step={1}
            value={turnsN}
            onChange={(e) => setTurnsN(Number(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>
        <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg space-y-1">
          <div className="flex justify-between font-semibold text-amber-950">
            <span>Góc α = (n, B)</span>
            <span className="tabular-nums">{angleDeg}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={angleDeg}
            onChange={(e) => {
              setAutoRotate(false);
              setAngleDeg(Number(e.target.value));
            }}
            className="w-full accent-amber-600"
          />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full aspect-[820/280] border border-slate-200 rounded-xl bg-white block"
      />

      {!hideValues ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm font-mono tabular-nums">
          <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-lg">
            <p className="text-[11px] font-sans text-sky-800">Từ thông qua khung Φ = N·B·S·cosα</p>
            <p className="font-bold text-sky-950 text-base">{(fluxWb * 1000).toFixed(2)} mWb</p>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-[11px] font-sans text-slate-600">Từ thông cực đại Φ₀ = N·B·S</p>
            <p className="font-bold text-slate-900 text-base">{(maxFluxWb * 1000).toFixed(2)} mWb</p>
          </div>
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg font-sans">
            <p className="text-[11px] text-emerald-800">Nhận xét dòng điện cảm ứng</p>
            <p className="font-semibold text-emerald-950 text-xs sm:text-sm">
              {autoRotate
                ? 'Φ biến thiên liên tục → Kim điện kế G dao động chứng tỏ có dòng cảm ứng!'
                : 'Bật Quay khung để quan sát kim điện kế G lệch khi ΔΦ ≠ 0.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950">
          Chế độ sư phạm: Đã ẩn giá trị Φ để học sinh tự áp dụng công thức Φ = N·B·S·cosα (nhớ đổi S sang m²) rồi kiểm tra lại.
        </div>
      )}
    </div>
  );
}
