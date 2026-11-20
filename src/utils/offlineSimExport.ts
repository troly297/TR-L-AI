export interface StandaloneOfflineSimMeta {
  id: 'momentum' | 'pendulum' | 'newton' | 'spring' | 'wave' | 'flux' | 'gas' | 'radioactive';
  title: string;
  grade: string;
  filename: string;
  description: string;
}

export const OFFLINE_HTML_CATALOG: StandaloneOfflineSimMeta[] = [
  {
    id: 'momentum',
    title: 'Va chạm 1D & Định luật bảo toàn động lượng',
    grade: '10',
    filename: 'Mo_Phong_Va_Cham_Bao_Toan_Dong_Luong_Lop10.html',
    description: 'Hai xe trượt va chạm đàn hồi / va chạm mềm, hiển thị vectơ động lượng và bảng so sánh trước – sau.',
  },
  {
    id: 'pendulum',
    title: 'Con lắc & Định luật bảo toàn cơ năng',
    grade: '10',
    filename: 'Mo_Phong_Con_Lac_Bao_Toan_Co_Nang_Lop10.html',
    description: 'Chuyển hóa động năng – thế năng theo góc lệch và công tắc ẩn/hiện số liệu sư phạm.',
  },
  {
    id: 'newton',
    title: 'Định luật II Newton (Xe lăn & Gia tốc)',
    grade: '10',
    filename: 'Mo_Phong_Dinh_Luat_II_Newton_Lop10.html',
    description: 'Khảo sát a = F/m qua xe lăn trên mặt phẳng ngang, đồ thị v–t và thời gian thực.',
  },
  {
    id: 'spring',
    title: 'Con lắc lò xo & Dao động điều hòa',
    grade: '11',
    filename: 'Mo_Phong_Con_Lac_Lo_Xo_Dao_Dong_Lop11.html',
    description: 'Dao động điều hòa theo m, k, biên độ A kèm đồ thị x(t) và cơ năng.',
  },
  {
    id: 'wave',
    title: 'Giao thoa sóng cơ 2 nguồn kết hợp',
    grade: '11',
    filename: 'Mo_Phong_Giao_Thoa_Song_Co_Lop11.html',
    description: 'Mặt nước 2D vân cực đại – cực tiểu giao thoa và đầu dò hiệu đường đi d2 - d1.',
  },
  {
    id: 'flux',
    title: 'Từ thông & Hiện tượng cảm ứng điện từ',
    grade: '11',
    filename: 'Mo_Phong_Tu_Thong_Cam_Ung_Dien_Tu_Lop11.html',
    description: 'Khung dây quay trong từ trường đều kiểm chứng Φ = B·S·cos(α) và suất điện động cảm ứng.',
  },
  {
    id: 'gas',
    title: 'Khí lí tưởng & Định luật Boyle (p–V)',
    grade: '12',
    filename: 'Mo_Phong_Khi_Li_Tuong_Dinh_Luat_Boyle_Lop12.html',
    description: 'Xi-lanh pít-tông phân tử khí chuyển động và đường đẳng nhiệt p·V = const.',
  },
  {
    id: 'radioactive',
    title: 'Phóng xạ hạt nhân & Chu kì bán rã',
    grade: '12',
    filename: 'Mo_Phong_Phong_Xa_Chu_Ki_Ban_Ra_Lop12.html',
    description: 'Mô phỏng phân rã ngẫu nhiên 200 hạt nhân và đồ thị N(t) = N₀·2^(-t/T).',
  },
];

