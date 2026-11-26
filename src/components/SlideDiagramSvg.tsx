import type { DeckDiagramType } from '../utils/slideDeckModel';

interface SlideDiagramSvgProps {
  type: DeckDiagramType;
  className?: string;
}

export function SlideDiagramSvg({ type, className = 'w-full h-full' }: SlideDiagramSvgProps) {
  switch (type) {
    case 'pole_vault':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="So sánh Nhảy sào và Nhảy cao">
          <defs>
            <linearGradient id="skyPole" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#EFF6FF" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="220" rx="12" fill="url(#skyPole)" />
          <rect x="0" y="182" width="360" height="38" fill="#84CC16" />
          {/* Left: Pole Vault 6,31 m */}
          <line x1="60" y1="36" x2="60" y2="182" stroke="#475569" strokeWidth="3" />
          <line x1="145" y1="36" x2="145" y2="182" stroke="#475569" strokeWidth="3" />
          <line x1="56" y1="42" x2="149" y2="42" stroke="#DC2626" strokeWidth="3" />
          <path d="M 35 182 Q 82 98 112 46" fill="none" stroke="#EA580C" strokeWidth="4" />
          <circle cx="105" cy="36" r="8" fill="#0369A1" />
          <line x1="105" y1="44" x2="98" y2="62" stroke="#0369A1" strokeWidth="4" />
          <rect x="44" y="12" width="118" height="22" rx="6" fill="#FFFFFF" stroke="#0284C7" />
          <text x="103" y="27" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#B91C1C">
            Nhảy sào: 6,31 m
          </text>
          {/* Right: High Jump 2,45 m */}
          <line x1="225" y1="104" x2="225" y2="182" stroke="#475569" strokeWidth="3" />
          <line x1="310" y1="104" x2="310" y2="182" stroke="#475569" strokeWidth="3" />
          <line x1="220" y1="112" x2="315" y2="112" stroke="#DC2626" strokeWidth="3" />
          <path d="M 248 104 Q 268 94 288 106" fill="none" stroke="#1D4ED8" strokeWidth="4" />
          <circle cx="248" cy="100" r="7" fill="#1D4ED8" />
          <rect x="206" y="74" width="122" height="22" rx="6" fill="#FFFFFF" stroke="#0284C7" />
          <text x="267" y="89" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#0369A1">
            Nhảy cao: 2,45 m
          </text>
          <text x="180" y="205" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#14532D">
            Wđ + Wt(đàn hồi) → Wt(trọng trường)
          </text>
        </svg>
      );

    case 'freefall_throw':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Rơi tự do và ném thẳng đứng">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          {/* Left: Free fall */}
          <text x="92" y="24" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#1E3A8A">
            Thả rơi tự do
          </text>
          <line x1="30" y1="190" x2="155" y2="190" stroke="#64748B" strokeWidth="2.5" />
          <line x1="92" y1="48" x2="92" y2="184" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.5" />
          <circle cx="92" cy="56" r="14" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
          {/* Gravity P downward */}
          <line x1="92" y1="70" x2="92" y2="122" stroke="#DC2626" strokeWidth="3" />
          <polygon points="92,130 86,118 98,118" fill="#DC2626" />
          <text x="104" y="106" fontFamily="Times New Roman" fontSize="14" fontWeight="bold" fontStyle="italic" fill="#DC2626">
            P
          </text>
          {/* Velocity v downward */}
          <line x1="65" y1="62" x2="65" y2="108" stroke="#059669" strokeWidth="2.5" />
          <polygon points="65,116 60,104 70,104" fill="#059669" />
          <text x="48" y="92" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fontStyle="italic" fill="#059669">
            v
          </text>
          <text x="92" y="208" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fill="#334155">
            h giảm, v tăng (Wt → Wđ)
          </text>

          <line x1="180" y1="18" x2="180" y2="205" stroke="#E2E8F0" strokeWidth="1.5" />

          {/* Right: Vertical throw */}
          <text x="270" y="24" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#B91C1C">
            Ném thẳng đứng lên
          </text>
          <line x1="205" y1="190" x2="335" y2="190" stroke="#64748B" strokeWidth="2.5" />
          <line x1="270" y1="45" x2="270" y2="184" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.5" />
          <circle cx="270" cy="148" r="14" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          {/* v0 upward */}
          <line x1="270" y1="134" x2="270" y2="74" stroke="#059669" strokeWidth="3" />
          <polygon points="270,66 264,78 276,78" fill="#059669" />
          <text x="282" y="94" fontFamily="Times New Roman" fontSize="14" fontWeight="bold" fontStyle="italic" fill="#059669">
            v₀
          </text>
          {/* P downward */}
          <line x1="243" y1="148" x2="243" y2="182" stroke="#DC2626" strokeWidth="2.5" />
          <polygon points="243,188 238,177 248,177" fill="#DC2626" />
          <text x="225" y="174" fontFamily="Times New Roman" fontSize="14" fontWeight="bold" fontStyle="italic" fill="#DC2626">
            P
          </text>
          <text x="270" y="208" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fill="#334155">
            h tăng, v giảm (Wđ → Wt)
          </text>
        </svg>
      );

    case 'pendulum':
    case 'pendulum_wave':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Con lắc đơn dao động A-O-B">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          <line x1="120" y1="20" x2="240" y2="20" stroke="#334155" strokeWidth="5" />
          {/* Arc A - O - B */}
          <path d="M 86 126 Q 180 198 274 126" fill="none" stroke="#94A3B8" strokeDasharray="5 4" strokeWidth="2" />
          {/* Reference level O */}
          <line x1="56" y1="162" x2="304" y2="162" stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="1.5" />
          <line x1="56" y1="126" x2="304" y2="126" stroke="#FCA5A5" strokeDasharray="3 3" strokeWidth="1.5" />
          {/* Strings */}
          <line x1="180" y1="20" x2="86" y2="126" stroke="#2563EB" strokeWidth="2.2" />
          <line x1="180" y1="20" x2="180" y2="162" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.8" />
          <line x1="180" y1="20" x2="274" y2="126" stroke="#2563EB" strokeWidth="2.2" />
          {/* Bobs */}
          <circle cx="86" cy="126" r="13" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <circle cx="180" cy="162" r="13" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
          <circle cx="274" cy="126" r="13" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          {/* Height indicator */}
          <line x1="64" y1="126" x2="64" y2="162" stroke="#DC2626" strokeWidth="2" />
          <text x="50" y="148" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fontStyle="italic" fill="#DC2626">
            h
          </text>
          {/* Labels */}
          <text x="86" y="106" textAnchor="middle" fontFamily="Times New Roman" fontSize="15" fontWeight="bold" fill="#991B1B">
            A
          </text>
          <text x="180" y="190" textAnchor="middle" fontFamily="Times New Roman" fontSize="15" fontWeight="bold" fill="#0369A1">
            O (Wt = 0)
          </text>
          <text x="274" y="106" textAnchor="middle" fontFamily="Times New Roman" fontSize="15" fontWeight="bold" fill="#991B1B">
            B
          </text>
          <text x="180" y="210" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#334155">
            Cung AO: Wt → Wđ  |  Cung OB: Wđ → Wt
          </text>
        </svg>
      );

    case 'hydropower':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Đập thủy điện">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#ECFEFF" stroke="#BAE6FD" />
          {/* Upper reservoir */}
          <rect x="18" y="46" width="120" height="72" fill="#0284C7" />
          <text x="78" y="78" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#FFFFFF">
            Hồ chứa trên cao
          </text>
          <text x="78" y="96" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fill="#FEF08A">
            (Thế năng lớn)
          </text>
          {/* Concrete dam wall */}
          <polygon points="138,40 166,40 205,180 138,180" fill="#64748B" />
          {/* Penstock water pipe */}
          <path d="M 138 96 L 236 164" stroke="#0EA5E9" strokeWidth="14" strokeLinecap="round" />
          <path d="M 148 102 L 222 154" stroke="#E0F2FE" strokeDasharray="6 6" strokeWidth="2.5" />
          {/* Turbine & Generator */}
          <circle cx="246" cy="166" r="24" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
          <text x="246" y="170" textAnchor="middle" fontFamily="Times New Roman" fontSize="11" fontWeight="bold" fill="#FFFFFF">
            Tua-bin
          </text>
          <rect x="284" y="138" width="58" height="44" rx="6" fill="#0F172A" />
          <text x="313" y="164" textAnchor="middle" fontFamily="Times New Roman" fontSize="11" fontWeight="bold" fill="#FEF08A">
            Phát điện
          </text>
          <text x="180" y="205" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#0369A1">
            Thế năng → Động năng dòng nước → Điện năng
          </text>
        </svg>
      );

    case 'roller_coaster':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Tàu lượn siêu tốc">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#EFF6FF" stroke="#BFDBFE" />
          <path d="M 24 44 C 82 44, 115 174, 185 174 C 245 174, 265 92, 336 92" fill="none" stroke="#1E40AF" strokeWidth="5" />
          <line x1="60" y1="54" x2="60" y2="186" stroke="#94A3B8" strokeWidth="2" />
          <line x1="185" y1="174" x2="185" y2="186" stroke="#94A3B8" strokeWidth="2" />
          <line x1="300" y1="92" x2="300" y2="186" stroke="#94A3B8" strokeWidth="2" />
          <line x1="20" y1="186" x2="340" y2="186" stroke="#475569" strokeWidth="2.5" />
          <rect x="44" y="28" width="36" height="16" rx="4" fill="#DC2626" />
          <text x="62" y="22" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#B91C1C">
            Đỉnh (Wt max)
          </text>
          <rect x="166" y="156" width="36" height="16" rx="4" fill="#059669" />
          <text x="184" y="146" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#047857">
            Đáy (Wđ max, v rất lớn)
          </text>
          <text x="180" y="208" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#1E3A8A">
            Khi xuống dốc: Thế năng → Động năng
          </text>
        </svg>
      );

    case 'collision':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Va chạm hai xe bảo toàn động lượng">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="180" y="24" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#1E3A8A">
            Va chạm trên đệm khí nằm ngang (Hệ kín)
          </text>
          {/* Track */}
          <rect x="26" y="148" width="308" height="14" rx="4" fill="#CBD5E1" stroke="#64748B" />
          {/* Cart 1 */}
          <rect x="58" y="106" width="66" height="40" rx="6" fill="#2563EB" />
          <text x="91" y="131" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#FFFFFF">
            m₁
          </text>
          <line x1="126" y1="126" x2="170" y2="126" stroke="#DC2626" strokeWidth="3" />
          <polygon points="178,126 167,120 167,132" fill="#DC2626" />
          <text x="150" y="114" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fontStyle="italic" fill="#DC2626">
            v₁, p₁
          </text>
          {/* Cart 2 */}
          <rect x="218" y="106" width="66" height="40" rx="6" fill="#EA580C" />
          <text x="251" y="131" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#FFFFFF">
            m₂
          </text>
          <text x="251" y="96" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fill="#9A3412">
            v₂
          </text>
          {/* Axes */}
          <line x1="26" y1="184" x2="334" y2="184" stroke="#0F172A" strokeWidth="1.5" />
          <polygon points="340,184 331,179 331,189" fill="#0F172A" />
          <text x="336" y="200" fontFamily="Times New Roman" fontSize="12" fontStyle="italic" fill="#0F172A">
            Ox
          </text>
          <text x="170" y="205" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#0369A1">
            p₁ + p₂ = p₁′ + p₂′
          </text>
        </svg>
      );

    case 'newton_ramp':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Định luật II Newton">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          <rect x="26" y="160" width="308" height="12" rx="3" fill="#94A3B8" />
          <rect x="110" y="114" width="76" height="46" rx="6" fill="#0284C7" />
          <text x="148" y="142" textAnchor="middle" fontFamily="Times New Roman" fontSize="14" fontWeight="bold" fill="#FFFFFF">
            m
          </text>
          {/* F vector */}
          <line x1="188" y1="137" x2="275" y2="137" stroke="#DC2626" strokeWidth="3.5" />
          <polygon points="285,137 272,130 272,144" fill="#DC2626" />
          <text x="236" y="124" textAnchor="middle" fontFamily="Times New Roman" fontSize="15" fontWeight="bold" fontStyle="italic" fill="#DC2626">
            F
          </text>
          {/* a vector */}
          <line x1="188" y1="88" x2="255" y2="88" stroke="#059669" strokeWidth="3" />
          <polygon points="264,88 253,82 253,94" fill="#059669" />
          <text x="224" y="76" textAnchor="middle" fontFamily="Times New Roman" fontSize="14" fontWeight="bold" fontStyle="italic" fill="#059669">
            a = F / m
          </text>
          <text x="180" y="204" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#1E3A8A">
            Gia tốc tỉ lệ thuận với F và tỉ lệ nghịch với m
          </text>
        </svg>
      );

    case 'circular_motion':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Chuyển động tròn đều">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          <circle cx="180" cy="110" r="68" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="5 4" />
          <circle cx="180" cy="110" r="4" fill="#0F172A" />
          <text x="170" y="126" fontFamily="Times New Roman" fontSize="13" fontWeight="bold">O</text>
          <line x1="180" y1="110" x2="248" y2="110" stroke="#475569" strokeWidth="2" />
          <text x="214" y="126" fontFamily="Times New Roman" fontSize="13" fontStyle="italic">R</text>
          <circle cx="248" cy="110" r="10" fill="#EA580C" />
          {/* Fht inward */}
          <line x1="238" y1="110" x2="196" y2="110" stroke="#DC2626" strokeWidth="3" />
          <polygon points="188,110 199,104 199,116" fill="#DC2626" />
          <text x="214" y="100" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fontStyle="italic" fill="#DC2626">
            Fht
          </text>
          {/* v tangent */}
          <line x1="248" y1="100" x2="248" y2="48" stroke="#059669" strokeWidth="3" />
          <polygon points="248,40 242,51 254,51" fill="#059669" />
          <text x="262" y="68" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fontStyle="italic" fill="#059669">
            v
          </text>
          <text x="180" y="205" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#1E3A8A">
            aht = v² / R = ω²·R (hướng vào tâm O)
          </text>
        </svg>
      );

    case 'wave_interference':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Giao thoa hai nguồn sóng">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#EFF6FF" stroke="#BFDBFE" />
          {[28, 52, 76, 100].map((r) => (
            <circle key={`s1-${r}`} cx="120" cy="110" r={r} fill="none" stroke="#2563EB" strokeOpacity="0.65" strokeWidth="1.8" />
          ))}
          {[28, 52, 76, 100].map((r) => (
            <circle key={`s2-${r}`} cx="240" cy="110" r={r} fill="none" stroke="#DC2626" strokeOpacity="0.65" strokeWidth="1.8" />
          ))}
          <circle cx="120" cy="110" r="6" fill="#1D4ED8" />
          <text x="120" y="130" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#1D4ED8">S₁</text>
          <circle cx="240" cy="110" r="6" fill="#B91C1C" />
          <text x="240" y="130" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#B91C1C">S₂</text>
          <line x1="180" y1="24" x2="180" y2="186" stroke="#059669" strokeWidth="2.5" strokeDasharray="5 3" />
          <text x="180" y="205" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#065F46">
            Cực đại: d₂ - d₁ = k·λ  |  Cực tiểu: (k + ½)·λ
          </text>
        </svg>
      );

    case 'flux_coil':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Từ thông và Cảm ứng điện từ">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          {/* Magnet */}
          <rect x="44" y="88" width="54" height="36" fill="#DC2626" />
          <text x="71" y="111" textAnchor="middle" fontFamily="Times New Roman" fontSize="14" fontWeight="bold" fill="#FFFFFF">S</text>
          <rect x="98" y="88" width="54" height="36" fill="#2563EB" />
          <text x="125" y="111" textAnchor="middle" fontFamily="Times New Roman" fontSize="14" fontWeight="bold" fill="#FFFFFF">N</text>
          <line x1="154" y1="106" x2="196" y2="106" stroke="#059669" strokeWidth="3" />
          <polygon points="204,106 193,100 193,112" fill="#059669" />
          <text x="178" y="94" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fontStyle="italic" fill="#059669">v</text>
          {/* Coil */}
          {[226, 240, 254, 268].map((cx) => (
            <ellipse key={cx} cx={cx} cy="106" rx="12" ry="42" fill="none" stroke="#D97706" strokeWidth="3.5" />
          ))}
          <text x="180" y="202" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#1E3A8A">
            Φ = N·B·S·cosα  ⇒  ec = -ΔΦ / Δt
          </text>
        </svg>
      );

    case 'gas_piston':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Định luật Boyle p-V">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          {/* Cylinder */}
          <rect x="46" y="42" width="90" height="136" fill="#E0F2FE" stroke="#0369A1" strokeWidth="3" />
          <rect x="48" y="90" width="86" height="14" fill="#64748B" />
          <line x1="91" y1="30" x2="91" y2="90" stroke="#475569" strokeWidth="6" />
          <text x="91" y="144" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#0369A1">
            T = const
          </text>
          {/* p-V hyperbola */}
          <line x1="186" y1="168" x2="328" y2="168" stroke="#0F172A" strokeWidth="2" />
          <line x1="186" y1="40" x2="186" y2="168" stroke="#0F172A" strokeWidth="2" />
          <path d="M 198 52 Q 225 135 318 156" fill="none" stroke="#DC2626" strokeWidth="3" />
          <text x="176" y="48" fontFamily="Times New Roman" fontSize="13" fontStyle="italic">p</text>
          <text x="328" y="182" fontFamily="Times New Roman" fontSize="13" fontStyle="italic">V</text>
          <text x="180" y="205" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#B91C1C">
            Quá trình đẳng nhiệt: p₁·V₁ = p₂·V₂
          </text>
        </svg>
      );

    case 'thermal_vapor':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Nhiệt hóa hơi riêng">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFBEB" stroke="#FDE68A" />
          <rect x="115" y="54" width="130" height="108" rx="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
          <rect x="118" y="108" width="124" height="51" fill="#38BDF8" />
          <path d="M 148 92 Q 140 72 154 56" fill="none" stroke="#64748B" strokeWidth="2" />
          <path d="M 184 94 Q 176 74 190 56" fill="none" stroke="#64748B" strokeWidth="2" />
          <path d="M 216 92 Q 208 72 222 56" fill="none" stroke="#64748B" strokeWidth="2" />
          <text x="180" y="140" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#FFFFFF">
            Nhiệt độ sôi ts = const
          </text>
          <text x="180" y="202" textAnchor="middle" fontFamily="Times New Roman" fontSize="13" fontWeight="bold" fill="#B45309">
            Q = L·m  (Nhiệt lượng hóa hơi riêng L, J/kg)
          </text>
        </svg>
      );

    case 'radioactive_decay':
      return (
        <svg viewBox="0 0 360 220" className={className} aria-label="Đồ thị phân rã phóng xạ">
          <rect x="0" y="0" width="360" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" />
          <line x1="56" y1="168" x2="320" y2="168" stroke="#0F172A" strokeWidth="2" />
          <line x1="56" y1="34" x2="56" y2="168" stroke="#0F172A" strokeWidth="2" />
          <path d="M 56 46 Q 125 142 308 162" fill="none" stroke="#DC2626" strokeWidth="3" />
          <circle cx="118" cy="108" r="4.5" fill="#0284C7" />
          <line x1="56" y1="108" x2="118" y2="108" stroke="#94A3B8" strokeDasharray="3 3" />
          <line x1="118" y1="108" x2="118" y2="168" stroke="#94A3B8" strokeDasharray="3 3" />
          <text x="40" y="48" fontFamily="Times New Roman" fontSize="12" fontWeight="bold">N₀</text>
          <text x="28" y="112" fontFamily="Times New Roman" fontSize="12">N₀/2</text>
          <text x="115" y="182" fontFamily="Times New Roman" fontSize="12" fontWeight="bold">T</text>
          <text x="180" y="205" textAnchor="middle" fontFamily="Times New Roman" fontSize="12" fontWeight="bold" fill="#1E3A8A">
            N(t) = N₀ · 2^(-t/T) = N₀ · e^(-λt)
          </text>
        </svg>
      );
  }
}
