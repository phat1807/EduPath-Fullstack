// src/pages/TakeTestPage.jsx

import {
  Button,
  Card,
  Empty,
  Radio,
  Space,
  Tag,
  Typography,
  Progress,
  Divider,
} from "antd";
import {
  PlayCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ArrowRightOutlined,
  ReloadOutlined,
  RocketOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { assessmentCatalog } from "../data/assessments.js";

const { Title, Paragraph, Text } = Typography;

// Hàm khởi tạo đáp án ban đầu
const buildInitialAnswers = (questions) => {
  const map = {};
  questions.forEach((question) => (map[question.id] = ""));
  return map;
};

// Hàm chọn ngẫu nhiên bài test
const getRandomAssessment = () =>
  assessmentCatalog[Math.floor(Math.random() * assessmentCatalog.length)];

// Component hiển thị từng test card
const TestCard = ({ test, active, onSelect }) => (
  <Card
    hoverable
    onClick={() => onSelect(test)}
    className={`h-full overflow-hidden transition-all duration-500 group rounded-2xl relative
      ${
        active
          ? "ring-4 ring-indigo-500 shadow-[0_8px_40px_rgba(99,102,241,0.25)] scale-105"
          : "border border-transparent bg-white/60 backdrop-blur-xl hover:border-indigo-200 hover:shadow-[0_4px_20px_rgba(99,102,241,0.15)] hover:-translate-y-2"
      }`}
    bodyStyle={{ padding: 0 }}
  >
    {/* Hiệu ứng ánh sáng lướt */}
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shine_2s_linear_infinite]" />

    <div className="relative">
      <div className="h-48 overflow-hidden">
        <img
          src={test.coverImage}
          alt={`Minh họa ${test.name}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute top-4 left-4 right-4 flex justify-between">
          <Tag color="green" className="rounded-full px-3 py-1 font-semibold">
            Miễn phí
          </Tag>
          <Tag color="blue" className="rounded-full px-3 py-1 font-semibold">
            {test.shortLabel}
          </Tag>
        </div>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <Title level={4} className="!text-xl !font-bold !text-white !mb-1">
            {test.name}
          </Title>
          <Paragraph className="!text-white/80 !text-sm !mb-0">
            {test.tagline}
          </Paragraph>
        </div>
      </div>

      <div className="p-6 bg-white/70 backdrop-blur-lg">
        <div className="flex items-center gap-2 mb-3">
          <ClockCircleOutlined className="text-gray-400" />
          <Text className="text-sm text-gray-500">
            {test.questions?.length || 0} câu hỏi • ~
            {Math.ceil((test.questions?.length || 0) * 0.5)} phút
          </Text>
        </div>

        <Button
          type={active ? "primary" : "default"}
          shape="round"
          block
          size="large"
          icon={active ? <CheckCircleOutlined /> : <PlayCircleOutlined />}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(test);
          }}
          className={`h-11 font-semibold transition-all duration-300 ${
            active
              ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-none"
              : "hover:bg-gradient-to-r hover:from-indigo-100 hover:to-purple-100"
          }`}
        >
          {active ? "Đang chọn" : "Bắt đầu test"}
        </Button>
      </div>
    </div>
  </Card>
);

// =============================================
//         MAIN COMPONENT
// =============================================
export default function TakeTestPage() {
  // *** THAY ĐỔI: Lấy thêm currentUser và setPendingTestResult ***
  const { currentUser, submitAssessment, setPendingTestResult } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedId, setSelectedId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const questionSectionRef = useRef(null);

  const scrollToQuestions = () => {
    questionSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const selectTest = (test) => {
    setSelectedId(test.id);
    setAnswers(buildInitialAnswers(test.questions));
    setError("");
    requestAnimationFrame(scrollToQuestions);
  };

  // Load preset test (nếu có)
  useEffect(() => {
    if (location.state?.preset) {
      const match = assessmentCatalog.find(
        (t) => t.id === location.state.preset
      );
      if (match) selectTest(match);
    }
  }, [location.state]);

  const selectedTest = useMemo(
    () => assessmentCatalog.find((t) => t.id === selectedId) || null,
    [selectedId]
  );

  const progress = useMemo(() => {
    if (!selectedTest) return 0;
    const filled = Object.values(answers).filter(Boolean).length;
    return Math.round((filled / selectedTest.questions.length) * 100);
  }, [answers, selectedTest]);

  // *** THAY ĐỔI: Cập nhật logic handleSubmit ***
  const handleSubmit = () => {
    if (!selectedTest) {
      setError("Vui lòng chọn một bài test trước khi gửi kết quả.");
      return;
    }
    const incomplete = selectedTest.questions.some((q) => !answers[q.id]);
    if (incomplete) {
      setError("Bạn cần chọn đáp án cho tất cả câu hỏi.");
      return;
    }

    // Lấy kết quả
    const outcome = selectedTest.evaluate(answers);
    const payload = {
      ...outcome,
      testType: selectedTest.id,
      testLabel: selectedTest.name,
    };

    if (currentUser) {
      // --- LUỒNG ĐÃ ĐĂNG NHẬP ---
      const res = submitAssessment(payload, currentUser.id); // Gửi với ID
      if (!res?.ok) {
        setError(res?.message || "Không thể lưu kết quả lúc này.");
        return;
      }
      navigate("/test-result", { state: { highlight: true } });
    
    } else {
      // --- LUỒNG KHÁCH (GUEST) ---
      setPendingTestResult(payload); // Lưu kết quả vào state tạm thời
      // Chuyển đến trang auth, truyền state để AuthPage biết
      navigate("/auth", { state: { fromTest: true } });
    }
  };

  const handleShuffle = () => selectTest(getRandomAssessment());

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12 px-5 md:px-12 space-y-12 relative overflow-hidden">
      {/* Nền sáng động */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(147,197,253,0.3),transparent_70%)]" />

      {/* Header */}
      <div className="text-center mb-10 relative">
        <Title level={1} className="!text-4xl !font-extrabold !text-gray-900 !mb-3">
          ✨ Chọn bài test phù hợp với bạn
        </Title>
        <Paragraph className="!text-lg !text-gray-600 max-w-2xl mx-auto">
          Bắt đầu hành trình khám phá bản thân — hoàn toàn miễn phí!
        </Paragraph>
      </div>

      {/* Grid danh sách test */}
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4 relative z-10">
        {assessmentCatalog.map((test) => (
          <TestCard
            key={test.id}
            test={test}
            active={selectedId === test.id}
            onSelect={selectTest}
          />
        ))}
      </div>

      {/* Thông tin test đã chọn */}
      <div ref={questionSectionRef} className="relative z-10">
        {selectedTest ? (
          <Card className="shadow-2xl border-0 rounded-2xl bg-white/80 backdrop-blur-lg p-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6">
              <div>
                <Space size="middle" className="mb-3">
                  <RocketOutlined className="text-blue-500 text-2xl" />
                  <Tag color="green" className="rounded-full px-3 py-1">
                    Miễn phí
                  </Tag>
                  <Tag color="blue" className="rounded-full px-3 py-1">
                    {selectedTest.shortLabel}
                  </Tag>
                </Space>
                <Title level={2} className="!text-3xl !font-bold !text-gray-900">
                  {selectedTest.name}
                </Title>
                <Paragraph className="!text-gray-600">
                  {selectedTest.description}
                </Paragraph>
              </div>

              <div className="flex flex-col items-center gap-3">
                <Progress
                  type="circle"
                  percent={progress}
                  size={100}
                  strokeColor={{
                    "0%": "#6366F1",
                    "100%": "#8B5CF6",
                  }}
                  format={() => `${progress}%`}
                />
                <Text className="text-gray-500 text-sm">
                  {Object.values(answers).filter(Boolean).length} /{" "}
                  {selectedTest.questions.length} câu
                </Text>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-md py-20 text-center">
            <PlayCircleOutlined className="text-6xl text-indigo-400 mb-5 animate-bounce" />
            <Title level={3} className="!text-2xl !font-semibold !text-gray-800">
              Chưa chọn bài test
            </Title>
            <Paragraph className="!text-gray-600 max-w-md mx-auto">
              Hãy chọn một bài test ở trên để bắt đầu nhé 💫
            </Paragraph>
          </Card>
        )}
      </div>

      {/* Danh sách câu hỏi */}
      {selectedTest && (
        <div className="space-y-8 relative z-10">
          <div className="text-center">
            <Title level={3} className="!text-2xl !font-bold !text-gray-800">
              🧩 Câu hỏi trắc nghiệm
            </Title>
            <Paragraph className="!text-gray-600">
              Trả lời chân thật để có kết quả chính xác nhất
            </Paragraph>
          </div>

          {selectedTest.questions.map((q, idx) => (
            <Card
              key={q.id}
              className="border-0 shadow-lg hover:shadow-xl rounded-xl bg-white/70 backdrop-blur-lg transition-all duration-300"
              bodyStyle={{ padding: "2rem" }}
            >
              <div className="flex justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center">
                    {idx + 1}
                  </div>
                  <Title
                    level={4}
                    className="!text-lg !font-semibold !mb-0 text-gray-800"
                  >
                    Câu {idx + 1}
                  </Title>
                </div>
                <Tag
                  color={answers[q.id] ? "green" : "default"}
                  className="rounded-full px-3 py-1"
                >
                  {answers[q.id] ? "Đã chọn" : "Chưa chọn"}
                </Tag>
              </div>

              <Paragraph className="!text-gray-800 !text-base mb-5">
                {q.prompt}
              </Paragraph>

              <Radio.Group
                onChange={(e) => {
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                  setError("");
                }}
                value={answers[q.id]}
                className="w-full"
              >
                <Space direction="vertical" size="middle" className="w-full">
                  {q.options.map((opt, i) => {
                    const selected = answers[q.id] === opt.value;
                    return (
                      <Radio.Button
                        key={opt.value}
                        value={opt.value}
                        className={`w-full h-14 text-left border-2 transition-all duration-300 rounded-lg ${
                          selected
                            ? "border-indigo-500 bg-indigo-50"
                            : "border-gray-200 hover:border-indigo-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-8 w-8 flex items-center justify-center rounded-full font-bold ${
                              selected
                                ? "bg-indigo-500 text-white"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {String.fromCharCode(65 + i)}
                          </div>
                          <span className="text-base">{opt.label}</span>
                        </div>
                      </Radio.Button>
                    );
                  })}
                </Space>
              </Radio.Group>
            </Card>
          ))}
        </div>
      )}

      {/* Hiển thị lỗi */}
      {error && (
        <Card className="bg-red-50 border-red-100 shadow-inner text-center py-4">
          <Text className="text-red-600 font-medium flex items-center justify-center gap-2">
            ⚠️ {error}
          </Text>
        </Card>
      )}

      {/* Nút hành động */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
        <Button
          size="large"
          shape="round"
          icon={<ReloadOutlined />}
          onClick={handleShuffle}
          className="h-12 px-8 bg-white hover:bg-indigo-50 border-gray-200 text-gray-700"
        >
          Đổi bộ câu hỏi
        </Button>
        <Button
          type="primary"
          size="large"
          shape="round"
          icon={<ArrowRightOutlined />}
          onClick={handleSubmit}
          // *** THAY ĐỔI: Chỉ disable khi chưa chọn test ***
          // Nút gửi sẽ luôn hoạt động (cho cả khách và user) miễn là đã chọn test
          disabled={!selectedTest}
          className="h-12 px-10 font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 border-none hover:opacity-90"
        >
          Gửi kết quả
        </Button>
      </div>
    </div>
  );
}

/* 🌈 Thêm vào global.css (hoặc index.css)
@keyframes shine {
  0% { transform: translateX(-100%) }
  100% { transform: translateX(100%) }
}
*/