import React, { useState, useMemo, useEffect } from "react";
import {
  Card,
  Button,
  Modal,
  Input,
  List,
  Typography,
  Space,
  Divider,
  Popconfirm,
  message,
  Tag,
  Progress,
  Avatar,
  Row,
  Col,
  Carousel,
  Empty,
  Badge,
  Switch,
  Result,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  StarFilled,
  BulbOutlined,
  ForkOutlined,
  MoonFilled,
  SunFilled,
  RocketOutlined,
  BuildOutlined, // <<< THÊM: Icon cho hướng dẫn
  UnorderedListOutlined, // <<< THÊM: Icon cho hướng dẫn
} from "@ant-design/icons";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext.jsx"; // <<< Đã import
import { useNavigate } from "react-router-dom";

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

// (Toàn bộ hàm, hook, và data mẫu (idFactory, useLocalStorage, SAMPLE_TEMPLATES) giữ nguyên... )
// ... (Phần code này dài và không thay đổi, tôi sẽ rút gọn ở đây để tập trung vào cải tiến) ...
const idFactory = (prefix) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });
  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.log(error);
    }
  };
  return [storedValue, setValue];
}
const SAMPLE_TEMPLATES = [
  {
    id: "tpl-ielts",
    title: "IELTS 7.5 (6 tháng)",
    description: "Lộ trình tập trung Writing & Speaking, có review hàng tuần.",
    stages: [
      { title: "Nền tảng", tasks: ["500 từ vựng", "Ngữ pháp cơ bản"] },
      { title: "Luyện đề", tasks: ["Full test hàng tuần", "Phân tích lỗi"] },
    ],
  },
  {
    id: "tpl-jlpt",
    title: "JLPT N3 (4 tháng)",
    description: "Tăng ngữ pháp, Kanji, nghe, bài tập thực chiến.",
    stages: [
      { title: "Từ vựng & Kanji", tasks: ["300 Kanji cơ bản"] },
      { title: "Nghe & Đọc", tasks: ["30 bài nghe / tuần"] },
    ],
  },
  {
    id: "tpl-frontend",
    title: "Lập trình Frontend (3 tháng)",
    description: "React cơ bản → dự án mini → portfolio.",
    stages: [
      { title: "React cơ bản", tasks: ["useState, useEffect"] },
      { title: "Dự án mini", tasks: ["Todo App", "Portfolio cá nhân"] },
    ],
  },
];


