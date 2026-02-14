import React from "react";
import {
  Avatar,
  Card,
  Col,
  Empty,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
  Button,
  Steps,
  Progress,
} from "antd";
import {
  AimOutlined,
  StarFilled,
  EnvironmentOutlined,
  ShareAltOutlined,
  ReadOutlined,
  BulbOutlined,
  CompassOutlined,
  CheckCircleFilled,
  LoadingOutlined,
  ArrowRightOutlined,
  NotificationOutlined, // 🌟 THÊM MỚI: Icon cho gợi ý
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;

// Component WaveSvg (Giữ nguyên)
const WaveSvg = ({ fillColor }) => (
  <div className="absolute top-0 left-0 w-full h-24" style={{ transform: 'translateY(-100%)', zIndex: 10 }}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full">
      <path
        fill={fillColor}
        fillOpacity="1"
        d="M0,192L48,197.3C96,203,192,213,288,208C384,203,480,181,576,176C672,171,768,181,864,197.3C960,213,1056,235,1152,229.3C1248,224,1344,192,1392,176L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
      ></path>
    </svg>
  </div>
);

// SVG Minh họa cho "Hành trình" (Giữ nguyên)
const RoadmapIllustration = () => (
  <svg width="100%" height="100%" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M38.822 171.668C58.887 171.668 75.822 154.733 75.822 134.668C75.822 114.603 58.887 97.668 38.822 97.668C18.757 97.668 1.82202 114.603 1.82202 134.668C1.82202 154.733 18.757 171.668 38.822 171.668Z" fill="#E0E7FF"/>
    <path d="M149.822 106.668C169.887 106.668 186.822 89.733 186.822 69.668C186.822 49.603 169.887 32.668 149.822 32.668C129.757 32.668 112.822 49.603 112.822 69.668C112.822 89.733 129.757 106.668 149.822 106.668Z" fill="#E0E7FF"/>
    <path d="M260.822 171.668C280.887 171.668 297.822 154.733 297.822 134.668C297.822 114.603 280.887 97.668 260.822 97.668C240.757 97.668 223.822 114.603 223.822 134.668C223.822 154.733 240.757 171.668 260.822 171.668Z" fill="#E0E7FF"/>
    <path d="M72.822 134.668H115.822" stroke="#C7D2FE" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 10"/>
    <path d="M183.822 69.668H226.822" stroke="#C7D2FE" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 10"/>
    <path d="M149.822 105.668L225.822 133.668" stroke="#C7D2FE" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 10"/>
  </svg>
);


// Dữ liệu mẫu cho "Trường đã lưu" (Giữ nguyên)
const MOCK_SAVED_UNIVERSITIES = [
  {
    id: "uni-01",
    name: "ĐH Bách Khoa Hà Nội",
    city: "HN",
    tuitionPerYear: 45,
  },
  {
    id: "uni-02",
    name: "ĐH Kinh Tế Quốc Dân",
    city: "HN",
    tuitionPerYear: 42,
  },
];

// 🌟 THÊM MỚI: Lời chào động (Từ gợi ý của bạn)
const getGreeting = (name) => {
  const hour = new Date().getHours();
  let greeting;
  if (hour < 12) {
    greeting = `Chào buổi sáng, ${name} !`;
  } else if (hour < 18) {
    greeting = `Chào buổi chiều, ${name} 👋`;
  } else {
    greeting = `Chào buổi tối, ${name} 🌙`;
  }
  return greeting;
};


export default function StudentDashboard() {
  const navigate = useNavigate();
  const { currentUser, profile, universities, testResult } = useApp();

  // Logic cho Steps (Giữ nguyên)
  const hasTestResult = !!testResult;
  const hasRoadmap = !!profile?.roadmapUnlocked;

  let currentStep = 0;
  let testStatus = "process";
  let roadmapStatus = "wait";
  let schoolStatus = "wait";

  if (hasTestResult) {
    currentStep = 1;
    testStatus = "finish";
    roadmapStatus = "process";
  }
  if (hasRoadmap) {
    currentStep = 2;
    roadmapStatus = "finish";
    schoolStatus = "process";
  }
  
  // Tính toán % tiến trình (Giữ nguyên)
  const progressPercent = Math.round((currentStep / 3) * 100);

  // Sử dụng dữ liệu mẫu (Giữ nguyên)
  const savedUniversitiesData = MOCK_SAVED_UNIVERSITIES;
  const savedUniversitiesList = MOCK_SAVED_UNIVERSITIES;
  
  /*
  // Dùng code này khi `universities` có dữ liệu
  const savedUniversitiesList = universities.filter((u) => 
    savedUniversitiesData.includes(u.id)
  );
  */

  // 🌟 THÊM MỚI: Logic cho "Gợi ý tiếp theo"
  const getNextStep = () => {
    if (!hasTestResult) {
      return {
        title: "Bắt đầu Khám phá bản thân!",
        description: "Làm bài test hướng nghiệp (RIASEC, MBTI...) là bước đầu tiên để hiểu rõ mình. Chỉ mất khoảng 15 phút!",
        buttonText: "Làm test ngay",
        icon: <CompassOutlined />,
        color: "green", // Màu của Ant Design
        action: () => navigate("/take-test"),
      };
    }
    if (!hasRoadmap) {
      return {
        title: "Xem Lộ trình của bạn!",
        description: "Tuyệt vời! Dựa trên kết quả test, chúng tôi đã tạo một lộ trình gợi ý. Hãy xem ngay.",
        buttonText: "Xem lộ trình",
        icon: <BulbOutlined />,
        color: "indigo",
        action: () => navigate("/roadmap"),
      };
    }
    return {
      title: "Khám phá các trường Đại học",
      description: "Bạn đã có lộ trình. Giờ là lúc tìm hiểu và lưu lại các trường đại học phù hợp với mục tiêu của bạn.",
      buttonText: "Khám phá trường",
      icon: <AimOutlined />,
      color: "blue",
      action: () => navigate("/universities"),
    };
  };
  const nextStep = getNextStep();

  // 🌟 THÊM MỚI: Lớp màu động cho "Gợi ý"
  // Tailwind cần tên class đầy đủ, nó không thể tạo class từ biến
  // Chúng ta sẽ dùng style inline cho Card, hoặc dùng một object map
  const nextStepColors = {
    green: {
      border: 'border-green-500',
      bg: 'bg-gradient-to-r from-green-50 to-green-100',
      iconText: 'text-green-500',
      button: 'bg-green-600 hover:!bg-green-700',
      title: '!text-green-700'
    },
    indigo: {
      border: 'border-indigo-500',
      bg: 'bg-gradient-to-r from-indigo-50 to-indigo-100',
      iconText: 'text-indigo-500',
      button: 'bg-indigo-600 hover:!bg-indigo-700',
      title: '!text-indigo-700'
    },
    blue: {
      border: 'border-blue-500',
      bg: 'bg-gradient-to-r from-blue-50 to-blue-100',
      iconText: 'text-blue-500',
      button: 'bg-blue-600 hover:!bg-blue-700',
      title: '!text-blue-700'
    }
  };
  const colors = nextStepColors[nextStep.color];


  return (
    <div className="bg-gray-100 min-h-screen w-full overflow-x-hidden">
      
      {/* 🌟 SỬA: Hero Banner (Dùng lời chào động) */}
      <section className="relative py-20 px-4 md:px-12 lg:px-24 bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
        <Row align="middle" gutter={[48, 48]}>
          <Col xs={24} lg={16}>
            <Space align="center" size="large">
              <Avatar
                size={100}
                src={
                  currentUser?.avatar ||
                  "https://api.dicebear.com/7.x/thumbs/svg?seed=Student"
                }
                className="ring-4 ring-white/30 shadow-xl" 
              />
              <div>
                <Title
                  level={2}
                  className="!text-4xl !font-extrabold !text-white"
                >
                  {/* 🌟 SỬA: Lời chào động */}
                  {getGreeting(currentUser?.fullName || "Học Sinh")}
                </Title>
                <Text className="text-white/80 text-lg mt-1 block">
                  {/* 🌟 SỬA: Lời chào động viên */}
                  {currentStep === 0
                    ? "Hãy bắt đầu bước đầu tiên trong hành trình của bạn!"
                    : `Bạn đã hoàn thành ${currentStep}/3 bước. Cố lên nhé!`}
                </Text>
              </div>
            </Space>
          </Col>
          
          <Col xs={24} lg={8}>
            <Space size="large" className="w-full justify-around">
              <Statistic
                title={<span className="text-white/80 text-base">Bài test</span>} 
                value={hasTestResult ? 1 : 0}
                suffix="đã làm"
                valueStyle={{ color: "#fff", fontWeight: "bold", fontSize: '2rem' }} 
              />
              <Statistic
                title={<span className="text-white/80 text-base">Trường lưu</span>} 
                value={savedUniversitiesList.length || 0}
                suffix="trường"
                valueStyle={{ color: "#fff", fontWeight: "bold", fontSize: '2rem' }} 
              />
            </Space>
          </Col>
        </Row>
      </section>

      {/* Khu vực Hành trình */}
      <section id="hanh-trinh" className="py-20 bg-gray-100 relative">
        <WaveSvg fillColor="#f3f4f6" /> {/* Màu của gray-100 */}
        <div className="mx-auto w-full px-4 md:px-12 lg:px-24">
          <div className="text-center mb-12 max-w-2xl mx-auto">
            <Title level={2} className="!text-3xl md:!text-4xl !font-bold !text-gray-900 !mb-3">
              Hành trình của bạn
            </Title>
            <Paragraph className="!text-lg !text-gray-600">
              Đây là các bước để hoàn thiện hồ sơ và khám phá tương lai của bạn.
            </Paragraph>
          </div>
          
          <Card className="rounded-2xl shadow-xl border-0 bg-white" bodyStyle={{ padding: '2rem 2.5rem' }}>
            {/* Thanh tiến trình (Giữ nguyên) */}
            <div className="mb-8">
              <Progress percent={progressPercent} strokeColor="#4f46e5" />
              <Text className="text-gray-500 text-center block mt-2">
                Đã hoàn thành {currentStep} / 3 bước chính
              </Text>
            </div>
            
            {/* Chia 2 cột cho Steps và Ảnh (Giữ nguyên) */}
            <Row gutter={[48, 24]} align="middle">
              <Col xs={24} md={14}>
                <Steps current={currentStep} direction="vertical">
                  {/* Bước 1: Làm Test */}
                  <Step
                    title={<Title level={4} className="!mb-1">1. Khám phá bản thân</Title>}
                    status={testStatus}
                    icon={testStatus === 'process' ? <LoadingOutlined /> : <CompassOutlined />}
                    description={
                      <div className="pl-2">
                        <Paragraph className="text-base">
                          Hoàn thành bài test để hiểu rõ điểm mạnh, sở thích và tính cách của bạn.
                        </Paragraph>
                        {!hasTestResult && (
                           <Button
                            type="primary"
                            size="large"
                            icon={<ArrowRightOutlined />}
                            className="bg-green-600 hover:bg-green-700 border-0"
                            onClick={() => navigate("/take-test")}
                          >
                            Làm test ngay
                          </Button>
                        )}
                        {hasTestResult && (
                          <Text strong className="text-green-600 flex items-center gap-2">
                            <CheckCircleFilled /> Đã hoàn thành
                          </Text>
                        )}
                      </div>
                    }
                  />
                  
                  {/* Bước 2: Xem Lộ Trình */}
                  <Step
                    title={<Title level={4} className="!mb-1">2. Xây dựng lộ trình</Title>}
                    status={roadmapStatus}
                    icon={roadmapStatus === 'process' ? <LoadingOutlined /> : <BulbOutlined />}
                    description={
                      <div className="pl-2">
                        <Paragraph className="text-base">
                          Dựa trên kết quả test, hệ thống sẽ gợi ý lộ trình nghề nghiệp và ngành học phù hợp.
                        </Paragraph>
                        {hasTestResult && (
                           <Button
                            type="primary"
                            size="large"
                            icon={<ArrowRightOutlined />}
                            className="bg-indigo-600 hover:bg-indigo-700 border-0"
                            onClick={() => navigate("/roadmap")}
                          >
                            {hasRoadmap ? "Xem lại lộ trình" : "Mở khóa lộ trình"}
                          </Button>
                        )}
                        {!hasTestResult && (
                          <Paragraph className="text-gray-400 italic">Hoàn thành Bước 1 để mở khóa.</Paragraph>
                        )}
                      </div>
                    }
                  />
                  
                  {/* Bước 3: Khám phá Trường */}
                  <Step
                    title={<Title level={4} className="!mb-1">3. Khám phá trường</Title>}
                    status={schoolStatus}
                    icon={<AimOutlined />}
                    description={
                      <div className="pl-2">
                        <Paragraph className="text-base">
                          Tìm kiếm và lưu lại các trường đại học bạn quan tâm dựa trên lộ trình của mình.
                        </Paragraph>
                        <Button
                          type="default"
                          size="large"
                          icon={<ArrowRightOutlined />}
                          onClick={() => navigate("/universities")}
                        >
                          Bắt đầu khám phá
                        </Button>
                      </div>
                    }
                  />
                </Steps>
              </Col>

              {/* Cột ảnh minh họa (Giữ nguyên) */}
              <Col xs={24} md={10}>
                <div className="w-full h-full flex items-center justify-center opacity-70">
                  <RoadmapIllustration />
                </div>
              </Col>
            </Row>
          </Card>
        </div>
      </section>

      {/* 🌟 THÊM MỚI: Section "Gợi ý tiếp theo" */}
      <section className="pb-20 bg-gray-100 relative -mt-12">
        <div className="mx-auto w-full px-4 md:px-12 lg:px-24">
          <Card 
            className={`rounded-2xl shadow-xl border-4 ${colors.border} ${colors.bg}`}
          >
            <Row align="middle" gutter={[32, 16]}>
              <Col xs={24} md={4} className="text-center">
                <span className={`text-6xl ${colors.iconText}`}>
                  {nextStep.icon}
                </span>
              </Col>
              <Col xs={24} md={14}>
                <Title level={4} className={`${colors.title} !mb-1`}>
                  {nextStep.title}
                </Title>
                <Paragraph className="text-base text-gray-700">
                  {nextStep.description}
                </Paragraph>
              </Col>
              <Col xs={24} md={6} className="text-center md:text-right">
                <Button
                  type="primary"
                  size="large"
                  icon={<ArrowRightOutlined />}
                  className={`${colors.button} border-0`}
                  onClick={nextStep.action}
                >
                  {nextStep.buttonText}
                </Button>
              </Col>
            </Row>
          </Card>
        </div>
      </section>

      {/* Thông tin chi tiết (Giữ nguyên) */}
      <section className="py-20 bg-white relative">
        <WaveSvg fillColor="#ffffff" /> {/* Sóng chuyển từ gray-100 sang white */}
        <div className="mx-auto w-full px-4 md:px-12 lg:px-24">
          <Row gutter={[24, 24]} align="stretch">
            {/* Mục tiêu học tập */}
            <Col xs={24} md={12}>
              <Card
                className="border-0 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 bg-white w-full h-full"
                title={
                  <span className="font-semibold text-lg">
                    <StarFilled className="text-yellow-500" /> Mục tiêu học tập
                  </span>
                }
              >
                <Space direction="vertical" size="large" className="w-full">
                  <div className="flex items-center gap-3">
                    <Tag color="gold" className="text-base px-3 py-1 rounded-lg">Điểm nóng</Tag>
                    <Text className="text-base">Giữ GPA trên 8.0 mỗi học kỳ</Text>
                  </div>
                  <div>
                    <Text className="text-sm text-gray-500 mb-2 block">
                      Sở thích hiện tại:
                    </Text>
                    <Space wrap>
                      {(profile?.interests?.length
                        ? profile.interests
                        : ["Chưa cập nhật"]
                      ).map((chip) => (
                        <Tag key={chip} color="blue" className="text-base px-3 py-1 rounded-lg">
                          {chip}
                        </Tag>
                      ))}
                    </Space>
                  </div>
                  <Button type="link" onClick={() => navigate('/profile')} className="p-0">Cập nhật hồ sơ & mục tiêu</Button>
                </Space>
              </Card>
            </Col>

            {/* Liên kết phụ huynh */}
            <Col xs={24} md={12}>
              <Card
                className="border-0 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 bg-white w-full h-full"
                 title={
                  <span className="font-semibold text-lg">
                    <ShareAltOutlined className="text-pink-500" /> Liên kết phụ huynh
                  </span>
                }
              >
                <div className="text-center py-4">
                  <Paragraph className="!text-gray-500 mb-4 text-base">
                    Gửi mã dưới đây để phụ huynh liên kết tài khoản của bạn:
                  </Paragraph>
                  <div className="px-8 py-3 border-2 border-dashed border-pink-200 bg-pink-50 rounded-xl text-2xl font-bold text-pink-600 shadow-sm inline-block">
                    {currentUser?.linkedParentCode || "Đang tạo..."}
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </div>
      </section>

      {/* 🏫 Trường đã lưu */}
      <section id="truong-da-luu" className="py-20 bg-gray-100 relative">
        <WaveSvg fillColor="#f3f4f6" /> 
        <div className="mx-auto w-full px-4 md:px-12 lg:px-24">
          <Card
            title={
              <span className="font-semibold text-xl">
                <EnvironmentOutlined className="text-green-500" /> Trường đã lưu
              </span>
            }
            className="border-0 shadow-xl rounded-2xl bg-white w-full"
            extra={<Button type="default" onClick={() => navigate('/universities')}>Khám phá thêm trường</Button>}
          >
            {/* 🌟 SỬA: Dùng dữ liệu mẫu */}
            {savedUniversitiesList.length > 0 ? (
              <Row gutter={[24, 24]}>
                {savedUniversitiesList.map((uni) => (
                    <Col xs={24} md={12} lg={8} key={uni.id}>
                      <Card
                        hoverable
                        className="rounded-2xl border-0 shadow-md hover:shadow-xl transition-transform hover:-translate-y-1 w-full"
                        onClick={() => navigate('/universities')}
                      >
                        <Title level={5} className="!text-gray-800 !font-semibold">
                          {uni.name}
                        </Title>
                        <Space className="mt-2">
                          <Tag color="blue">{uni.city}</Tag>
                          <Tag color="green">{uni.tuitionPerYear} triệu/năm</Tag>
                        </Space>
                      </Card>
                    </Col>
                  ))}
              </Row>
            ) : (
              <Empty description="Bạn chưa lưu trường yêu thích nào." />
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}

