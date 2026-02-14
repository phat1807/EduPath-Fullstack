import {
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Space,
  Tag,
  Typography,
  Statistic,
} from "antd";
import {
  TrophyOutlined,
  BookOutlined,
  EnvironmentOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  ArrowRightOutlined,
  StarOutlined,
  CheckCircleOutlined,
  SmileOutlined,
} from "@ant-design/icons";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

const { Title, Paragraph, Text } = Typography;

export default function TestResultPage() {
  const {
    currentUser,
    findProfile,
    findTestResult,
    majorGroups,
    universities,
    getRecommendation,
    unlockRoadmap,
  } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const profile = currentUser ? findProfile(currentUser.id) : null;
  const result = currentUser ? findTestResult(currentUser.id) : null;
  const recommendation = currentUser ? getRecommendation(currentUser.id) : null;

  const scores = useMemo(() => {
    if (!result?.scoresJson) return [];
    try {
      return Object.entries(JSON.parse(result.scoresJson));
    } catch {
      return [];
    }
  }, [result]);

  const scoreLabels = useMemo(() => {
    if (!result?.scoreLabelsJson) return {};
    try {
      return JSON.parse(result.scoreLabelsJson);
    } catch {
      return {};
    }
  }, [result]);

  const topMajors = useMemo(
    () =>
      result
        ? result.topMajorGroupCodes
            .map((code) => majorGroups.find((group) => group.code === code))
            .filter(Boolean)
        : [],
    [result, majorGroups]
  );

  const suggestedUniversities = useMemo(() => {
    if (!result) return [];
    return universities
      .filter(
        (uni) =>
          uni.majors.some((code) => result.topMajorGroupCodes.includes(code)) &&
          (!profile?.avgScore || uni.minScore <= Number(profile.avgScore) + 3)
      )
      .slice(0, 3);
  }, [profile, result, universities]);

  if (!currentUser || !result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100">
        <Card bordered={false} className="shadow-2xl p-10 rounded-3xl bg-white/80 backdrop-blur-xl">
          <Empty
            description={
              <div className="space-y-3">
                <Title level={3} className="!text-gray-800">
                  Chưa có kết quả test
                </Title>
                <Paragraph className="!text-gray-500">
                  Làm một bài test để khám phá ngành học phù hợp với bạn 🎓
                </Paragraph>
              </div>
            }
          />
          <Button
            type="primary"
            size="large"
            shape="round"
            icon={<ArrowRightOutlined />}
            onClick={() => navigate("/take-test")}
            className="mt-6 h-12 px-8 font-semibold bg-indigo-600 hover:bg-indigo-700"
          >
            Làm test ngay
          </Button>
        </Card>
      </div>
    );
  }

  const handleUnlock = () => {
    setError("");
    const res = unlockRoadmap();
    if (!res?.ok) {
      setError(res?.message || "Không thể mở lộ trình lúc này.");
      return;
    }
    navigate("/roadmap");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-10 px-5 md:px-12 space-y-12">
      {/* 🌟 Header */}
      <div className="text-center mb-10">
        <SmileOutlined className="text-indigo-500 text-5xl mb-3 animate-pulse" />
        <Title level={1} className="!text-4xl !font-bold !text-gray-900">
          Kết quả đánh giá cá nhân
        </Title>
        <Paragraph className="!text-gray-600 max-w-2xl mx-auto text-lg">
          Dưới đây là phân tích chi tiết và gợi ý ngành học được cá nhân hóa cho bạn ✨
        </Paragraph>
      </div>

      {/* 🏆 Kết quả tổng quan */}
      <Card className="rounded-3xl shadow-2xl border-0 bg-gradient-to-r from-indigo-100 via-blue-50 to-white backdrop-blur-lg p-8 md:p-12 text-center">
        <Space direction="vertical" size="middle" className="w-full">
          <div className="flex flex-col items-center space-y-3">
            <TrophyOutlined className="text-5xl text-yellow-500 drop-shadow-lg" />
            <Title level={2} className="!text-3xl !font-extrabold !text-gray-900">
              {result.traitSummary}
            </Title>
          </div>
          <Space size="middle" wrap className="justify-center">
            <Tag color="blue-inverse" className="px-4 py-1 rounded-full font-medium">
              {result.testLabel}
            </Tag>
            <Tag color="purple-inverse" className="px-4 py-1 rounded-full font-medium">
              GPA {profile?.avgScore || "--"}
            </Tag>
            <Tag color="green-inverse" className="px-4 py-1 rounded-full font-medium">
              Tổ hợp {profile?.stream || "--"}
            </Tag>
          </Space>

          <Row gutter={[24, 24]} justify="center" className="mt-6">
            <Col xs={24} md={8}>
              <Statistic
                title="Độ chính xác"
                value={85}
                suffix="%"
                prefix={<CheckCircleOutlined />}
                valueStyle={{
                  color: "#16a34a",
                  fontSize: "2rem",
                  fontWeight: "bold",
                }}
              />
            </Col>
            <Col xs={24} md={8}>
              <Statistic
                title="Ngành phù hợp"
                value={topMajors.length}
                suffix="ngành"
                prefix={<BookOutlined />}
                valueStyle={{
                  color: "#2563eb",
                  fontSize: "2rem",
                  fontWeight: "bold",
                }}
              />
            </Col>
            <Col xs={24} md={8}>
              <Statistic
                title="Trường đề xuất"
                value={suggestedUniversities.length}
                suffix="trường"
                prefix={<EnvironmentOutlined />}
                valueStyle={{
                  color: "#8b5cf6",
                  fontSize: "2rem",
                  fontWeight: "bold",
                }}
              />
            </Col>
          </Row>
        </Space>
      </Card>

      {/* 📊 Biểu đồ điểm */}
      <Card
        title={
          <div className="flex items-center gap-2 text-indigo-600 font-semibold">
            <TrophyOutlined /> Phân tích điểm chi tiết
          </div>
        }
        className="shadow-xl border-0 rounded-2xl"
      >
        <Space direction="vertical" size="large" className="w-full">
          {scores.map(([trait, value]) => (
            <div key={trait} className="space-y-2">
              <div className="flex justify-between items-center">
                <Text strong className="text-gray-800">
                  {scoreLabels[trait] || trait}
                </Text>
                <Text strong className="text-indigo-600 text-lg">
                  {value}/12
                </Text>
              </div>
              <Progress
                percent={Math.round(((Number(value) || 0) / 12) * 100)}
                showInfo={false}
                strokeWidth={10}
                strokeColor={{
                  "0%": "#60a5fa",
                  "100%": "#a78bfa",
                }}
                className="rounded-full"
              />
            </div>
          ))}
        </Space>
      </Card>

      {/* 🎓 Ngành & Trường */}
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card
            title={<div className="text-green-700 font-semibold"><BookOutlined /> Ngành học nổi bật</div>}
            className="rounded-2xl shadow-lg border-0"
          >
            <Row gutter={[16, 16]}>
              {topMajors.map((major, index) => (
                <Col xs={24} md={12} key={major.code}>
                  <Card
                    hoverable
                    className="rounded-xl shadow-md hover:shadow-2xl transition-all border-0 bg-gradient-to-br from-green-50 to-emerald-100"
                  >
                    <div className="text-center">
                      <div className="flex h-16 w-16 items-center justify-center mx-auto mb-3 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 text-white text-2xl font-bold shadow-lg">
                        {index + 1}
                      </div>
                      <Title level={4} className="!text-lg !font-bold !text-gray-800">
                        {major.name}
                      </Title>
                      <Paragraph className="!text-gray-600 !text-sm">
                        {major.shortDesc}
                      </Paragraph>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={<div className="text-purple-700 font-semibold"><EnvironmentOutlined /> Trường đại học phù hợp</div>}
            className="rounded-2xl shadow-lg border-0"
          >
            {suggestedUniversities.length ? (
              <Space direction="vertical" size="large" className="w-full">
                {suggestedUniversities.map((uni) => (
                  <Card
                    key={uni.id}
                    hoverable
                    className="rounded-xl shadow-md hover:shadow-2xl bg-gradient-to-br from-violet-50 to-purple-100 border-0 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <Title level={4} className="!text-lg !font-semibold !text-gray-800">
                          {uni.name}
                        </Title>
                        <Text className="text-gray-500">{uni.city}</Text>
                      </div>
                      <Tag color="purple" className="rounded-full">
                        {uni.minScore} điểm
                      </Tag>
                    </div>
                  </Card>
                ))}
              </Space>
            ) : (
              <Empty description="Không tìm thấy trường phù hợp" />
            )}
          </Card>
        </Col>
      </Row>

      {/* ⚙️ Action */}
      <Card className="rounded-3xl shadow-2xl bg-gradient-to-r from-indigo-50 to-blue-50 text-center py-10">
        <Title level={3} className="!text-2xl !font-bold !text-gray-800 mb-2">
          Bước tiếp theo
        </Title>
        <Paragraph className="!text-gray-600 mb-6">
          Tải báo cáo, xem bản đồ trường, hoặc mở lộ trình học tập của bạn 🌱
        </Paragraph>
        <Space size="large" wrap className="justify-center">
          <Button
            icon={<DownloadOutlined />}
            size="large"
            shape="round"
            onClick={() => navigate(`/report?studentId=${currentUser.id}`)}
          >
            Tải báo cáo PDF
          </Button>
          <Button
            icon={<EnvironmentOutlined />}
            size="large"
            shape="round"
            onClick={() =>
              navigate("/universities", {
                state: { defaultMajors: result.topMajorGroupCodes },
              })
            }
          >
            Xem bản đồ trường
          </Button>
          <Button
            type="primary"
            size="large"
            shape="round"
            icon={<ArrowRightOutlined />}
            className="bg-indigo-600 hover:bg-indigo-700 h-12 px-8 font-semibold"
            onClick={handleUnlock}
          >
            {profile?.roadmapUnlocked ? "Mở lộ trình" : "Mở khóa lộ trình"}
          </Button>
        </Space>
      </Card>
    </div>
  );
}