// 🎨 <<< THÊM MỚI: Component Hướng dẫn Onboarding trực quan >>>
// Component này sẽ lấp đầy không gian trống bên dưới
const StudioOnboardingGuide = () => {
  const steps = [
    {
      level: 1,
      title: "Tạo Lộ trình mới",
      description: "Bấm nút 'Tạo Lộ trình' ở trên. Đặt một tiêu đề (VD: 'Chinh phục A', 'Học React') và mô tả mục tiêu của bạn.",
      icon: <PlusOutlined />,
      color: "blue",
    },
    {
      level: 2,
      title: "Thêm các Giai đoạn (Stages)",
      description: "Mở lộ trình vừa tạo. Bắt đầu thêm các giai đoạn lớn. Ví dụ: 'Nền tảng', 'Luyện tập', 'Dự án thực tế'.",
      icon: <BuildOutlined />,
      color: "purple",
    },
    {
      level: 3,
      title: "Thêm Nhiệm vụ (Tasks)",
      description: "Trong mỗi giai đoạn, thêm các nhiệm vụ nhỏ bạn cần hoàn thành. Giờ thì bắt đầu 'lên cấp' thôi!",
      icon: <CheckCircleOutlined />,
      color: "green",
    },
  ];

  return (
    <motion.div 
      className="mt-12"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <Title level={4} className="text-center mb-8 dark:text-white">
        Cách "Studio Lộ trình" hoạt động
      </Title>
      <div className="relative max-w-3xl mx-auto">
        {/* Đường kẻ dọc */}
        <div className="absolute left-6 top-4 bottom-4 w-1.5 bg-gray-200 dark:bg-gray-700 rounded-full" />
        
        {steps.map((step) => (
          <div key={step.level} className="relative mb-12 pl-20">
            {/* Icon mốc */}
            <div 
              className={`absolute left-0 top-1 w-12 h-12 flex items-center justify-center rounded-full border-4 z-10
                bg-${step.color}-500 border-${step.color}-600 text-white shadow-lg`}
            >
              {step.icon}
            </div>
            
            {/* Card nội dung */}
            <Card className="rounded-xl shadow-lg dark:bg-gray-800 dark:border-gray-700">
              <Title level={5} className="!mt-0 dark:text-white">{step.title}</Title>
              <Paragraph className="dark:text-gray-300">{step.description}</Paragraph>
            </Card>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
// <<< KẾT THÚC COMPONENT MỚI >>>


export default function CustomRoadmapPage() {
  // --- 1. STATE QUẢN LÝ ---
  const { currentUser } = useApp(); // 🌟 SỬA: Lấy currentUser từ context
  const [customRoadmaps, setCustomRoadmaps] = useLocalStorage(
    "edu_customRoadmaps",
    []
  );
  const [xp, setXp] = useLocalStorage("edu_userXP", 150);
  const [badges, setBadges] = useLocalStorage("edu_userBadges", ["Tân binh"]);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newRoadmapTitle, setNewRoadmapTitle] = useState("");
  const [newRoadmapDesc, setNewRoadmapDesc] = useState("");
  const [newStageTitle, setNewStageTitle] = useState("");
  const [newTaskTitles, setNewTaskTitles] = useState({});
  const [activities, setActivities] = useState([
    { id: 1, text: "🎯 Chào mừng đến Studio Lộ trình!", time: "bây giờ" },
  ]);
  const [theme, setTheme] = useLocalStorage("edu_theme", "light");
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [isTemplateModalVisible, setIsTemplateModalVisible] = useState(false); // <<< SỬA: Đã thêm

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // --- (Tính toán state game) ---
  // 🌟 SỬA: Dùng currentUser động
  const username = currentUser?.fullName || "Học sinh";
  const avatarUrl = currentUser?.avatar || "https://api.dicebear.com/9.x/bottts/svg?seed=EduHero";
  const calculateLevel = (xp) => Math.floor(xp / 500) + 1;
  const level = calculateLevel(xp);
  const nextLevelXP = level * 500;
  const progressXP = Math.min((xp / nextLevelXP) * 100, 100);

  // --- 2. CÁC HÀM XỬ LÝ (HANDLERS) ---
  // (Toàn bộ các hàm logic handle... giữ nguyên, không cần sửa)
  const handleCreateRoadmap = () => {
    if (!newRoadmapTitle) return message.error("Nhập tiêu đề lộ trình!");
    const newRoadmap = {
      id: idFactory("roadmap"),
      title: newRoadmapTitle,
      description: newRoadmapDesc,
      stages: [],
    };
    setCustomRoadmaps((prev) => [newRoadmap, ...prev]);
    setIsModalVisible(false);
    setNewRoadmapTitle("");
    setNewRoadmapDesc("");
    message.success("🎉 Đã tạo lộ trình mới!");
    setActivities((a) => [
      { id: Date.now(), text: `Tạo lộ trình "${newRoadmap.title}"`, time: "vừa xong" },
      ...a,
    ]);
  };
  const handleDeleteRoadmap = (id) => {
    const r = customRoadmaps.find((x) => x.id === id);
    setCustomRoadmaps((prev) => prev.filter((r) => r.id !== id));
    setActivities((a) => [
      { id: Date.now(), text: `🗑️ Xóa lộ trình "${r?.title}"`, time: "vừa xong" },
      ...a,
    ]);
  };
  const handleAddStage = () => {
    if (!newStageTitle || !selectedRoadmapId) return;
    const newStage = { id: idFactory("stage"), title: newStageTitle, tasks: [] };
    setCustomRoadmaps((prev) =>
      prev.map((r) =>
        r.id === selectedRoadmapId ? { ...r, stages: [...r.stages, newStage] } : r
      )
    );
    message.success("➕ Đã thêm giai đoạn!");
    setNewStageTitle("");
  };
  const handleAddTaskToStage = (stageId) => {
    const taskTitle = newTaskTitles[stageId];
    if (!taskTitle || !selectedRoadmapId) return;
    const newTask = { id: idFactory("task"), title: taskTitle, status: "todo" };
    setCustomRoadmaps((prev) =>
      prev.map((r) => {
        if (r.id === selectedRoadmapId) {
          const stages = r.stages.map((s) =>
            s.id === stageId ? { ...s, tasks: [...s.tasks, newTask] } : s
          );
          return { ...r, stages };
        }
        return r;
      })
    );
    message.success("📝 Đã thêm nhiệm vụ!");
    setNewTaskTitles({ ...newTaskTitles, [stageId]: "" });
  };
  const handleToggleTaskStatus = (stageId, taskId) => {
    let gainedXP = 0;
    let taskTitle = "";
    setCustomRoadmaps((prev) =>
      prev.map((r) => {
        if (r.id === selectedRoadmapId) {
          const stages = r.stages.map((s) => {
            if (s.id === stageId) {
              const tasks = s.tasks.map((t) => {
                if (t.id === taskId) {
                  taskTitle = t.title;
                  const newStatus = t.status === "todo" ? "done" : "todo";
                  if (newStatus === "done") gainedXP += 50;
                  else gainedXP -= 50;
                  return { ...t, status: newStatus };
                }
                return t;
              });
              return { ...s, tasks };
            }
            return s;
          });
          return { ...r, stages };
        }
        return r;
      })
    );
    if (gainedXP > 0) {
      const oldLevel = calculateLevel(xp);
      const newXP = xp + gainedXP;
      const newLevel = calculateLevel(newXP);
      if (newLevel > oldLevel) {
        message.success(`🎉 LÊN CẤP! Bạn đã đạt Level ${newLevel}!`);
        setShowLevelUp(true);
        setBadges((b) => [...b, `Level ${newLevel}`]);
      } else {
        message.success(`🎉 Hoàn thành! +${gainedXP} XP`);
      }
      setXp(newXP);
      setActivities((a) => [
        { id: Date.now(), text: `+${gainedXP} XP (task: ${taskTitle})`, time: "vừa xong" },
        ...a,
      ]);
    }
  };
  const adoptTemplate = (tpl) => {
    const newRoadmap = {
      id: idFactory("roadmap"),
      title: tpl.title,
      description: tpl.description,
      stages: tpl.stages.map((s) => ({
        id: idFactory("stage"),
        title: s.title,
        tasks: (s.tasks || []).map((t) => ({
          id: idFactory("task"),
          title: t,
          status: "todo",
        })),
      })),
    };
    setCustomRoadmaps((p) => [newRoadmap, ...p]);
    message.success(`Đã thêm mẫu "${tpl.title}"`);
    setIsTemplateModalVisible(false); // Đóng modal
  };
  // ... (Kết thúc các hàm logic) ...

  const current = customRoadmaps.find((r) => r.id === selectedRoadmapId);

  // --- 3. GIAO DIỆN (RENDER) ---
  
  // 🎨 <<< GIAO DIỆN 1: TRANG SỬA (EDITOR VIEW) >>>
  if (current) {
    // (Phần này giữ nguyên, không cần sửa)
    const total = current.stages.reduce((a, s) => a + s.tasks.length, 0);
    const done = current.stages.reduce((a, s) => a + s.tasks.filter((t) => t.status === "done").length, 0);
    const progress = total ? Math.round((done / total) * 100) : 0;
    return (
      <div className="p-4 md:p-8 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-indigo-900 min-h-screen">
        <Row gutter={[24, 24]}>
          <Col xs={24} md={6}>
            <Card className="sticky top-8 rounded-xl shadow-lg dark:bg-gray-800 dark:border-gray-700">
              <Space direction="vertical" className="w-full">
                <Space align="center" className="w-full justify-between">
                  <Space align="center">
                    <Avatar src={avatarUrl} size={64} />
                    <div>
                      <Title level={4} className="!mb-0 dark:text-white">{username}</Title>
                      <Text type="secondary" className="dark:text-gray-400">Level {level}</Text>
                    </div>
                  </Space>
                  <Switch
                    checked={theme === "dark"}
                    onChange={() => setTheme(theme === "light" ? "dark" : "light")}
                    checkedChildren={<MoonFilled />}
                    unCheckedChildren={<SunFilled />}
                  />
                </Space>
                <Progress percent={progressXP} showInfo={false} />
                <Text className="dark:text-gray-300">{xp} XP</Text>
                <Divider className="dark:border-gray-700" />
                <div>
                  {badges.map((b) => (
                    <Tag key={b} color="gold" className="!text-yellow-800"><StarFilled /> {b}</Tag>
                  ))}
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => setSelectedRoadmapId(null)} className="mb-4 dark:bg-gray-700 dark:text-white dark:border-gray-600">
              Quay lại Studio
            </Button>
            <Card
              title={<Title level={3} className="dark:text-white">{current.title}</Title>}
              extra={<Tag color="blue" className="text-base px-3 py-1">{progress}%</Tag>}
              className="mb-4 rounded-xl shadow-lg dark:bg-gray-800 dark:border-gray-700"
            >
              <Paragraph className="dark:text-gray-300">{current.description}</Paragraph>
              <Progress percent={progress} status="active" />
              {current.stages.map((stage) => (
                <Card
                  key={stage.id}
                  title={<Title level={5} className="dark:text-white">{stage.title}</Title>}
                  extra={<Tag color="purple">{stage.tasks.length} nhiệm vụ</Tag>}
                  className="mt-4 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                >
                  {stage.tasks.map((task) => (
                    <List.Item
                      key={task.id}
                      className="dark:border-b-gray-600"
                      actions={[
                        <Button
                          type="text"
                          className="dark:text-gray-400 dark:hover:!bg-gray-600"
                          icon={
                            task.status === "done" ? (
                              <CheckCircleOutlined className="text-green-500" />
                            ) : (
                              <ClockCircleOutlined />
                            )
                          }
                          onClick={() => handleToggleTaskStatus(stage.id, task.id)}
                        />,
                      ]}
                    >
                      <Text className={task.status === "done" ? "line-through text-gray-400" : "dark:text-gray-200"}>
                        {task.title}
                      </Text>
                    </List.Item>
                  ))}
                  <Space.Compact className="mt-2 w-full">
                    <Input
                      placeholder="Thêm nhiệm vụ..."
                      value={newTaskTitles[stage.id] || ""}
                      onChange={(e) =>
                        setNewTaskTitles({ ...newTaskTitles, [stage.id]: e.target.value })
                      }
                      className="dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                    />
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAddTaskToStage(stage.id)} />
                  </Space.Compact>
                </Card>
              ))}
              <Card className="mt-6 rounded-lg dark:bg-gray-700 dark:border-gray-600">
                <Title level={5} className="dark:text-white">➕ Thêm Giai đoạn</Title>
                <Space.Compact className="w-full">
                  <Input
                    placeholder="VD: Giai đoạn 2 - Luyện kỹ năng"
                    value={newStageTitle}
                    onChange={(e) => setNewStageTitle(e.target.value)}
                    className="dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                  />
                  <Button type="primary" onClick={handleAddStage}>Thêm</Button>
                </Space.Compact>
              </Card>
            </Card>
          </Col>
          <Col xs={24} md={6}>
             <Card title="🚀 Mẫu nổi bật" className="mb-4 rounded-xl dark:bg-gray-800 dark:border-gray-700 dark:text-white">
               <Carousel autoplay dots={false}>
                 {SAMPLE_TEMPLATES.map((tpl) => (
                   <Card key={tpl.id} size="small" className="rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                     <Title level={5} className="dark:text-white">{tpl.title}</Title>
                     <Paragraph ellipsis={{ rows: 2 }} className="dark:text-gray-300">{tpl.description}</Paragraph>
                     <Button type="primary" size="small" onClick={() => adoptTemplate(tpl)}>Sử dụng</Button>
                   </Card>
                 ))}
               </Carousel>
             </Card>
            <Card title="💡 Mẹo nhanh" className="mt-4 rounded-xl dark:bg-gray-800 dark:border-gray-700 dark:text-white">
              <List
                size="small"
                dataSource={[
                  "Chia nhỏ mục tiêu (6-8 nhiệm vụ / giai đoạn)",
                  "Luôn ghi thời hạn ngắn để giữ động lực",
                  "Kết hợp hoạt động thực tế để có hồ sơ đẹp",
                ]}
                renderItem={(item) => <List.Item className="!border-none !p-1 dark:text-gray-300"><BulbOutlined className="text-yellow-500 mr-2" />{item}</List.Item>}
              />
            </Card>
          </Col>
        </Row>
      </div>
    );
  }

  // --------------------------
  // === GIAO DIỆN 2: TRANG CHÍNH (STUDIO VIEW) ===
  // --------------------------
  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-sky-50 to-purple-50 dark:from-gray-900 dark:to-indigo-900 min-h-screen">
      <Row gutter={[24, 24]}>
        {/* Cột Trái: Profile (Giữ nguyên) */}
        <Col xs={24} md={6}>
          <Card className="sticky top-8 rounded-xl shadow-lg dark:bg-gray-800 dark:border-gray-700">
            <Space direction="vertical" size="small" className="w-full">
              <Space align="center" className="w-full justify-between">
                <Space align="center">
                  <Avatar src={avatarUrl} size={64} />
                  <div>
                    <Title level={4} className="!mb-0 dark:text-white">{username}</Title>
                    <Text type="secondary" className="dark:text-gray-400">Level {level}</Text>
                  </div>
                </Space>
                <Switch
                  checked={theme === "dark"}
                  onChange={() => setTheme(theme === "light" ? "dark" : "light")}
                  checkedChildren={<MoonFilled />}
                  unCheckedChildren={<SunFilled />}
                />
              </Space>
              <Progress percent={progressXP} showInfo={false} />
              <Text className="dark:text-gray-300">{xp} XP</Text>
              <Divider className="dark:border-gray-700" />
              <Button block type="primary" size="large" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
                Tạo Lộ trình mới
              </Button>
              <Divider className="dark:border-gray-700" />
              <div>
                <Text strong className="dark:text-white">Huy hiệu</Text>
                <div className="mt-2">
                  {badges.map((b) => (<Tag key={b} color="gold" className="!text-yellow-800"><StarFilled /> {b}</Tag>))}
                </div>
              </div>
            </Space>
          </Card>
        </Col>

        {/* Cột Giữa: Danh sách Lộ trình */}
        <Col xs={24} md={12}>
          <Title level={2} className="dark:text-white">Studio Lộ trình</Title>
          <Paragraph className="dark:text-gray-300">
            Quản lý hành trình học tập — tạo, chỉnh sửa và theo dõi tiến độ.
          </Paragraph>

          {/* 🎨 <<< CẢI TIẾN UX/UI: THAY THẾ EMPTY STATE >>> */}
          <AnimatePresence>
            {customRoadmaps.length === 0 ? (
              <motion.div
                key="welcome-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                {/* 1. Dùng Result thay cho Empty */}
                <Result
                  className="rounded-xl shadow-lg dark:bg-gray-800 dark:border-gray-700"
                  icon={<RocketOutlined style={{ color: "#1677ff" }} />}
                  title={<Title level={3} className="dark:text-white">Bắt đầu hành trình của bạn</Title>}
                  subTitle={<Paragraph className="text-base dark:text-gray-400">Bạn chưa có lộ trình nào. Hãy tạo mới hoặc bắt đầu nhanh với một lộ trình mẫu.</Paragraph>}
                  extra={
                    <Space size="middle">
                      <Button 
                        type="primary" 
                        size="large" 
                        icon={<PlusOutlined />} 
                        onClick={() => setIsModalVisible(true)}
                      >
                        Tạo Lộ trình
                      </Button>
                      <Button 
                        size="large" 
                        icon={<BulbOutlined />} 
                        onClick={() => setIsTemplateModalVisible(true)} // <<< SỬA: Mở Modal Mẫu
                      >
                        Xem Lộ trình mẫu
                      </Button>
                    </Space>
                  }
                />
                
                {/* 2. Thêm Hướng dẫn trực quan bên dưới */}
                <StudioOnboardingGuide />

              </motion.div>
            ) : (
              // 3. Hiển thị danh sách nếu không rỗng
              <List
                grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2 }}
                dataSource={customRoadmaps}
                renderItem={(item) => (
                  <List.Item key={item.id} className="!border-none">
                    <motion.div 
                      whileHover={{ y: -6 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      layout
                    >
                      <Card
                        title={<b className="text-blue-600 dark:text-blue-400">{item.title}</b>}
                        actions={[
                          <Button type="text" className="dark:text-gray-300" icon={<EditOutlined />} onClick={() => setSelectedRoadmapId(item.id)}>Mở</Button>,
                          <Popconfirm title="Xóa lộ trình này?" onConfirm={() => handleDeleteRoadmap(item.id)} okText="Xóa" cancelText="Hủy">
                            <Button type="text" danger icon={<DeleteOutlined />}>Xóa</Button>
                          </Popconfirm>,
                        ]}
                        className="rounded-xl shadow-lg dark:bg-gray-800 dark:border-gray-700"
                      >
                        <Paragraph ellipsis={{ rows: 2 }} className="dark:text-gray-300">{item.description || "Chưa có mô tả"}</Paragraph>
                        <Space>
                          <Tag color="purple">{item.stages.length} Giai đoạn</Tag>
                          <Tag color="blue">{item.stages.reduce((a, s) => a + s.tasks.length, 0)} Nhiệm vụ</Tag>
                        </Space>
                      </Card>
                    </motion.div>
                  </List.Item>
                )}
              />
            )}
          </AnimatePresence>
          {/* <<< KẾT THÚC CẢI TIẾN >>> */}
        </Col>

        {/* Cột Phải: Mẫu & Hoạt động (Giữ nguyên) */}
        <Col xs={24} md={6}>
          <Card title="🚀 Mẫu đề xuất" className="rounded-xl dark:bg-gray-800 dark:border-gray-700 dark:text-white">
            <Carousel autoplay dots={false}>
              {SAMPLE_TEMPLATES.map((tpl) => (
                <div key={tpl.id}>
                  <Card size="small" className="rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                    <Title level={5} className="dark:text-white">{tpl.title}</Title>
                    <Paragraph ellipsis={{ rows: 2 }} className="dark:text-gray-300">{tpl.description}</Paragraph>
                    <Button type="primary" size="small" onClick={() => adoptTemplate(tpl)}>Sử dụng</Button>
                  </Card>
                </div>
              ))}
            </Carousel>
          </Card>
          <Card title="Hoạt động gần đây" className="mt-4 rounded-xl dark:bg-gray-800 dark:border-gray-700 dark:text-white">
            <List
              size="small"
              dataSource={activities.slice(0, 8)}
              renderItem={(act) => (
                <List.Item className="!border-none !p-1">
                  <Space className="w-full justify-between">
                    <Text className="dark:text-gray-300">{act.text}</Text>
                    <Text type="secondary" className="text-xs dark:text-gray-500">{act.time}</Text>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Modal tạo roadmap (Giữ nguyên) */}
      <Modal
        title="✨ Tạo Lộ trình mới"
        open={isModalVisible}
        onOk={handleCreateRoadmap}
        onCancel={() => setIsModalVisible(false)}
        okText="Tạo"
        cancelText="Hủy"
      >
        <Space direction="vertical" className="w-full">
          <Input placeholder="Tiêu đề lộ trình" value={newRoadmapTitle} onChange={(e) => setNewRoadmapTitle(e.target.value)} />
          <TextArea rows={3} placeholder="Mô tả ngắn (tùy chọn)" value={newRoadmapDesc} onChange={(e) => setNewRoadmapDesc(e.target.value)} />
        </Space>
      </Modal>

      {/* Modal "Level Up!" (Giữ nguyên) */}
      <Modal
        open={showLevelUp}
        onOk={() => setShowLevelUp(false)}
        onCancel={() => setShowLevelUp(false)}
        footer={null}
        centered
      >
        <div className="text-center p-6">
          <motion.div
            initial={{ scale: 0.5, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
          >
            <Title level={1} className="text-yellow-500">🎉 CHÚC MỪNG LÊN CẤP! 🎉</Title>
            <Title level={3} className="!mt-0">Bạn đã đạt Level {level}!</Title>
            <Paragraph className="text-lg">Bạn đã mở khóa huy hiệu "Level {level}". Hãy tiếp tục cố gắng nhé!</Paragraph>
            <Button type="primary" size="large" onClick={() => setShowLevelUp(false)}>
              Tuyệt vời!
            </Button>
          </motion.div>
        </div>
      </Modal>

      {/* <<< SỬA: Modal "Xem Lộ trình mẫu" (Đã được kích hoạt) >>> */}
      <Modal
        title="🚀 Bắt đầu nhanh với Lộ trình mẫu"
        open={isTemplateModalVisible}
        onCancel={() => setIsTemplateModalVisible(false)}
        footer={null}
        width={800}
      >
        <Paragraph>
          Chọn một lộ trình mẫu bên dưới để thêm vào Studio của bạn.
        </Paragraph>
        <List
          grid={{ gutter: 16, xs: 1, sm: 2, md: 3 }}
          dataSource={SAMPLE_TEMPLATES}
          renderItem={(tpl) => (
            <List.Item>
              <Card 
                title={tpl.title} 
                className="h-full flex flex-col"
                bodyStyle={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}
              >
                <Paragraph ellipsis={{ rows: 3 }} style={{ flexGrow: 1 }}>
                  {tpl.description}
                </Paragraph>
                <Button 
                  type="primary" 
                  onClick={() => adoptTemplate(tpl)}
                  className="mt-4" // Thêm margin-top
                >
                  Sử dụng mẫu này
                </Button>
              </Card>
            </List.Item>
          )}
        />
      </Modal>
    </div>
  );
}
