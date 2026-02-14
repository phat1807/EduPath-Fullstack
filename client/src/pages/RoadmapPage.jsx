import React, { useState, useMemo } from "react";
import {
  Card,
  List,
  Tag,
  Typography,
  Progress,
  Button,
  message,
  Result,
  Empty,
  Space,
} from "antd";
import {
  TrophyOutlined,
  LockOutlined,
  CheckCircleOutlined,
  FireOutlined,
  SmileOutlined,
  BookOutlined,
  ExperimentOutlined,
  AuditOutlined,
  SolutionOutlined,
  AimOutlined,
  RocketOutlined,
  StarOutlined,
  EditOutlined,
  RightCircleOutlined,
} from "@ant-design/icons";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { useNavigate } from "react-router-dom";

const { Title, Paragraph, Text } = Typography;

// --- (Các hằng số icon, data mẫu... giữ nguyên) ---
const statusIcon = {
  done: <CheckCircleOutlined className="text-green-500" />,
  doing: <FireOutlined className="text-orange-500" />,
  todo: <SmileOutlined className="text-gray-400" />,
};
const statusLabel = {
  done: "Hoàn thành",
  doing: "Đang làm",
  todo: "Chưa bắt đầu",
};
const statusTone = {
  done: "green",
  doing: "orange",
  todo: "default",
};
const phaseIcons = {
  "Nền tảng": <BookOutlined />,
  "Kỹ năng": <ExperimentOutlined />,
  "Hoạt động": <AimOutlined />,
  "Kiểm tra": <AuditOutlined />,
  "Hồ sơ": <SolutionOutlined />,
  "Ngoại ngữ": <CheckCircleOutlined />,
  "Phỏng vấn": <CheckCircleOutlined />,
  "Lớp 10": <BookOutlined />,
  "Lớp 11": <ExperimentOutlined />,
  "Lớp 12": <RocketOutlined />,
};
const getPhaseIcon = (phaseTitle) => {
  const key = Object.keys(phaseIcons).find((k) =>
    phaseTitle.toLowerCase().includes(k.toLowerCase())
  );
  return phaseIcons[key] || <AimOutlined />;
};
const freeRoadmapData = [
  {
    level: 1,
    title: "Lớp 10: Khám Phá Nền Tảng",
    icon: getPhaseIcon("Lớp 10"),
    progress: 15,
    status: "active",
    tasks: [
      { id: "f1", title: "Làm quen môi trường Cấp 3", status: "done" },
      { id: "f2", title: "Tham gia 1-2 Câu Lạc Bộ", status: "doing" },
      { id: "f3", title: "Xác định các môn học thế mạnh", status: "todo" },
    ],
    result: "Hoàn thành 1/3 tác vụ",
  },
  {
    level: 2,
    title: "Lớp 11: Định Hướng Chuyên Sâu",
    icon: getPhaseIcon("Lớp 11"),
    progress: 0,
    status: "locked",
    tasks: [
      { id: "f4", title: "Làm bài test hướng nghiệp (RIASEC, MBTI)", status: "todo" },
      { id: "f5", title: "Tìm hiểu các khối thi và ngành học", status: "todo" },
      { id: "f6", title: "Bắt đầu học thêm kỹ năng (Ngoại ngữ, Tin học)", status: "todo" },
    ],
    result: "Hoàn thành 0/3 tác vụ",
  },
  {
    level: 3,
    title: "Lớp 12: Tăng Tốc Về Đích",
    icon: getPhaseIcon("Lớp 12"),
    progress: 0,
    status: "locked",
    tasks: [
      { id: "f7", title: "Luyện giải đề thi THPT Quốc Gia", status: "todo" },
      { id: "f8", title: "Chuẩn bị hồ sơ xét tuyển Đại học", status: "todo" },
      { id: "f9", title: "Tham gia các buổi tư vấn tuyển sinh", status: "todo" },
    ],
    result: "Hoàn thành 0/3 tác vụ",
  },
];
// --- (Kết thúc data mẫu) ---


