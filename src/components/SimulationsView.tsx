import { useEffect, useState } from 'react';
import {
  Atom,
  Download,
  ExternalLink,
  FilePlus2,
  Globe,
  Loader2,
  Search,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import type { LessonPlan, ResourceSearchResult } from '../types/lessonPlan';
import { MomentumCollisionSim } from './MomentumCollisionSim';
import { SpringOscillatorSim } from './SpringOscillatorSim';
import { PendulumEnergySim } from './PendulumEnergySim';
import { NewtonSecondLawSim } from './NewtonSecondLawSim';
import { WaveInterferenceSim } from './WaveInterferenceSim';
import { MagneticFluxSim } from './MagneticFluxSim';
import { IdealGasBoyleSim } from './IdealGasBoyleSim';
import { RadioactiveDecaySim } from './RadioactiveDecaySim';
import {
  downloadStandaloneOfflineHtml,
  type StandaloneOfflineSimMeta,
} from '../utils/offlineSimExport';
import { CURRICULUM_CATALOG } from '../data/curriculumCatalog';
import { fetchJsonSafe } from '../utils/safeFetchJson';

interface SimulationsViewProps {
  plan: LessonPlan | null;
  selectedSimId?: StandaloneOfflineSimMeta['id'] | null;
  isOnline: boolean;
  onAttachSimTaskToWorksheet?: (taskText: string) => void;
}

type SimSubTab = StandaloneOfflineSimMeta['id'] | 'online_resources';

const LAB_CARDS: Array<{
  id: StandaloneOfflineSimMeta['id'];
  grade: string;
  title: string;
  lessons: string;
}> = [
  {
    id: 'newton',
    grade: 'Lớp 10',
    title: 'Định luật II Newton & Chuyển động biến đổi đều',
    lessons: 'Chuyển động biến đổi đều · Định luật II Newton',
  },
  {
    id: 'pendulum',
    grade: 'Lớp 10',
    title: 'Con lắc & Bảo toàn cơ năng',
    lessons: 'Cơ năng và định luật bảo toàn cơ năng',
  },
  {
    id: 'momentum',
    grade: 'Lớp 10',
    title: 'Va chạm 1D & Bảo toàn động lượng',
    lessons: 'Động lượng và định luật bảo toàn động lượng',
  },
  {
    id: 'spring',
    grade: 'Lớp 11',
    title: 'Con lắc lò xo & Dao động điều hòa',
    lessons: 'Dao động điều hòa, vận tốc và gia tốc',
  },
  {
    id: 'wave',
    grade: 'Lớp 11',
    title: 'Giao thoa sóng cơ 2 nguồn kết hợp',
    lessons: 'Giao thoa sóng',
  },
  {
    id: 'flux',
    grade: 'Lớp 11–12',
    title: 'Từ thông & Cảm ứng điện từ',
    lessons: 'Từ thông và hiện tượng cảm ứng điện từ',
  },
  {
    id: 'gas',
    grade: 'Lớp 12',
    title: 'Khí lí tưởng & Định luật Boyle (p–V)',
    lessons: 'Nội năng (ĐL I NĐLH) · Định luật Boyle',
  },
  {
    id: 'radioactive',
    grade: 'Lớp 12',
    title: 'Phóng xạ hạt nhân & Chu kì bán rã',
    lessons: 'Hiện tượng phóng xạ và chu kì bán rã',
  },
];

export function SimulationsView({
  plan,
  selectedSimId,
  isOnline,
  onAttachSimTaskToWorksheet,
}: SimulationsViewProps) {
  const matchedCatalog = CURRICULUM_CATALOG.find(
    (c) => plan && c.lessonTitle.toLowerCase() === plan.input.lessonTitle.toLowerCase()
  );
  const defaultSimId: StandaloneOfflineSimMeta['id'] =
    selectedSimId || matchedCatalog?.simulationId || 'momentum';

  const [subTab, setSubTab] = useState<SimSubTab>(defaultSimId);
  const [searchTopic, setSearchTopic] = useState(
    plan?.input.lessonTitle ? `${plan.input.lessonTitle} PhET simulation` : ''
  );
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<ResourceSearchResult | null>(null);

  useEffect(() => {
    if (selectedSimId) {
      setSubTab(selectedSimId);
    } else if (matchedCatalog?.simulationId) {
      setSubTab(matchedCatalog.simulationId);
    }
  }, [selectedSimId, matchedCatalog?.simulationId]);

  const runSearch = async (topicOverride?: string) => {
    if (!isOnline) {
      setSearchError(
        'Đang ngoại tuyến: Không thể tra cứu học liệu trực tuyến. Thầy/cô vẫn có thể sử dụng đầy đủ 8 thí nghiệm mô phỏng tích hợp sẵn ở trên.'
      );
      return;
    }
    const query = (topicOverride ?? searchTopic).trim();
    if (!query) {
      setSearchError('Vui lòng nhập từ khóa hoặc tên hiện tượng Vật lí cần tìm học liệu.');
      return;
    }
    if (topicOverride) setSearchTopic(topicOverride);

    setIsSearching(true);
    setSearchError(null);
    try {
      const data = await fetchJsonSafe<ResourceSearchResult>('/api/resources/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: query,
          grade: plan?.input.grade || '10',
          lessonTitle: plan?.input.lessonTitle || query,
        }),
      });
      setSearchResult(data);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Lỗi tìm kiếm học liệu.');
    } finally {
      setIsSearching(false);
    }
  };

  const activeOfflineSimId = subTab !== 'online_resources' ? subTab : null;
  const activeCard = LAB_CARDS.find((c) => c.id === activeOfflineSimId);

  return (
    <div className="space-y-6">
      {/* Header & Lab Selector */}
      <section className="relative overflow-hidden bg-gradient-to-r from-cyan-50/90 via-white to-sky-50/90 border border-cyan-300 rounded-2xl shadow-xs p-6 space-y-4">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400"
        />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-800">
              <Atom className="w-4 h-4 text-cyan-600" />
              <span>Phòng Thí nghiệm Ảo Tích hợp (8 Lab Vật lí 10 · 11 · 12) · Dùng được cả khi Offline</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Thí nghiệm mô phỏng trực quan theo từng bài học
            </h1>
            <p className="text-sm text-slate-600">
              Chọn phòng thí nghiệm gắn với bài đang dạy, cho học sinh tự đo số liệu vào Phiếu học tập hoặc tải về tệp HTML độc lập.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeOfflineSimId && onAttachSimTaskToWorksheet && plan && (
              <button
                type="button"
                onClick={() =>
                  onAttachSimTaskToWorksheet(
                    `Thực hành trên mô phỏng "${activeCard?.title || activeOfflineSimId}": thay đổi thông số đầu vào qua 3 lần thử nghiệm, ghi kết quả đo thực tế vào bảng và rút ra nhận xét.`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-sky-950 bg-sky-100/85 hover:bg-sky-200/85 border border-sky-300 rounded-xl shadow-2xs transition-colors whitespace-nowrap"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-sky-700" />
                Chèn nhiệm vụ vào Phiếu học tập
              </button>
            )}
            {activeOfflineSimId && (
              <button
                type="button"
                onClick={() => downloadStandaloneOfflineHtml(activeOfflineSimId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-950 bg-emerald-100/85 hover:bg-emerald-200/85 border border-emerald-300 rounded-xl shadow-2xs transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-emerald-700" />
                Tải file HTML ngoại tuyến
              </button>
            )}
            <button
              type="button"
              onClick={() => setSubTab('online_resources')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors whitespace-nowrap ${
                subTab === 'online_resources'
                  ? 'bg-gradient-to-r from-sky-500 via-blue-600 to-teal-500 text-white border-sky-600 shadow-xs'
                  : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-50 hover:border-sky-400'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Tìm nguồn PhET / Video
            </button>
          </div>
        </div>

        {/* 8 Offline Lab Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-cyan-100">
          {LAB_CARDS.map((card) => {
            const active = subTab === card.id;
            const isMatchedLesson = matchedCatalog?.simulationId === card.id;
            const gradeColor = card.grade.includes('10')
              ? 'text-sky-700'
              : card.grade.includes('11')
                ? 'text-emerald-700'
                : 'text-violet-700';
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setSubTab(card.id)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-gradient-to-br from-sky-100/80 via-white to-cyan-100/80 border-sky-500 ring-2 ring-sky-200 text-sky-950 shadow-xs'
                    : 'bg-white border-sky-200 hover:border-sky-400 hover:bg-sky-50/50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className={`font-bold ${gradeColor}`}>{card.grade}</span>
                  <span className={isMatchedLesson ? 'font-bold text-amber-700' : 'text-slate-500'}>
                    {isMatchedLesson ? 'Gắn bài đang mở' : 'Offline HTML5'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 mt-1 line-clamp-1">
                  {card.title}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{card.lessons}</p>
              </button>
            );
          })}
        </div>
      </section>

      {subTab === 'momentum' && (
        <MomentumCollisionSim
          hasPlan={Boolean(plan)}
          onAttachToWorksheet={onAttachSimTaskToWorksheet}
        />
      )}

      {subTab === 'pendulum' && <PendulumEnergySim />}

      {subTab === 'newton' && <NewtonSecondLawSim />}

      {subTab === 'spring' && <SpringOscillatorSim />}

      {subTab === 'wave' && <WaveInterferenceSim />}

      {subTab === 'flux' && <MagneticFluxSim />}

      {subTab === 'gas' && <IdealGasBoyleSim />}

      {subTab === 'radioactive' && <RadioactiveDecaySim />}

      {subTab === 'online_resources' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          {!isOnline && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3 text-sm text-amber-900">
              <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Đang mất kết nối Internet</p>
                <p className="text-xs sm:text-sm mt-0.5">
                  Chức năng tra cứu liên kết web bên ngoài tạm thời không khả dụng. Thầy/cô vui lòng chọn 1 trong 8 thí nghiệm mô phỏng ngoại tuyến phía trên để tiếp tục giảng dạy.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
              <ShieldCheck className="w-4 h-4" />
              <span>Xác minh đường dẫn thực tế qua Google Search</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Tìm mô phỏng PhET, video thí nghiệm và hình ảnh Vật lí
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Ví dụ: PhET Collision Lab, thí nghiệm giao thoa sóng..."
              value={searchTopic}
              onChange={(e) => setSearchTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  runSearch();
                }
              }}
              className="flex-1 px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              disabled={!isOnline || isSearching}
              onClick={() => runSearch()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              {isSearching ? 'Đang tìm...' : 'Tìm & xác minh'}
            </button>
          </div>

          {searchError && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
              {searchError}
            </div>
          )}

          {searchResult && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-800 whitespace-pre-line">
                {searchResult.summary}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {searchResult.verifiedLinks.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors flex items-start justify-between gap-3 group"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 truncate">
                        {link.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{link.domain}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-sky-700 shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {plan && plan.visualResources.length > 0 && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Ý tưởng học liệu đề xuất cho bài đang soạn:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.visualResources.map((res) => (
                  <div
                    key={res.id}
                    className="p-4 rounded-xl border border-slate-200 space-y-2 text-sm"
                  >
                    <p className="text-xs font-medium text-sky-700">{res.linkedActivity}</p>
                    <p className="font-semibold text-slate-900">{res.title}</p>
                    <p className="text-xs text-slate-600">{res.pedagogicalUse}</p>
                    <button
                      type="button"
                      disabled={!isOnline}
                      onClick={() => runSearch(res.searchKeywords)}
                      className="text-xs font-semibold text-sky-700 hover:underline disabled:opacity-40"
                    >
                      Xác minh nguồn cho “{res.searchKeywords}”
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
