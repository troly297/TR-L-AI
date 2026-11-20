import { useState } from 'react';
import {
  Atom,
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import type { LessonPlan, WorkspaceTab } from '../types/lessonPlan';

interface HomeViewProps {
  onNavigate: (tab: WorkspaceTab) => void;
  currentPlan: LessonPlan | null;
  savedCount: number;
  isOnline: boolean;
}

export function HomeView({
  onNavigate,
  currentPlan,
  savedCount,
  isOnline,
}: HomeViewProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="bg-white border border-sky-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6 bg-gradient-to-br from-sky-50/80 via-white to-emerald-50/40">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-sky-700">
              Chương trình GDPT 2018 · Dạy học phát triển phẩm chất và năng lực Vật lí
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              Trợ lý AI Thiết kế Kế hoạch Bài dạy Vật lí THPT
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Hỗ trợ giáo viên xây dựng tiến trình bài dạy theo đúng phương pháp sư phạm đã chọn, thiết kế phiếu học tập theo hoạt động, tạo bộ công cụ kiểm tra đánh giá đa dạng, chạy thí nghiệm mô phỏng ngoại tuyến và xuất tệp Word hoàn chỉnh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('input')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <Sparkles className="w-4 h-4" />
              Soạn kế hoạch bài dạy mới
            </button>

            <button
              type="button"
              onClick={() => onNavigate('simulations')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Atom className="w-4 h-4" />
              Mở mô phỏng Vật lí (Ngoại tuyến)
            </button>

            {currentPlan && (
              <button
                type="button"
                onClick={() => onNavigate('plan')}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" />
                Tiếp tục bài đang soạn
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-sky-50 relative min-h-[220px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-sky-100">
          {!imageFailed ? (
            <img
              src="/src/assets/images/physics_pedagogy_workspace_1795058609671.jpg"
              alt="Minh họa bàn làm việc thí nghiệm quang học và dao động điều hòa môn Vật lí THPT"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
              <BookOpen className="w-12 h-12 text-sky-600 mb-3" />
              <p className="text-base font-semibold text-slate-800">
                Không gian thiết kế bài dạy Vật lí THPT
              </p>
              <p className="text-xs text-slate-500 mt-1">Lớp 10 · Lớp 11 · Lớp 12</p>
            </div>
          )}
        </div>
      </section>

      {!isOnline && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-sm text-amber-900">
          <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Bạn đang sử dụng ứng dụng ở chế độ ngoại tuyến (Offline)</p>
            <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
              Khu vực <strong>Thí nghiệm và mô phỏng</strong> cùng toàn bộ <strong>Tài liệu đã lưu</strong> trên trình duyệt vẫn hoạt động bình thường. Các tính năng gọi AI sẽ sẵn sàng trở lại khi có kết nối Internet.
            </p>
          </div>
        </div>
      )}

      {/* 4 Core Pillars Grid */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">
            Các khu vực chức năng chính dành cho giáo viên
          </h2>
          <p className="text-sm text-slate-500">
            Quy trình soạn bài liền mạch từ nhập liệu sư phạm đến xuất bản tài liệu giảng dạy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="text-left bg-white border border-sky-200 hover:border-sky-400 rounded-xl p-5 space-y-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">1. Soạn tiến trình bài dạy</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Chọn khối lớp, bộ SGK, phương pháp dạy học (Thực nghiệm, Mô hình hóa, STEM, Dự án...) để AI thiết kế tiến trình 4 pha chi tiết.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(currentPlan ? 'worksheets' : 'input')}
            className="text-left bg-white border border-emerald-200 hover:border-emerald-400 rounded-xl p-5 space-y-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">2. Thiết kế phiếu học tập</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tạo phiếu học tập riêng cho từng hoạt động với nhiệm vụ quan sát, dự đoán, bảng số liệu trống, sơ đồ và xuất Word riêng.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(currentPlan ? 'assessment' : 'input')}
            className="text-left bg-white border border-amber-200 hover:border-amber-400 rounded-xl p-5 space-y-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">3. Kiểm tra & đánh giá</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tạo câu hỏi trắc nghiệm, đúng–sai, trả lời ngắn, giải thích hiện tượng, bảng kiểm quan sát, Rubric và phiếu tự đánh giá.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('simulations')}
            className="text-left bg-white border border-sky-200 hover:border-sky-400 rounded-xl p-5 space-y-3 transition-colors"
          >
            <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <Atom className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">4. Mô phỏng Vật lí ngoại tuyến</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Tương tác trực tiếp thí nghiệm va chạm bảo toàn động lượng và dao động điều hòa ngay cả khi phòng học không có Internet.
            </p>
          </button>
        </div>
      </section>

      {/* Local Storage Transparency & Library Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-sky-50 text-sky-700 shrink-0">
            <FolderArchive className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 tabular-nums">
              Lưu trữ cục bộ an toàn trên trình duyệt ({savedCount} kế hoạch đã lưu)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Các kế hoạch bài dạy và bản nháp biểu mẫu được lưu trong bộ nhớ trình duyệt (<code className="font-mono text-xs">localStorage</code>) trên thiết bị của thầy/cô để có thể xem lại ngay cả khi mất mạng. Thầy/cô cũng có thể xuất tệp Word (<code className="font-mono text-xs">.docx</code>) hoặc sao lưu JSON bất kỳ lúc nào.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('saved')}
          className="px-4 py-2 text-xs sm:text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Mở tài liệu đã lưu
        </button>
      </section>
    </div>
  );
}
