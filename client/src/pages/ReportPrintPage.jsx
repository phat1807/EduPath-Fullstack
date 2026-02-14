import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
const ReportPrintPage = () => {
  const { state, findProfile, findTestResult, majorGroups, universities } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const studentId = searchParams.get('studentId');
  const student = state.users.find((user) => user.id === studentId);
  const profile = student ? findProfile(student.id) : null;
  const result = student ? findTestResult(student.id) : null;

  const topMajors = useMemo(() => {
    if (!result) return [];
    return result.topMajorGroupCodes
      .map((code) => majorGroups.find((group) => group.code === code))
      .filter(Boolean);
  }, [result, majorGroups]);

  const suggestedUniversities = useMemo(() => {
    if (!result) return [];
    return universities.filter((uni) => uni.majors.some((code) => result.topMajorGroupCodes.includes(code))).slice(0, 3);
  }, [result, universities]);

  if (!student) {
    return (
      <section className="report-print min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Không tìm thấy học sinh</h1>
            <button 
              type="button" 
              onClick={() => navigate('/')}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Quay lại
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="report-print min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Print Toolbar */}
        <div className="print-toolbar bg-white rounded-lg shadow-lg p-4 mb-6 flex justify-between items-center">
          <button 
            type="button" 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            ← Quay lại
          </button>
          <button 
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold" 
            type="button" 
            onClick={() => window.print()}
          >
            In/PDF
          </button>
        </div>

        {/* Report Content */}
        <div className="report-sheet bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <header className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 text-center">
            <h1 className="text-4xl font-bold mb-2">EduPath Report</h1>
            <p className="text-xl mb-1">Học sinh: {student.fullName}</p>
            <p className="text-lg opacity-90">
              Lớp: {profile?.gradeLevel} · Tổ hợp: {profile?.stream}
            </p>
          </header>

          {/* Main Content */}
          <div className="p-8 space-y-8">
            {/* Test Results */}
            <section className="border-b border-gray-200 pb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                🎯 Tổng quan kết quả
              </h2>
              <div className="bg-blue-50 rounded-lg p-6 mb-4">
                <p className="text-lg font-semibold text-blue-900 mb-2">
                  Kết quả test: {result?.traitSummary || 'Chưa có'}
                </p>
                <p className="text-blue-700">
                  Bài test: {result?.testLabel || 'Chưa hoàn thành'}
                </p>
              </div>
              
              {topMajors.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Ngành học phù hợp:</h3>
                  <ul className="space-y-2">
                    {topMajors.map((major) => (
                      <li key={major.code} className="flex items-start gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600 text-sm font-bold mt-0.5">
                          ✓
                        </span>
                        <div>
                          <strong className="text-gray-900">{major.name}</strong>
                          <p className="text-gray-600 text-sm">{major.shortDesc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* University Recommendations */}
            <section className="border-b border-gray-200 pb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                🏫 Đề xuất trường
              </h2>
              {suggestedUniversities.length > 0 ? (
                <ol className="space-y-3">
                  {suggestedUniversities.map((uni, index) => (
                    <li key={uni.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{uni.name}</h4>
                        <p className="text-sm text-gray-600">
                          {uni.city} – Điểm chuẩn {uni.minScore} · Học phí {uni.tuitionPerYear} triệu/năm
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-gray-500 italic">Chưa có dữ liệu đề xuất trường</p>
              )}
            </section>

            {/* Roadmap */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                🗺️ Lộ trình hành động
              </h2>
              {profile?.roadmap?.length ? (
                <ol className="space-y-3">
                  {profile.roadmap.map((step, index) => (
                    <li key={step.id} className="flex items-start gap-3 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-600 font-bold text-sm">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <strong className="text-gray-900">{step.title}</strong>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            step.status === 'done' 
                              ? 'bg-green-100 text-green-700' 
                              : step.status === 'doing'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {step.status === 'done' ? 'Hoàn thành' : step.status === 'doing' ? 'Đang làm' : 'Chưa bắt đầu'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">Hạn: {step.dueDate}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-gray-500 italic">Chưa có lộ trình được tạo</p>
              )}
            </section>
          </div>

          {/* Footer */}
          <footer className="bg-gray-50 p-6 text-center text-sm text-gray-500">
            <p>Báo cáo được tạo bởi EduPath - Hệ thống hướng nghiệp thông minh</p>
            <p>Ngày tạo: {new Date().toLocaleDateString('vi-VN')}</p>
          </footer>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .print-toolbar {
            display: none !important;
          }
          
          .report-print {
            padding: 0 !important;
            background: white !important;
          }
          
          .report-sheet {
            box-shadow: none !important;
            border-radius: 0 !important;
          }
          
          body {
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
        }
      `}</style>
    </section>
  );
};

export default ReportPrintPage;