// 🎨 <<< COMPONENT LỘ TRÌNH (UI ĐÃ CẬP NHẬT) >>>
const RoadmapDisplay = ({ data, isInteractive, onToggleTask, ctaSlot }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const currentPhase = data[selectedIndex];

  const totalProgress = useMemo(() => {
    const totalTasks = data.reduce((acc, phase) => acc + phase.tasks.length, 0);
    const doneTasks = data.reduce(
      (acc, phase) =>
        acc + phase.tasks.filter((t) => t.status === "done").length,
      0
    );
    return totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  }, [data]);

  // Họa tiết trang vở
  const NotebookLines = () => (
    <div className="absolute inset-0 z-0 pointer-events-none">
      {Array.from({ length: 25 }).map((_, i) => (
        <div key={i} className="absolute w-full border-b border-gray-200" style={{ top: `${i * 35 + 60}px` }}></div>
      ))}
      <div className="absolute h-full border-l-2 border-red-300" style={{ left: '40px' }}></div>
    </div>
  );

  return (
    <div className="w-full p-4 space-y-10">
      <style>{`
        /* Ẩn thanh cuộn */
        .page-content::-webkit-scrollbar { display: none; }
        .page-content { -ms-overflow-style: none; scrollbar-width: none; }

        .font-patrick-hand {
          font-family: "Patrick Hand", cursive;
        }
        .page-content {
          font-family: "Patrick Hand", cursive;
        }
        .page-content .ant-typography,
        .page-content .ant-list-item-meta-title,
        .page-content .ant-list-item-meta-description,
        .page-content .ant-list-item span,
        .page-content .ant-tag {
          font-family: "Patrick Hand", cursive !important;
          font-size: 1.25rem;
        }
        .page-content .ant-list-item .ant-tag {
           font-size: 1rem;
           padding: 2px 10px;
        }
        .page-content .text-sm {
           font-family: "Inter", sans-serif !important; 
           font-size: 0.8rem;
           font-weight: 500;
           letter-spacing: 0.5px;
           text-transform: uppercase;
           color: #6b7280;
        }
        .page-content .ant-progress-text {
          font-family: "Patrick Hand", cursive !important;
          font-size: 1.1rem;
        }

        .sticky-note {
          background: #fffbe9; 
          border: 1px solid #f9f2c6;
          box-shadow: 2px 2px 5px rgba(0,0,0,0.1);
          transform: rotate(-1.5deg); 
          transition: all 0.2s ease;
          padding: 1rem;
          border-radius: 8px;
        }
        .sticky-note:hover {
          transform: rotate(0deg) scale(1.03);
          box-shadow: 4px 4px 10px rgba(0,0,0,0.15);
          z-index: 10;
        }
        .sticky-note.active {
          transform: rotate(0deg) scale(1.02);
          border: 2px solid #3b82f6; 
          background: #f0f9ff; 
          z-index: 5;
        }
        
        .notebook-lines {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
        }
        .notebook-line {
          position: absolute;
          width: 100%;
          border-bottom: 1px solid #e5e7eb; 
        }
        .notebook-margin {
          position: absolute;
          height: 100%;
          border-left: 2px solid #fca5a5; 
          left: 40px;
        }
      `}</style>

      {/* Header Block */}
      <Card className="rounded-2xl shadow-lg dark:bg-gray-800 dark:border-gray-700 max-w-7xl mx-auto">
        <div className="md:flex justify-between items-center">
          <div>
            <Title level={2} className="dark:text-white font-patrick-hand">
              {isInteractive ? "Hành trình của bạn" : "Lộ trình Hướng nghiệp Mẫu"}
            </Title>
            <Paragraph className="text-lg text-gray-600 dark:text-gray-400 font-patrick-hand">
              {isInteractive
                ? "Theo dõi và hoàn thành các nhiệm vụ AI đề xuất cho bạn."
                : "Đây là lộ trình mẫu. Bạn có thể tự tạo lộ trình riêng hoặc nâng cấp để AI hỗ trợ."}
            </Paragraph>
          </div>
          {/* Nút CTA sẽ hiển thị ở đây */}
          <div className="mt-4 md:mt-0">{ctaSlot}</div>
        </div>

        <hr className="my-6 border-gray-200 dark:border-gray-700" />

        <Space>
          <Progress type="circle" percent={totalProgress} width={80} />
          <div>
            <Title level={3} className="!mb-0 dark:text-white font-patrick-hand">
              Tổng quan tiến độ
            </Title>
            <Text className="dark:text-gray-400 text-base font-patrick-hand">
              Bạn đã hoàn thành {totalProgress}% toàn bộ hành trình. Cố lên!
            </Text>
          </div>
        </Space>
      </Card>

      {/* Book Layout */}
      <div
        className="relative w-full flex items-center justify-center z-10"
        style={{ minHeight: '700px' }}
        onMouseEnter={() => setIsBookOpen(true)}
        onMouseLeave={() => setIsBookOpen(false)}
      >
        {/* === Trang Trái (Các Giai đoạn) === */}
        <div
          className={`absolute w-[50vw] max-w-4xl h-full rounded-2xl shadow-2xl overflow-hidden
                    transition-transform duration-700 ease-in-out
                    ${isBookOpen
              ? 'translate-x-[-50%] z-10'
              : 'translate-x-[2%] rotate-[-3deg] z-20'
            }`}
        >
          <Card
            className="shadow-lg border-0 h-full bg-white relative"
            bodyStyle={{ height: '100%', overflowY: 'auto', padding: '2rem' }}
          >
            <NotebookLines />
            <div className="relative z-10 page-content">
              <Title level={4} className="dark:text-white mb-6">Các Giai đoạn</Title>
              <Space direction="vertical" className="w-full">
                {data.map((phase, index) => {
                  const isActive = index === selectedIndex;
                  const isLocked = !isInteractive && phase.status === "locked";
                  return (
                    <motion.div
                      key={phase.level}
                      animate={{ scale: isActive ? 1.02 : 1 }}
                      className={`w-full sticky-note
                        ${isActive ? "active" : ""}
                        ${isLocked ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
                      `}
                      onClick={() => !isLocked && setSelectedIndex(index)}
                    >
                      <Space>
                        <div className={`text-xl p-3 rounded-full ${isActive ? "bg-blue-100 text-blue-600"
                            : "bg-yellow-100 text-yellow-700"
                          }`}>
                          {isLocked ? <LockOutlined /> : phase.icon}
                        </div>
                        <div>
                          <Text className="text-sm">GIAI ĐOẠN {phase.level}</Text>
                          <Title level={5} className="!mt-0 !mb-1 dark:text-white">{phase.title}</Title>
                        </div>
                      </Space>
                      <Progress percent={phase.progress} className="mt-2" />
                    </motion.div>
                  );
                })}
              </Space>
            </div>
          </Card>
        </div>

        {/* === Trang Phải (Nhiệm vụ) === */}
        <div
          className={`absolute w-[50vw] max-w-4xl h-full rounded-2xl shadow-2xl overflow-hidden
                    transition-transform duration-700 ease-in-out
                    ${isBookOpen
              ? 'translate-x-[50%] z-10'
              : 'translate-x-[-2%] rotate-[3deg] z-10'
            }`}
        >
          <Card
            className="shadow-2xl border-0 h-full bg-white relative"
            bodyStyle={{ height: '100%', overflowY: 'auto', padding: '2rem' }}
          >
            <NotebookLines />
            <div className="relative z-10 page-content">
              <Title level={4} className="dark:text-white mb-6">Nhiệm vụ của Giai đoạn</Title>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPhase.level}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <List
                    dataSource={currentPhase.tasks}
                    renderItem={(task) => (
                      <List.Item
                        onClick={(e) => {
                          if (isInteractive) {
                            e.stopPropagation();
                            onToggleTask(task.id, task.title);
                          }
                        }}
                        className={`rounded-lg mb-2 px-4 py-3 transition-all border-l-4 ${task.status === "done"
                            ? "border-l-green-500"
                            : task.status === "doing"
                              ? "border-l-orange-400"
                              : "border-l-gray-300"
                          } ${isInteractive ? "hover:bg-gray-50/70 cursor-pointer" : "cursor-default"}`}
                      >
                        <div className="flex justify-between w-full">
                          <span
                            className={`font-medium text-gray-700 ${task.status === "done"
                                ? "line-through text-gray-400"
                                : ""
                              }`}
                          >
                            <span className="mr-2">{statusIcon[task.status]}</span>
                            {task.title}
                          </span>
                          <Tag color={statusTone[task.status]}>
                            {statusLabel[task.status]}
                          </Tag>
                        </div>
                      </List.Item>
                    )}
                  />
                  <Paragraph className="text-blue-700 mt-4 font-semibold">
                    🎯 {currentPhase.result}
                  </Paragraph>
                </motion.div>
              </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ==== COMPONENT CHÍNH (XỬ LÝ LOGIC) ====
export default function RoadmapPage() {
  const { currentUser, findProfile, toggleRoadmapStep, unlockRoadmap } = useApp();
  const navigate = useNavigate();
  const profile = currentUser ? findProfile(currentUser.id) : null;
  const [banner, setBanner] = useState(null);

  // --- (Logic tính toán groupedRoadmap giữ nguyên) ---
  const personalizedRoadmap = useMemo(() => {
    if (!profile?.roadmap?.length) return [];
    const map = new Map();
    profile.roadmap.forEach((step) => {
      if (!map.has(step.phase)) map.set(step.phase, []);
      map.get(step.phase).push(step);
    });
    let previousPhaseDone = true;
    return Array.from(map.entries()).map(([phaseTitle, tasks], index) => {
      const doneTasks = tasks.filter((t) => t.status === "done").length;
      const progress = Math.round((doneTasks / tasks.length) * 100);
      const isActive = previousPhaseDone;
      const isLocked = !isActive;
      if (progress < 100) previousPhaseDone = false;
      return {
        level: index + 1,
        title: phaseTitle,
        icon: getPhaseIcon(phaseTitle),
        progress,
        status: isLocked ? "locked" : "active",
        tasks,
        result: `Hoàn thành ${doneTasks}/${tasks.length} tác vụ`,
      };
    });
  }, [profile]);

  // --- (Các hàm xử lý (handler) giữ nguyên) ---
  const handleToggleTask = (taskId, taskTitle) => {
    toggleRoadmapStep(currentUser.id, taskId);
    message.success(`Đã cập nhật: ${taskTitle}`);
  };
  const handleUnlock = () => {
    setBanner(null);
    const res = unlockRoadmap();
    if (!res?.ok) {
      setBanner(res?.message || "Không thể tạo lộ trình.");
      message.error(res?.message || "Không thể tạo lộ trình.");
    }
  };

  // --- (Các trạng thái Result / Empty giữ nguyên) ---
  if (!currentUser || currentUser.role !== "student") {
    return (
      <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
        <Result
          status="403"
          title="Chỉ dành cho Học sinh"
          subTitle="Vui lòng đăng nhập bằng tài khoản học sinh để xem lộ trình."
        />
      </div>
    );
  }

  const isPremium = currentUser?.subscription?.tier === "premium";

  if (isPremium && profile?.roadmapUnlocked) {
    if (personalizedRoadmap.length === 0) {
      return (
        <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
          <Empty
            description={
              <Title level={5}>
                Lộ trình trống. Vui lòng làm “Bài test” và lưu “Trường học” để AI tạo
                lộ trình cho bạn.
              </Title>
            }
          />
        </div>
      );
    }

    // <<< PREMIUM USER VIEW >>>
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-100 via-blue-50 to-white dark:from-indigo-900 dark:via-gray-900 dark:to-gray-900 relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/subtle-prism.png')] bg-repeat opacity-30 mix-blend-overlay"></div>
        <RoadmapDisplay
          data={personalizedRoadmap}
          isInteractive={true}
          onToggleTask={handleToggleTask}
          ctaSlot={
            <Button
              type="default"
              icon={<EditOutlined />}
              onClick={() => navigate("/custom-roadmap")}
              size="large"
              className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
            >
              Tới Studio (Tự tạo)
            </Button>
          }
        />
      </div>
    );
  }

  if (isPremium && !profile?.roadmapUnlocked) {
    return (
      <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
        <Result
          icon={<RocketOutlined style={{ color: "#1890ff" }} />}
          title="Bạn đã sẵn sàng!"
          subTitle="Tài khoản Premium của bạn đã sẵn sàng. Hãy nhấn nút bên dưới để AI tạo Lộ trình cá nhân hóa."
          extra={
            <Button type="primary" size="large" onClick={handleUnlock}>
              Tạo lộ trình ngay
            </Button>
          }
        >
          {banner && <Paragraph className="text-red-500 mt-4">{banner}</Paragraph>}
        </Result>
      </div>
    );
  }

  // <<< FREE USER VIEW (Đã chỉnh sửa) >>>
  if (!isPremium) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-100 via-gray-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-800 relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/subtle-prism.png')] bg-repeat opacity-30 mix-blend-overlay"></div>
        <RoadmapDisplay
          data={freeRoadmapData}
          isInteractive={false}
          ctaSlot={
            // 🌟 ĐÃ SỬA: CHỈ CÒN NÚT TỰ TẠO (XÓA NÚT PREMIUM)
            <motion.div whileHover={{ scale: 1.02 }} className="w-full md:w-auto">
              <Button
                type="default"
                size="large"
                icon={<EditOutlined />}
                onClick={() => navigate("/custom-roadmap")}
                className="w-full dark:bg-gray-700 dark:text-white dark:border-gray-600 shadow-sm"
              >
                Hoặc Tự tạo Lộ trình riêng
              </Button>
            </motion.div>
          }
        />
      </div>
    );
  }

  return null;
}