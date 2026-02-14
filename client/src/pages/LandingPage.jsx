import React from 'react';
import { Avatar, Button, Card, Col, Row, Space, Tag, Typography } from 'antd';
import {
  AimOutlined,
  BulbOutlined,
  CompassOutlined,
  ExperimentOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  HomeOutlined,
  ReadOutlined,
  MessageOutlined,
  CheckSquareOutlined,
  BarChartOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { assessmentCatalog } from '../data/assessments.js';
import { TypeAnimation } from 'react-type-animation';
import { motion } from "framer-motion"; // <-- THÊM MỚI

const { Title, Paragraph, Text } = Typography;

// ... (Giữ nguyên các hằng số: featureTiles, testIcons, testCards, v.v...) ...
const featureTiles = [
  {
    icon: <ExperimentOutlined className="text-4xl text-green-600" />,
    title: 'Test cực nhanh',
    description: 'RIASEC - MBTI - MAPP - MI',
  },
  {
    icon: <AimOutlined className="text-4xl text-green-600" />,
    title: 'Gợi ý thông minh',
    description: 'Top 3 nhóm ngành phù hợp',
  },
  {
    icon: <CompassOutlined className="text-4xl text-green-600" />,
    title: 'Bản đồ trường',
    description: 'Lọc theo điểm & thành phố',
  },
  {
    icon: <TeamOutlined className="text-4xl text-green-600" />,
    title: 'Đồng bộ gia đình',
    description: 'Phụ huynh xem ngay',
  },
];

const testIcons = {
  riasec: <CompassOutlined />,
  mbti: <BulbOutlined />,
  mapp: <AimOutlined />,
  gardner: <ExperimentOutlined />,
};
const testCards = assessmentCatalog.map((test) => ({
  id: test.id,
  label: test.name,
  vibe: test.tagline,
  icon: testIcons[test.id] ?? <CompassOutlined />,
  badge: test.shortLabel,
}));

const heroBackgroundImage = "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2132&auto=format&fit=crop";
const sampleAvatarUrl = "https://api.dicebear.com/9.x/pixel-art/svg?seed=MinhAnh&backgroundColor=b6e3f4";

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

// 🌟 Định nghĩa hiệu ứng chuyển trang
const pageAnimation = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.5 },
};

