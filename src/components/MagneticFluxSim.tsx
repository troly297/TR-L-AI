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

      // Bright sunlit lab backdrop & warm oak workbench
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#f4faff');
      bgGrad.addColorStop(1, '#e8f4fc');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(14, 165, 233, 0.08)';
      ctx.lineWidth = 0.75;
      for (let gx = 40; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H - 22);
        ctx.stroke();
      }
      for (let gy = 40; gy < H - 22; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const benchY = H - 22;
      const benchGrad = ctx.createLinearGradient(0, benchY, 0, H);
      benchGrad.addColorStop(0, '#eab676');
      benchGrad.addColorStop(0.25, '#d99b52');
      benchGrad.addColorStop(1, '#b77935');
      ctx.fillStyle = benchGrad;
      ctx.fillRect(0, benchY, W, 22);
      ctx.strokeStyle = '#925b22';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, benchY);
      ctx.lineTo(W, benchY);
      ctx.stroke();

      // Magnet Poles: Left (N) and Right (S) with 3D bevel, cast shadow & mounting brackets
      const poleY = 36;
      const poleH = 200;
      const poleW = 56;
      const sX = 564;

      // Cast shadows & steel base brackets for N & S poles
      [18, sX].forEach((px) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
        ctx.beginPath();
        ctx.ellipse(px + poleW / 2, benchY + 4, poleW * 0.72, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#64748b';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(px - 6, poleY + poleH - 4, poleW + 12, 24, 4);
        ctx.fill();
        ctx.stroke();
      });

      const nGrad = ctx.createLinearGradient(18, poleY, 18 + poleW, poleY);
      nGrad.addColorStop(0, '#dc2626');
      nGrad.addColorStop(0.55, '#ef4444');
      nGrad.addColorStop(1, '#b91c1c');
      ctx.fillStyle = nGrad;
      ctx.beginPath();
      ctx.roundRect(18, poleY, poleW, poleH, 8);
      ctx.fill();
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Specular rim on N pole
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.roundRect(21, poleY + 4, 9, poleH - 8, 4);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', 18 + poleW / 2, poleY + poleH / 2);

      const sGrad = ctx.createLinearGradient(sX, poleY, sX + poleW, poleY);
      sGrad.addColorStop(0, '#0284c7');
      sGrad.addColorStop(0.45, '#0ea5e9');
      sGrad.addColorStop(1, '#0369a1');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.roundRect(sX, poleY, poleW, poleH, 8);
      ctx.fill();
      ctx.strokeStyle = '#075985';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Specular rim on S pole
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.roundRect(sX + 3, poleY + 4, 9, poleH - 8, 4);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.fillText('S', sX + poleW / 2, poleY + poleH / 2);

      // Uniform magnetic field lines between N and S
      const fieldLeft = 18 + poleW + 6;
      const fieldRight = sX - 6;
      const lineCount = Math.max(4, Math.min(11, Math.round(bTesla * 9)));
      for (let i = 0; i < lineCount; i++) {
        const y = poleY + 18 + (i * (poleH - 36)) / Math.max(1, lineCount - 1);
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.55)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(fieldLeft, y);
        ctx.lineTo(fieldRight, y);
        ctx.stroke();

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
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`Cảm ứng từ đều B = ${bTesla.toFixed(2)} T`, fieldLeft + 4, 22);

      // Central rotating coil frame (perspective 3D loop) & bearing stand
      const cx = (fieldLeft + fieldRight) / 2;
      const cy = H / 2 - 6;
      const loopH = 98 + (areaCm2 / 400) * 56;
      const loopW = 72;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);

      // Frosted acrylic/steel central axis base stand
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(cx - 26, benchY - 12, 52, 12, 4);
      ctx.fill();

      // Chrome rotating axis shaft (top & bottom bearings)
      const shaftGrad = ctx.createLinearGradient(cx - 3, 0, cx + 3, 0);
      shaftGrad.addColorStop(0, '#64748b');
      shaftGrad.addColorStop(0.5, '#f1f5f9');
      shaftGrad.addColorStop(1, '#475569');
      ctx.fillStyle = shaftGrad;
      ctx.fillRect(cx - 2.5, cy - loopH / 2 - 22, 5, loopH + 44 + (benchY - 12 - (cy + loopH / 2 + 22)));

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(cx - 9, cy - loopH / 2 - 24, 18, 7, 3);
      ctx.roundRect(cx - 9, cy + loopH / 2 + 14, 18, 7, 3);
      ctx.fill();

      // Dual slip-ring commutator rings & carbon brushes near bottom of shaft
      const slipY = benchY - 27;
      [slipY - 6, slipY + 3].forEach((ry, idx) => {
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cx - 8, ry, 16, 6, 2);
        ctx.fill();
        ctx.stroke();

        // Carbon brush contact on right side of slip ring
        ctx.fillStyle = idx === 0 ? '#ef4444' : '#1e293b';
        ctx.fillRect(cx + 8, ry + 1, 7, 4);
      });

      // Curved insulated test leads routing cleanly from brushes to Galvanometer terminals
      const gPanelX = 636;
      const gPanelY = 16;
      const gPanelW = 168;
      const gPanelH = 238;
      const termNegX = gPanelX + 32;
      const termPosX = gPanelX + gPanelW - 32;
      const termY = gPanelY + gPanelH - 12;

      ctx.lineCap = 'round';
      // Dark blue/black (-) lead
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + 15, slipY + 6);
      ctx.bezierCurveTo(cx + 95, benchY + 6, termNegX - 35, benchY + 4, termNegX, termY);
      ctx.stroke();

      // Bright red (+) lead
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + 15, slipY - 3);
      ctx.bezierCurveTo(cx + 130, benchY - 8, termPosX - 60, benchY + 8, termPosX, termY);
      ctx.stroke();

      // Projected corner offsets for rotating copper coil
      const dx = sinA * loopW;
      const halfY = loopH / 2;
      const skewY = 16 * cosA;
      const p1 = { x: cx - dx, y: cy - halfY - skewY * 0.4 };
      const p2 = { x: cx + dx, y: cy - halfY + skewY * 0.6 };
      const p3 = { x: cx + dx, y: cy + halfY + skewY * 0.6 };
      const p4 = { x: cx - dx, y: cy + halfY - skewY * 0.4 };

      // Translucent luminous flux window inside coil
      const fluxStrength = Math.abs(cosA);
      ctx.fillStyle =
        cosA >= 0
          ? `rgba(16, 185, 129, ${0.14 + 0.18 * fluxStrength})`
          : `rgba(245, 158, 11, ${0.14 + 0.18 * fluxStrength})`;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();

      // Multi-turn gleaming copper-gold coil frame
      const coilThickness = Math.min(9, 4 + Math.floor(turnsN / 10));
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = coilThickness + 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      const copperGrad = ctx.createLinearGradient(cx - 60, cy - halfY, cx + 60, cy + halfY);
      copperGrad.addColorStop(0, '#f59e0b');
      copperGrad.addColorStop(0.5, '#fde047');
      copperGrad.addColorStop(1, '#d97706');
      ctx.strokeStyle = copperGrad;
      ctx.lineWidth = coilThickness;
      ctx.stroke();

      // Reference dashed B vector from center for angle alpha
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 96, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Angle arc alpha
      const arcR = 34;
      ctx.strokeStyle = '#f59e0b';
      ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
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
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillText(`α=${angleDeg}°`, cx + 52, cy + 16);

      // Right Panel: Realistic Analog Galvanometer (Điện kế cảm ứng G)
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      const bodyGrad = ctx.createLinearGradient(gPanelX, gPanelY, gPanelX, gPanelY + gPanelH);
      bodyGrad.addColorStop(0, '#ffffff');
      bodyGrad.addColorStop(1, '#f1f5f9');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(gPanelX, gPanelY, gPanelW, gPanelH, 12);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(gPanelX, gPanelY, gPanelW, gPanelH, 12);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ĐIỆN KẾ CẢM ỨNG (G)', gPanelX + gPanelW / 2, gPanelY + 23);

      // Brass-bezel dial with ivory face and glossy glass reflection
      const dialCx = gPanelX + gPanelW / 2;
      const dialCy = gPanelY + 126;
      const dialR = 56;

      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(dialCx, dialCy, dialR + 7, Math.PI * 0.88, Math.PI * 2.12);
      ctx.stroke();
      ctx.fill();

      // Subtle glossy glass reflection arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(dialCx, dialCy, dialR - 3, Math.PI * 1.15, Math.PI * 1.65);
      ctx.stroke();

      for (let t = -5; t <= 5; t++) {
        const theta = -Math.PI / 2 + (t / 5) * (Math.PI * 0.42);
        const rInner = t === 0 ? dialR - 14 : dialR - 9;
        ctx.strokeStyle = t === 0 ? '#0f172a' : '#64748b';
        ctx.lineWidth = t === 0 ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(dialCx + Math.cos(theta) * rInner, dialCy + Math.sin(theta) * rInner);
        ctx.lineTo(dialCx + Math.cos(theta) * (dialR - 1), dialCy + Math.sin(theta) * (dialR - 1));
        ctx.stroke();
      }

      ctx.fillStyle = '#475569';
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.fillText('-', dialCx - 43, dialCy - 18);
      ctx.fillText('0', dialCx, dialCy - dialR + 18);
      ctx.fillText('+', dialCx + 43, dialCy - 18);

      // Ruby needle with brass pivot cap
      const needleTheta = -Math.PI / 2 + normalizedEmf * (Math.PI * 0.4);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(dialCx, dialCy);
      ctx.lineTo(
        dialCx + Math.cos(needleTheta) * (dialR - 6),
        dialCy + Math.sin(needleTheta) * (dialR - 6)
      );
      ctx.stroke();

      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(dialCx, dialCy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Status & readout
      ctx.fillStyle = autoRotate ? '#059669' : '#64748b';
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        autoRotate ? 'e_cư ≠ 0 (Có dòng i)' : 'e_cư = 0 (Khung đứng yên)',
        dialCx,
        gPanelY + 174
      );
      ctx.fillStyle = '#0369a1';
      ctx.font = '700 10.5px "IBM Plex Mono", monospace';
      ctx.fillText(
        hideValues ? 'Φ = ??? mWb' : `Φ = ${(fluxWb * 1000).toFixed(1)} mWb`,
        dialCx,
        gPanelY + 194
      );
      ctx.fillStyle = '#475569';
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillText(`N = ${turnsN} vòng · S = ${areaCm2} cm²`, dialCx, gPanelY + 210);

      // Binding terminal posts (- black/slate, + red)
      [
        { x: termNegX, color: '#1e293b', label: '-' },
        { x: termPosX, color: '#ef4444', label: '+' },
      ].forEach((term) => {
        ctx.fillStyle = term.color;
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(term.x, termY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.restore();
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [bTesla, areaCm2, turnsN, angleDeg, rad, autoRotate, hideValues, fluxWb, normalizedEmf]);

  return (
    <div className="bg-white/95 border border-sky-300 rounded-2xl p-6 space-y-5 shadow-sm shadow-sky-200/50">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Từ thông &amp; Cảm ứng điện từ: Φ = N·B·S·cos(α) (Lớp 11–12)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Điều chỉnh cảm ứng từ B, diện tích S, số vòng N và góc α để quan sát số đường sức xuyên qua khung dây đồng và kim điện kế G.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHideValues((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors"
          >
            {hideValues ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {hideValues ? 'Hiện kết quả từ thông' : 'Ẩn số liệu để HS tự tính'}
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 hover:from-sky-600 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-sm transition-all"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            α = 0°
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-sky-50/70 border border-sky-200 rounded-xl space-y-1">
          <div className="flex justify-between font-semibold text-slate-800">
            <span>Cảm ứng từ B</span>
            <span className="tabular-nums text-sky-700 font-bold">{bTesla.toFixed(2)} T</span>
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
        <div className="p-3 bg-cyan-50/70 border border-cyan-200 rounded-xl space-y-1">
          <div className="flex justify-between font-semibold text-slate-800">
            <span>Diện tích khung S</span>
            <span className="tabular-nums text-cyan-700 font-bold">{areaCm2} cm²</span>
          </div>
          <input
            type="range"
            min={50}
            max={400}
            step={25}
            value={areaCm2}
            onChange={(e) => setAreaCm2(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </div>
        <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
          <div className="flex justify-between font-semibold text-slate-800">
            <span>Số vòng dây N</span>
            <span className="tabular-nums text-emerald-700 font-bold">{turnsN} vòng</span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            step={1}
            value={turnsN}
            onChange={(e) => setTurnsN(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </div>
        <div className="p-3 bg-amber-50/80 border border-amber-300 rounded-xl space-y-1">
          <div className="flex justify-between font-semibold text-amber-950">
            <span>Góc α = (n, B)</span>
            <span className="tabular-nums font-bold">{angleDeg}°</span>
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
            className="w-full accent-amber-500"
          />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full aspect-[820/280] border-2 border-sky-200 rounded-2xl bg-sky-50/30 block shadow-inner"
      />

      {!hideValues ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm font-mono tabular-nums">
          <div className="p-3.5 bg-sky-50 border border-sky-300 rounded-xl">
            <p className="text-[11px] font-sans text-sky-900">Từ thông qua khung Φ = N·B·S·cosα</p>
            <p className="font-bold text-sky-950 text-base">{(fluxWb * 1000).toFixed(2)} mWb</p>
          </div>
          <div className="p-3.5 bg-cyan-50/70 border border-cyan-200 rounded-xl">
            <p className="text-[11px] font-sans text-cyan-900">Từ thông cực đại Φ₀ = N·B·S</p>
            <p className="font-bold text-slate-900 text-base">{(maxFluxWb * 1000).toFixed(2)} mWb</p>
          </div>
          <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl font-sans">
            <p className="text-[11px] text-emerald-900">Nhận xét dòng điện cảm ứng</p>
            <p className="font-semibold text-emerald-950 text-xs sm:text-sm">
              {autoRotate
                ? 'Φ biến thiên liên tục → Kim điện kế G dao động chứng tỏ có dòng cảm ứng!'
                : 'Bật Quay khung để quan sát kim điện kế G lệch khi ΔΦ ≠ 0.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm text-amber-950">
          Chế độ sư phạm: Đã ẩn giá trị Φ để học sinh tự áp dụng công thức Φ = N·B·S·cosα (nhớ đổi S sang m²) rồi kiểm tra lại.
        </div>
      )}
    </div>
  );
}