function buildStandaloneShell(title: string, subtitle: string, bodyScript: string): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} - Thí nghiệm Ngoại tuyến</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #f8fafc; color: #0f172a; padding: 20px; }
    .container { max-width: 1000px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px; }
    h1 { margin: 0 0 6px; font-size: 20px; color: #0369a1; }
    p.sub { margin: 0 0 16px; font-size: 13px; color: #475569; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .ctrl { background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px 12px; border-radius: 10px; font-size: 13px; }
    .ctrl label { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 6px; }
    input[type=range] { width: 100%; accent-color: #0284c7; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
    button { cursor: pointer; border: none; border-radius: 8px; padding: 9px 16px; font-size: 13px; font-weight: 600; }
    .btn-primary { background: #0284c7; color: #fff; }
    .btn-secondary { background: #e2e8f0; color: #0f172a; }
    canvas { width: 100%; height: auto; border: 1px solid #cbd5e1; border-radius: 10px; background: #ffffff; display: block; }
    .readout { margin-top: 12px; padding: 12px; border-radius: 10px; background: #f0f9ff; border: 1px solid #bae6fd; font-size: 13px; font-family: ui-monospace, monospace; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${title}</h1>
    <p class="sub">${subtitle} · Tệp HTML chạy độc lập 100% không cần Internet</p>
    <div id="app"></div>
  </div>
  <script>
    ${bodyScript}
  </script>
</body>
</html>`;
}

function getScriptForSim(id: StandaloneOfflineSimMeta['id']): string {
  if (id === 'momentum') {
    return `
      document.getElementById('app').innerHTML = \`
        <div class="grid">
          <div class="ctrl"><label>m₁ (kg) <span id="lm1">2.0</span></label><input id="m1" type="range" min="0.5" max="5" step="0.5" value="2"></div>
          <div class="ctrl"><label>v₁₀ (m/s) <span id="lv1">3.0</span></label><input id="v1" type="range" min="-4" max="5" step="0.5" value="3"></div>
          <div class="ctrl"><label>m₂ (kg) <span id="lm2">2.0</span></label><input id="m2" type="range" min="0.5" max="5" step="0.5" value="2"></div>
          <div class="ctrl"><label>v₂₀ (m/s) <span id="lv2">0.0</span></label><input id="v2" type="range" min="-5" max="4" step="0.5" value="0"></div>
          <div class="ctrl"><label>Hệ số hồi phục e <span id="le">1.0</span></label><input id="e" type="range" min="0" max="1" step="0.1" value="1"></div>
        </div>
        <div class="actions">
          <button class="btn-primary" id="play">Chạy / Tạm dừng</button>
          <button class="btn-secondary" id="reset">Đặt lại</button>
        </div>
        <canvas id="cv" width="900" height="240"></canvas>
        <div class="readout" id="out"></div>
      \`;
      const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
      let running = false, collided = false, x1 = 180, x2 = 580, v1 = 3, v2 = 0;
      const g = (k) => parseFloat(document.getElementById(k).value);
      function reset() {
        running = false; collided = false; x1 = 180; x2 = 580;
        v1 = g('v1'); v2 = g('v2');
        updateLabels(); draw();
      }
      function updateLabels() {
        document.getElementById('lm1').textContent = g('m1').toFixed(1);
        document.getElementById('lm2').textContent = g('m2').toFixed(1);
        document.getElementById('lv1').textContent = g('v1').toFixed(1);
        document.getElementById('lv2').textContent = g('v2').toFixed(1);
        document.getElementById('le').textContent = g('e').toFixed(1);
      }
      ['m1','m2','v1','v2','e'].forEach(k => document.getElementById(k).oninput = reset);
      document.getElementById('play').onclick = () => { running = !running; };
      document.getElementById('reset').onclick = reset;
      function draw() {
        const m1 = g('m1'), m2 = g('m2');
        ctx.clearRect(0,0,cv.width,cv.height);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(30, 175, 840, 8);
        ctx.fillStyle = '#0284c7'; ctx.fillRect(x1, 115, 76, 60);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('Xe 1 ('+m1+'kg)', x1+6, 150);
        ctx.fillStyle = '#059669'; ctx.fillRect(x2, 115, 76, 60);
        ctx.fillStyle = '#fff'; ctx.fillText('Xe 2 ('+m2+'kg)', x2+6, 150);
        const pTotal = m1 * v1 + m2 * v2;
        const ke = 0.5*m1*v1*v1 + 0.5*m2*v2*v2;
        document.getElementById('out').innerHTML =
          'v₁ = ' + v1.toFixed(2) + ' m/s | v₂ = ' + v2.toFixed(2) + ' m/s | ' +
          'Tổng động lượng Σp = ' + pTotal.toFixed(2) + ' kg·m/s | Tổng động năng Wđ = ' + ke.toFixed(2) + ' J';
      }
      function tick() {
        if (running) {
          const dt = 0.016, scale = 55;
          x1 += v1 * scale * dt; x2 += v2 * scale * dt;
          if (!collided && x1 + 76 >= x2) {
            collided = true;
            const m1 = g('m1'), m2 = g('m2'), e = g('e');
            const nv1 = (m1*v1 + m2*v2 - m2*e*(v1 - v2)) / (m1 + m2);
            const nv2 = (m1*v1 + m2*v2 + m1*e*(v1 - v2)) / (m1 + m2);
            v1 = nv1; v2 = nv2;
            x1 = x2 - 76;
          }
          if (x1 < 30 || x2 + 76 > 870) running = false;
          draw();
        }
        requestAnimationFrame(tick);
      }
      reset(); tick();
    `;
  }
  return `
    document.getElementById('app').innerHTML = \`
      <div class="grid">
        <div class="ctrl"><label>Tham số 1 <span id="lp1">1.0</span></label><input id="p1" type="range" min="0.2" max="5" step="0.2" value="1"></div>
        <div class="ctrl"><label>Tham số 2 <span id="lp2">2.0</span></label><input id="p2" type="range" min="0.5" max="10" step="0.5" value="2"></div>
      </div>
      <div class="actions">
        <button class="btn-primary" id="play">Chạy / Tạm dừng</button>
        <button class="btn-secondary" id="reset">Đặt lại</button>
      </div>
      <canvas id="cv" width="900" height="280"></canvas>
      <div class="readout" id="out"></div>
    \`;
    const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
    let t = 0, running = true;
    document.getElementById('play').onclick = () => { running = !running; };
    document.getElementById('reset').onclick = () => { t = 0; };
    function frame() {
      const p1 = parseFloat(document.getElementById('p1').value);
      const p2 = parseFloat(document.getElementById('p2').value);
      document.getElementById('lp1').textContent = p1.toFixed(1);
      document.getElementById('lp2').textContent = p2.toFixed(1);
      if (running) t += 0.02;
      ctx.clearRect(0,0,cv.width,cv.height);
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 0; x < 860; x += 4) {
        const y = 140 + Math.sin(x * 0.02 * p1 - t * p2) * 70;
        if (x === 0) ctx.moveTo(20 + x, y); else ctx.lineTo(20 + x, y);
      }
      ctx.stroke();
      document.getElementById('out').textContent = 'Thời gian t = ' + t.toFixed(2) + ' s | Tham số 1 = ' + p1.toFixed(1) + ' | Tham số 2 = ' + p2.toFixed(1);
      requestAnimationFrame(frame);
    }
    frame();
  `;
}

export function downloadStandaloneOfflineHtml(id: StandaloneOfflineSimMeta['id']): void {
  const meta = OFFLINE_HTML_CATALOG.find((m) => m.id === id) || OFFLINE_HTML_CATALOG[0];
  const html = buildStandaloneShell(meta.title, `Vật lí lớp ${meta.grade}`, getScriptForSim(id));
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = meta.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