const LandingPage = () => {
  const navigate = useNavigate();

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    // THAY ĐỔI: Bọc bằng motion.div và thêm props animation
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageAnimation}
      transition={pageAnimation.transition}
      className="pb-24 bg-white overflow-hidden"
    >
      {/* Hero Section (Giữ nguyên) */}
      <section
        className="relative min-h-screen flex items-center text-white"
      >
        <img
          src={heroBackgroundImage}
          alt="Nền bảng phấn"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
        <div className="absolute inset-0 bg-black/60 z-10" />

        <div className="relative z-20 p-8 mx-auto w-full px-4 md:px-12 lg:px-24">
          <Row align="middle" gutter={[48, 48]}>

            <Col xs={24} lg={14}>
              <Space direction="vertical" size="large" className="w-full text-left">

                <Tag color="green" className="w-fit rounded-full px-6 py-2 text-base font-medium tracking-wide">
                  Hướng nghiệp cho thế hệ Alpha & Gen Z
                </Tag>

                <TypeAnimation
                  sequence={[
                    'Chọn đường sớm,\nhọc không mệt',
                    3000,
                    'Khám phá bản thân,\nlập kế hoạch tương lai',
                    3000,
                    'Chọn ngành đúng,\nhọc vui vẻ',
                    3000,
                  ]}
                  wrapper="h1"
                  speed={50}
                  className="!text-6xl md:!text-7xl !font-bold !text-white !leading-tight whitespace-pre-line"
                  repeat={Infinity}
                />

                <Paragraph className="!text-xl md:!text-2xl !text-white/90 !leading-relaxed !mb-6">
                  EduPath giúp học sinh Việt khám phá bản thân, nhận lộ trình cá nhân hóa và kết nối phụ huynh trong một trải nghiệm sống động.
                </Paragraph>

                <Space size="middle" wrap className="justify-start pt-4">
                  <Button
                    size="large"
                    icon={<ArrowRightOutlined />}
                    onClick={() => navigate('/auth?role=student')}
                    className="h-12 px-8 text-base font-semibold bg-green-600 text-white border-none hover:!bg-green-700 rounded-lg"
                  >
                    Bắt đầu (Học sinh)
                  </Button>
                  <Button
                    size="large"
                    onClick={() => navigate('/auth?role=parent')}
                    className="h-12 px-8 text-base font-semibold bg-white text-gray-800 border border-gray-300 hover:!bg-gray-100 rounded-lg"
                  >
                    Chế độ phụ huynh
                  </Button>
                </Space>
              </Space>
            </Col>

            <Col xs={24} lg={10}>
              <Card
                bordered={false}
                className="bg-white/10 backdrop-blur-md rounded-xl shadow-lg border border-white/20"
                bodyStyle={{ padding: '2rem' }}
              >
                <Space direction="vertical" size="large" className="w-full">
                  <Title level={4} className="!text-white !font-semibold !mb-0 !text-2xl">
                    Bộ công cụ cốt lõi
                  </Title>
                  <Space direction="vertical" size="middle" className="w-full">

                    <div className="flex items-start gap-3">
                      <CheckCircleOutlined className="text-green-400 text-xl mt-1" />
                      <div>
                        <Text strong className="text-white text-lg">Trắc nghiệm đa trí tuệ</Text>
                        <Paragraph className="text-white/80 !mb-0">RIASEC, MBTI, MAPP, Gardner...</Paragraph>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CheckCircleOutlined className="text-green-400 text-xl mt-1" />
                      <div>
                        <Text strong className="text-white text-lg">Gợi ý lộ trình cá nhân hóa</Text>
                        <Paragraph className="text-white/80 !mb-0">Gợi ý ngành học & trường học dựa trên kết quả.</Paragraph>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CheckCircleOutlined className="text-green-400 text-xl mt-1" />
                      <div>
                        <Text strong className="text-white text-lg">Bản đồ Đại học thông minh</Text>
                        <Paragraph className="text-white/80 !mb-0">Lọc hàng ngàn trường theo điểm số, khu vực.</Paragraph>
                      </div>
                    </div>

                  </Space>
                </Space>
              </Card>
            </Col>

          </Row>
        </div>
      </section>

      {/* ... (Toàn bộ code còn lại của LandingPage.jsx giữ nguyên) ... */}
      
      {/* Features Section - (Giữ nguyên) */}
      <section className="py-20 bg-white">
        <div className="mx-auto w-full px-4">
          <div className="text-center mb-12">
            <Title level={2} className="!text-3xl md:!text-4xl !font-bold !text-gray-900 !mb-3">
              Nền tảng hướng nghiệp toàn diện
            </Title>
            <Paragraph className="!text-lg !text-gray-600 max-w-3xl mx-auto">
              Công cụ toàn diện giúp học sinh khám phá tiềm năng và lập kế hoạch tương lai
            </Paragraph>
          </div>
          <Row gutter={[32, 32]}>
            {featureTiles.map((item) => (
              <Col xs={24} sm={12} lg={6} key={item.title}>
                <Card
                  bordered={false}
                  className="h-full text-center bg-gray-50/70 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors duration-300 shadow-sm hover:shadow-md"
                  bodyStyle={{ padding: '2.5rem 2rem' }}
                >
                  <div className="mb-5">
                    {item.icon}
                  </div>
                  <Title level={4} className="!text-lg !font-semibold !text-gray-900 !mb-2">
                    {item.title}
                  </Title>
                  <Paragraph className="!text-sm !text-gray-600 !mb-0">
                    {item.description}
                  </Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
          
          <div className="text-center mt-16">
            <Button
              type="default"
              size="large"
              icon={<ArrowRightOutlined />}
              onClick={() => scrollTo('giai-phap')}
              className="h-12 px-8 text-base font-semibold rounded-lg"
            >
              Xem giải pháp chi tiết
            </Button>
          </div>

        </div>
      </section>

      <section id="giai-phap" className="py-20 bg-gray-50 relative">
        <WaveSvg fillColor="#f9fafb" /> {/* Màu của gray-50 */}
        <div className="mx-auto w-full px-4">
          <div className="text-center mb-12">
            <Title level={2} className="!text-3xl md:!text-4xl !font-bold !text-gray-900 !mb-3">
              Giải pháp của EduPath
            </Title>
            <Paragraph className="!text-lg !text-gray-600 max-w-3xl mx-auto">
              Từ khám phá bản thân đến vạch rõ lộ trình, chúng tôi đồng hành cùng bạn.
            </Paragraph>
          </div>
          <Row gutter={[48, 32]} align="middle" className="mb-16">
            <Col xs={24} md={12}>
              <img
                src="https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1974" 
                alt="Khám phá bản thân"
                className="rounded-lg shadow-lg w-full object-cover"
                style={{ height: '400px' }}
              />
            </Col>
            <Col xs={24} md={12}>
              <Space direction="vertical" size="middle">
                <div className="flex items-center gap-3">
                  <BarChartOutlined className="text-2xl text-green-600" />
                  <Title level={3} className="!text-2xl !font-bold !text-gray-900 !mb-0">
                    Khám phá bản thân (Self-Discovery)
                  </Title>
                </div>
                <Paragraph className="!text-base !text-gray-600">
                  Hệ thống cung cấp bộ trắc nghiệm đa dạng (RIASEC, MBTI...) được chuẩn hóa, giúp học sinh hiểu rõ tính cách, sở thích và điểm mạnh của mình.
                </Paragraph>
                <Space direction="vertical" size="small">
                  <Text className="flex items-center gap-3 !text-base text-gray-700">
                    <CheckCircleOutlined className="text-green-500" /> Bộ test khoa học, cho kết quả tức thì.
                  </Text>
                  <Text className="flex items-center gap-3 !text-base text-gray-700">
                    <CheckCircleOutlined className="text-green-500" /> Phân tích sâu về điểm mạnh, điểm yếu.
                  </Text>
                  <Text className="flex items-center gap-3 !text-base text-gray-700">
                    <CheckCircleOutlined className="text-green-500" /> Gợi ý nhóm ngành phù hợp với hồ sơ tính cách.
                  </Text>
                </Space>
              </Space>
            </Col>
          </Row>
          <Row gutter={[48, 32]} align="middle">
            <Col xs={24} md={12} className="md:order-2">
              <img
                src="https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2070"
                alt="Xây dựng lộ trình"
                className="rounded-lg shadow-lg w-full object-cover"
                style={{ height: '400px' }}
              />
            </Col>
            <Col xs={24} md={12} className="md:order-1">
              <Space direction="vertical" size="middle">
                <div className="flex items-center gap-3">
                  <CheckSquareOutlined className="text-2xl text-green-600" />
                  <Title level={3} className="!text-2xl !font-bold !text-gray-900 !mb-0">
                    Xây dựng lộ trình (Roadmap)
                  </Title>
                </div>
                <Paragraph className="!text-base !text-gray-600">
                  Dựa trên kết quả test và mục tiêu, EduPath vạch ra các cột mốc quan trọng, gợi ý các trường đại học, và các kỹ năng cần trau dồi.
                </Paragraph>
                <Space direction="vertical" size="small">
                  <Text className="flex items-center gap-3 !text-base text-gray-700">
                    <CheckCircleOutlined className="text-green-500" /> "Bản đồ" trường đại học thông minh (lọc theo điểm, ngành).
                  </Text>
                  <Text className="flex items-center gap-3 !text-base text-gray-700">
                    <CheckCircleOutlined className="text-green-500" /> Đặt mục tiêu học tập (GPA, chứng chỉ).
                  </Text>
                  <Text className="flex items-center gap-3 !text-base text-gray-700">
                    <CheckCircleOutlined className="text-green-500" /> Phụ huynh đồng hành và theo dõi tiến độ.
                  </Text>
                </Space>
              </Space>
            </Col>
          </Row>

          <div className="text-center mt-16">
            <Button
              type="primary"
              size="large"
              icon={<ArrowRightOutlined />}
              onClick={() => scrollTo('bo-test')}
              className="h-12 px-8 text-base font-semibold bg-green-600 text-white border-none hover:!bg-green-700 rounded-lg"
            >
              Tiếp tục khám phá bộ test
            </Button>
          </div>
        </div>
      </section>

      <section id="bo-test" className="py-20 bg-white relative">
        <WaveSvg fillColor="#ffffff" /> {/* Màu của white */}
        <div className="mx-auto w-full px-4">
          <div className="flex flex-col items-center text-center gap-4 mb-12">
            <div>
              <Title level={2} className="!text-3xl md:!text-4xl !font-bold !text-gray-900 !mb-2">
                Chọn bộ test phù hợp
              </Title>
              <Paragraph className="!text-lg !text-gray-600 !mb-0">
                Khám phá bản thân với các bài test chuyên nghiệp
              </Paragraph>
            </div>
          </div>
          <Row gutter={[24, 24]}>
            {testCards.map((card) => (
              <Col xs={24} sm={12} lg={6} key={card.id}>
                <Card
                  hoverable
                  className="h-full group cursor-pointer bg-white border border-gray-100 hover:border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 rounded-xl"
                  onClick={() => navigate('/take-test', { state: { preset: card.id } })}
                  bodyStyle={{ padding: '1.5rem' }}
                >
                  <Space direction="vertical" size="middle" className="w-full">
                    <div className="flex items-center justify-between">
                      <Space size="small">
                        <Tag color="green" className="rounded-full text-xs px-2">Miễn phí</Tag>
                        <Tag color="teal" className="rounded-full text-xs px-2">{card.badge}</Tag>
                      </Space>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRightOutlined className="text-green-600" />
                      </div>
                    </div>
                    <div className="text-green-600 text-3xl pt-2 pb-1">
                      {card.icon}
                    </div>
                    <div>
                      <Title level={4} className="!text-lg !font-semibold !text-gray-900 !mb-1">
                        {card.label}
                      </Title>
                      <Paragraph className="!text-sm !text-gray-600 !mb-0">
                        {card.vibe}
                      </Paragraph>
                    </div>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>

          <div className="text-center mt-16">
            <Button
              type="default"
              size="large"
              icon={<ArrowRightOutlined />}
              onClick={() => scrollTo('ho-so-mau')}
              className="h-12 px-8 text-base font-semibold rounded-lg"
            >
              Xem thử hồ sơ mẫu
            </Button>
          </div>
        </div>
      </section>

      <section id="ho-so-mau" className="py-20 bg-gray-50 relative">
        <WaveSvg fillColor="#f9fafb" /> {/* Màu của gray-50 */}
        <div className="mx-auto w-full px-4">
          <Row gutter={[48, 48]} align="stretch">
            <Col xs={24} md={12} className="flex">
              <Card bordered={false} className="bg-white rounded-xl shadow-lg w-full p-6">
                <Space direction="vertical" size="large" className="w-full">
                  <Tag color="green" className="w-fit rounded-full px-5 py-1.5 text-xs font-medium tracking-wide">
                    Hồ sơ mẫu
                  </Tag>
                  <div className="flex items-center gap-6 mt-2">
                    <Avatar
                      size={80}
                      src={sampleAvatarUrl}
                      alt="Ảnh đại diện Minh Anh"
                      className="border-2 border-white shadow-md"
                    />
                    <div>
                      <Title level={3} className="!text-2xl !font-bold !text-gray-900 !mb-1">
                        Minh Anh - Lớp 11A1
                      </Title>
                      <Text className="text-lg text-gray-600">GPA 8.4 - Tổ hợp A00</Text>
                    </div>
                  </div>
                  <Space size="middle" wrap className="mt-2">
                    <Tag className="px-4 py-2 text-sm border border-gray-200 bg-gray-50 rounded">Yêu thích: Khoa học dữ liệu</Tag>
                    <Tag className="px-4 py-2 text-sm border border-gray-200 bg-gray-50 rounded">Đã lưu 3 trường</Tag>
                    <Tag className="px-4 py-2 text-sm border border-gray-200 bg-gray-50 rounded">CLB STEM & MC</Tag>
                  </Space>
                  <Button
                    size="large"
                    icon={<ArrowRightOutlined />}
                    onClick={() => navigate('/student')}
                    className="h-14 px-10 text-base bg-green-600 text-white border-none rounded-lg hover:!bg-green-700 mt-4"
                  >
                    Xem dashboard mẫu
                  </Button>
                </Space>
              </Card>
            </Col>
            <Col xs={24} md={12} className="flex">
              <Card bordered={false} className="bg-white rounded-xl shadow-lg w-full p-6">
                <Space direction="vertical" size="middle" className="w-full">
                  <div className="flex items-center gap-3">
                    <CheckCircleOutlined className="text-xl text-green-500" />
                    <Paragraph className="text-sm uppercase tracking-wider text-gray-500 font-medium !mb-0">
                      Lộ trình cá nhân (ví dụ)
                    </Paragraph>
                  </div>
                  <Title level={3} className="!text-2xl !font-bold !text-gray-900 !mb-3">
                    3 điểm chạm quan trọng
                  </Title>
                  <Space direction="vertical" size="small" className="w-full">
                    {[
                      'Ôn chắc Toán Lý Hóa',
                      'Làm dự án STEM ghi portfolio',
                      'Khóa danh sách 5 trường mơ ước'
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-3 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-700 text-sm font-bold flex-shrink-0">
                          {index + 1}
                        </div>
                        <Text className="text-base text-gray-700">{item}</Text>
                      </div>
                    ))}
                  </Space>
                </Space>
              </Card>
            </Col>
          </Row>

          <div className="text-center mt-16">
            <Button
              type="primary"
              size="large"
              icon={<ArrowRightOutlined />}
              onClick={() => navigate('/auth?role=student')}
              className="h-12 px-8 text-base font-semibold bg-green-600 text-white border-none hover:!bg-green-700 rounded-lg"
            >
              Tạo hồ sơ của bạn ngay
            </Button>
          </div>
        </div>
      </section>

      <section id="chung-thuc" className="py-20 bg-white relative">
        <WaveSvg fillColor="#ffffff" /> {/* Màu của white */}
        <div className="mx-auto w-full px-4">
          <div className="text-center mb-12">
            <Title level={2} className="!text-3xl md:!text-4xl !font-bold !text-gray-900 !mb-3">
              Học sinh và Phụ huynh nói gì?
            </Title>
            <Paragraph className="!text-lg !text-gray-600 max-w-3xl mx-auto">
              Những trải nghiệm thực tế từ người dùng của EduPath.
            </Paragraph>
          </div>
          <Row gutter={[24, 24]}>
            {[
              {
                name: "Nguyễn Minh Anh",
                role: "Học sinh lớp 12, Hà Nội",
                quote: "Em đã bớt mông lung hơn hẳn. Kết quả test RIASEC chỉ ra em hợp nhóm Xã hội, và các gợi ý ngành cũng rất đúng với sở thích của em.",
                avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=MinhAnh"
              },
              {
                name: "Chị Thanh Mai",
                role: "Phụ huynh, TP. HCM",
                quote: "Tôi có thể xem được lộ trình của con, biết con đang quan tâm trường nào. Ứng dụng giúp cả nhà dễ dàng trao đổi và đồng hành cùng con.",
                avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=ThanhMai"
              },
              {
                name: "Trần Bảo Nam",
                role: "Học sinh lớp 11, Đà Nẵng",
                quote: "Em thích nhất tính năng 'Bản đồ trường'. Em lọc được ngay các trường có khối A01 ở TP. HCM với mức điểm của mình. Rất nhanh và tiện.",
                avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=BaoNam"
              }
            ].map((item) => (
              <Col xs={24} md={8} key={item.name} className="flex">
                <Card bordered={false} className="w-full bg-gray-50/70 border border-gray-100 rounded-lg p-6 shadow-sm">
                  <Space direction="vertical" size="middle">
                    <MessageOutlined className="text-3xl text-green-500" />
                    <Paragraph className="!text-base !text-gray-700 italic">
                      "{item.quote}"
                    </Paragraph>
                    <div className="flex items-center gap-4 pt-2">
                      <Avatar src={item.avatar} size={48} />
                      <div>
                        <Text strong className="text-gray-900">{item.name}</Text>
                        <Text className="text-gray-600 block">{item.role}</Text>
                      </div>
                    </div>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      <section id="cam-nang" className="py-20 bg-gray-50 relative">
        <WaveSvg fillColor="#f9fafb" /> {/* Màu của gray-50 */}
        <div className="mx-auto w-full px-4">
          <div className="text-center mb-12">
            <Title level={2} className="!text-3xl md:!text-4xl !font-bold !text-gray-900 !mb-3">
              Cẩm nang hướng nghiệp
            </Title>
            <Paragraph className="!text-lg !text-gray-600 max-w-3xl mx-auto">
              Những bài viết mới nhất giúp bạn trên hành trình chọn ngành, chọn trường.
            </Paragraph>
          </div>
          <Row gutter={[24, 24]}>
            {[
              { title: "Top 5 ngành 'hot' 2026 khối A00", tag: "XU HƯỚNG", img: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070" },
              { title: "Giải mã bài test RIASEC: Bạn thuộc nhóm nào?", tag: "KHÁM PHÁ", img: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?q=80&w=2070" },
              { title: "Cách nói chuyện với bố mẹ về chọn trường", tag: "GIA ĐÌNH", img: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=2070" }
            ].map((item) => (
              <Col xs={24} md={8} key={item.title}>
                <Card
                  hoverable
                  className="group rounded-lg overflow-hidden shadow-sm"
                  cover={
                    <img
                      alt={item.title}
                      src={item.img}
                      className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  }
                  actions={[
                    <Button type="link" icon={<ArrowRightOutlined />} className="font-semibold text-green-600">
                      Đọc thêm
                    </Button>
                  ]}
                >
                  <Tag color="green" className="rounded-full mb-3">{item.tag}</Tag>
                  <Card.Meta
                    title={<span className="text-lg font-semibold text-gray-900">{item.title}</span>}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      <section className="py-20 bg-white relative">
        <WaveSvg fillColor="#ffffff" /> {/* Màu của white */}
        <div className="mx-auto w-full px-4 text-center">
          <Space direction="vertical" size="middle" className="max-w-3xl mx-auto">
            <StarOutlined className="text-5xl text-yellow-500" />
            <Title level={2} className="!text-3xl md:!text-5xl !font-bold !text-gray-900 !mb-0">
              Sẵn sàng khám phá con đường riêng của bạn?
            </Title>
            <Paragraph className="!text-xl !text-gray-600 !leading-relaxed">
              Tạo tài khoản miễn phí và bắt đầu hành trình hướng nghiệp ngay hôm nay. Chỉ mất 2 phút để bắt đầu.
            </Paragraph>
            <Button
              type="primary"
              size="large"
              icon={<ArrowRightOutlined />}
              onClick={() => navigate('/auth?role=student')}
              className="h-14 px-10 text-lg font-semibold bg-green-600 text-white border-none hover:!bg-green-700 rounded-lg"
            >
              Bắt đầu miễn phí ngay
            </Button>
          </Space>
        </div>
      </section>

    </motion.div>
  );
};

export default LandingPage;