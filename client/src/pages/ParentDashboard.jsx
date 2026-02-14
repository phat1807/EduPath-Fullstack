import { useState } from "react";
import {
  Card,
  Col,
  Row,
  Tag,
  Typography,
  Button,
  Avatar,
} from "antd";
import {
  FilePdfOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "framer-motion";

const { Title, Text } = Typography;

export default function ParentDashboard() {
  const [selectedSchool, setSelectedSchool] = useState(null);

  const student = {
    name: "Nguyễn Minh Anh",
    grade: "Lớp 12",
    gpa: 26,
    majorGroup: "Tổ hợp A00",
    avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=MinhAnh",
  };

  const test = {
    name: "Holland RIASEC",
    result: "I-R",
    fields: ["Khoa học máy tính & AI", "Khoa học dữ liệu", "Cơ khí - Điện"],
  };

  const schools = [
    {
      name: "Đại học Bách Khoa Hà Nội",
      location: "Hà Nội",
      score: 27,
      mapQuery: "Đại học Bách Khoa Hà Nội",
    },
    {
      name: "Đại học FPT Hà Nội",
      location: "Hà Nội",
      score: 24,
      mapQuery: "Đại học FPT Hà Nội",
    },
    {
      name: "Đại học Công nghệ TP.HCM (HUTECH)",
      location: "TP.HCM",
      score: 23,
      mapQuery: "Đại học Công nghệ TP.HCM",
    },
  ];

  const chartData = [
    { name: "Công nghệ", value: 45 },
    { name: "Kinh tế", value: 25 },
    { name: "Y Dược", value: 15 },
    { name: "Xã hội", value: 15 },
  ];

  const COLORS = ["#6366F1", "#34D399", "#F59E0B", "#F87171"];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        padding: "0 24px 48px",
      }}
    >
      {/* Nền đầu trang */}
      <div
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?auto=format&fit=crop&w=1600&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: 16,
          padding: "60px 40px",
          textAlign: "center",
          color: "white",
          marginBottom: 32,
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
        }}
      >
        <Title level={2} style={{ color: "white", marginBottom: 8 }}>
        Bảng điều khiển phụ huynh
        </Title>
        <Text style={{ fontSize: 16, color: "#f0f0f0" }}>
          Theo dõi hành trình học tập, kết quả và định hướng ngành nghề của con bạn.
        </Text>
      </div>

      {/* Thông tin học sinh + Biểu đồ */}
      <Row gutter={[24, 24]} justify="center" align="stretch" style={{ display: "flex", alignItems: "stretch" }}>
        <Col xs={24} md={12} lg={10}>
          <Card
            style={{
              borderRadius: 16,
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              textAlign: "center",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Avatar size={80} src={student.avatar} />
            <Title level={4} style={{ marginTop: 12 }}>
              {student.name}
            </Title>
            <div style={{ marginTop: 8 }}>
              <Tag color="blue">{student.grade}</Tag>
              <Tag color="green">GPA {student.gpa}</Tag>
              <Tag color="purple">{student.majorGroup}</Tag>
            </div>
            <Button
              icon={<FilePdfOutlined />}
              type="primary"
              style={{ marginTop: 16 }}
            >
              Xuất báo cáo PDF
            </Button>
          </Card>
        </Col>

        <Col xs={24} md={12} lg={10}>
          <Card
            title="📊 Phân bố nhóm ngành"
            style={{
              borderRadius: 16,
              textAlign: "center",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              height: "100%",
            }}
          >
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <Text type="secondary">Tỷ lệ định hướng theo nhóm ngành</Text>
          </Card>
        </Col>
      </Row>

      {/* Bài test + Trường đề cử */}
      <Row
        gutter={[24, 24]}
        justify="center"
        align="stretch"
        style={{ marginTop: 40, display: "flex", alignItems: "stretch" }}
      >
        <Col xs={24} md={10}>
          <Card
            title="📘 Bài test gần nhất"
            style={{
              borderRadius: 16,
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
            hoverable
          >
            <Tag color="blue">{test.name}</Tag>
            <Text strong style={{ display: "block", marginTop: 8, fontSize: 16 }}>
              Kết quả: {test.result}
            </Text>
            <div style={{ marginTop: 12 }}>
              {test.fields.map((field, index) => (
                <Tag key={index} color="green">
                  {field}
                </Tag>
              ))}
            </div>
          </Card>
        </Col>

        <Col xs={24} md={14}>
          <Card
            title="🏫 Trường đề cử"
            style={{
              borderRadius: 16,
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {schools.map((s, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  size="small"
                  hoverable
                  style={{
                    marginBottom: 8,
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                  }}
                  onClick={() =>
                    setSelectedSchool(selectedSchool?.name === s.name ? null : s)
                  }
                >
                  <Text strong>{s.name}</Text>
                  <br />
                  <Text type="secondary">
                    {s.location} • Điểm chuẩn {s.score}
                  </Text>
                </Card>

                <AnimatePresence>
                  {selectedSchool?.name === s.name && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <div
                        style={{
                          borderRadius: 12,
                          overflow: "hidden",
                          marginBottom: 12,
                          marginTop: 4,
                        }}
                      >
                        <iframe
                          title="map"
                          width="100%"
                          height="250"
                          style={{ border: 0 }}
                          loading="lazy"
                          allowFullScreen
                          src={`https://www.google.com/maps?q=${encodeURIComponent(
                            s.mapQuery
                          )}&output=embed`}
                        ></iframe>
                      </div>
                      <Button
                        icon={<EnvironmentOutlined />}
                        type="primary"
                        size="small"
                        target="_blank"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          s.mapQuery
                        )}`}
                      >
                        Xem trên Google Maps
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
