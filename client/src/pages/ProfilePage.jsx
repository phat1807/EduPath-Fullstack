// src/pages/ProfilePage.jsx
import React, { useEffect, useState } from "react"; 
import {
  Form,
  Input,
  Button,
  Select,
  Card,
  Typography,
  Spin,
  message,
  Avatar,
  Space,
  InputNumber,
  Tag,
  Tooltip,
  Progress, // 🌟 Thêm Progress
  Statistic, // 🌟 Thêm Statistic
} from "antd";
import {
  UserOutlined,
  SaveOutlined,
  BookOutlined,
  StarOutlined,
  SettingOutlined, // 🌟 Thêm icon
} from "@ant-design/icons";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext.jsx";
import { useWatch } from "antd/es/form/Form"; // 🌟 Import useWatch

const { Title, Text } = Typography;
const { Option } = Select;

export default function ProfilePage() {
  const { currentUser, findProfile, updateProfile } = useApp();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);

  // 🌟 Lắng nghe giá trị form thay đổi (cho widget)
  const avgScore = useWatch("avgScore", form);

  useEffect(() => {
    setLoading(true);
    if (currentUser) {
      const profile = findProfile(currentUser.id);
      setProfileData(profile);
      if (profile) {
        form.setFieldsValue({
          fullName: currentUser.fullName,
          gradeLevel: profile.gradeLevel,
          stream: profile.stream,
          avgScore: profile.avgScore,
          interests: profile.interests || [],
        });
      } else {
        form.resetFields();
        form.setFieldsValue({ fullName: currentUser.fullName });
      }
    } else {
      setProfileData(null);
      form.resetFields();
    }
    setLoading(false);
  }, [currentUser, findProfile, form]);

  const onFinish = async (values) => {
    // ... (Phần logic onFinish giữ nguyên)
    if (!currentUser) {
      message.error("Bạn cần đăng nhập để cập nhật hồ sơ.");
      return;
    }
    setLoading(true);
    try {
      updateProfile(currentUser.id, (cur) => ({
        ...cur,
        gradeLevel: values.gradeLevel,
        stream: values.stream,
        avgScore: values.avgScore,
        interests: values.interests || [],
      }));
      message.success("🎉 Cập nhật hồ sơ thành công!");
      setProfileData(findProfile(currentUser.id));
    } catch (err) {
      message.error("Cập nhật hồ sơ thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  // 🌟 Tính toán % hoàn thiện hồ sơ (ví dụ)
  const calculateProfileCompletion = () => {
    if (!profileData) return 0;
    let completed = 0;
    const total = 4; // 4 trường: grade, stream, avgScore, interests
    if (profileData.gradeLevel) completed++;
    if (profileData.stream) completed++;
    if (profileData.avgScore) completed++;
    if (profileData.interests?.length > 0) completed++;
    return Math.round((completed / total) * 100);
  };
  const profilePercent = calculateProfileCompletion();

  // ... (Phần loading và !currentUser giữ nguyên)
  if (loading)
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <Spin size="large" tip="Đang tải hồ sơ..." />
      </div>
    );

  if (!currentUser)
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <Text>Vui lòng đăng nhập để xem hồ sơ.</Text>
        </Card>
      </div>
    );

  if (!profileData)
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <Text>
            Không tìm thấy dữ liệu hồ sơ. Vui lòng thử đăng nhập lại hoặc liên
            hệ hỗ trợ.
          </Text>
        </Card>
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="flex justify-center py-10 px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen"
    >
      <Card
        bordered={false}
        className="w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden" // 🌟 Tăng max-w
      >
        {/* Header (Giữ nguyên) */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-8 text-center text-white relative">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <Avatar
              size={110}
              src={
                currentUser.avatar ||
                "https://api.dicebear.com/7.x/thumbs/svg?seed=Student"
              }
              icon={<UserOutlined />}
              className="ring-4 ring-white border-4 border-white shadow-lg"
            />
          </motion.div>
          <Title level={3} className="!mt-4 !mb-1 text-white">
            {currentUser.fullName}
          </Title>
          <Text className="text-indigo-100">{currentUser.email}</Text>
        </div>

        {/* 🌟 Body - Nâng cấp bố cục 2 cột */}
        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* ------------------- */}
          {/* CỘT CHÍNH (FORM) */}
          {/* ------------------- */}
          <div className="lg:col-span-2">
            <Title
              level={4}
              className="mb-6 border-b pb-2 text-gray-700 flex items-center gap-2"
            >
              <BookOutlined /> Thông tin học tập
            </Title>

            <Form form={form} layout="vertical" onFinish={onFinish}>
              <Form.Item name="fullName" label="Họ và tên">
                <Input
                  prefix={<UserOutlined className="text-gray-400" />}
                  readOnly
                  className="!bg-gray-100 rounded-lg"
                />
              </Form.Item>

              <div className="grid md:grid-cols-2 gap-6">
                <Form.Item
                  name="gradeLevel"
                  label="Khối lớp"
                  rules={[{ required: true, message: "Vui lòng chọn khối lớp" }]}
                >
                  <Select placeholder="Chọn khối lớp" className="rounded-lg">
                    <Option value="10">Lớp 10</Option>
                    <Option value="11">Lớp 11</Option>
                    <Option value="12">Lớp 12</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="stream"
                  label="Khối thi chính"
                  rules={[{ required: true, message: "Vui lòng chọn khối thi" }]}
                >
                  <Select placeholder="Chọn khối thi chính" className="rounded-lg">
                    <Option value="A00">A00 (Toán, Lý, Hóa)</Option>
                    <Option value="A01">A01 (Toán, Lý, Anh)</Option>
                    <Option value="B00">B00 (Toán, Hóa, Sinh)</Option>
                    <Option value="C00">C00 (Văn, Sử, Địa)</Option>
                    <Option value="D01">D01 (Toán, Văn, Anh)</Option>
                    <Option value="Other">Khối khác</Option>
                  </Select>
                </Form.Item>
              </div>

              <Form.Item
                name="avgScore"
                label="Điểm thi đại học mục tiêu (thang 30)"
                rules={[
                  { required: true, message: "Vui lòng nhập điểm mục tiêu" },
                  { type: "number", min: 0, max: 30, message: "0 - 30" },
                ]}
              >
                <InputNumber
                  placeholder="Ví dụ: 25.5"
                  step={0.5}
                  style={{ width: "100%" }}
                  className="rounded-lg"
                />
              </Form.Item>

              <Form.Item
                name="interests"
                label="Sở thích / Lĩnh vực quan tâm"
                tooltip="Chọn tối đa 5 sở thích giúp gợi ý ngành học tốt hơn"
              >
                <Select
                  mode="tags"
                  placeholder="Nhập hoặc chọn sở thích (ví dụ: Lập trình)"
                  tokenSeparators={[","]}
                  maxCount={5}
                  className="rounded-lg"
                >
                  <Option key="lap_trinh">Lập trình</Option>
                  <Option key="doc_sach">Đọc sách</Option>
                  <Option key="the_thao">Thể thao</Option>
                  <Option key="nghe_thuat">Nghệ thuật</Option>
                  <Option key="am_nhac">Âm nhạc</Option>
                  <Option key="du_lich">Du lịch</Option>
                  <Option key="game">Chơi game</Option>
                </Select>
              </Form.Item>

              {/* Tag (giữ nguyên) */}
              {form.getFieldValue("interests")?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {form
                    .getFieldValue("interests")
                    .slice(0, 5)
                    .map((item, i) => (
                      <Tag color="purple" key={i}>
                        {item}
                      </Tag>
                    ))}
                </div>
              )}

              <Form.Item className="text-center md:text-left mt-8">
                <motion.div whileHover={{ scale: 1.05 }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    icon={<SaveOutlined />}
                    loading={loading}
                    className="px-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 border-0"
                  >
                    Lưu thay đổi
                  </Button>
                </motion.div>
              </Form.Item>
            </Form>
          </div>

          {/* ------------------- */}
          {/* CỘT PHỤ (SIDEBAR) */}
          {/* ------------------- */}
          <div className="lg:col-span-1 space-y-6 mt-6 lg:mt-0">
            {/* Widget 1: Hoàn thiện hồ sơ */}
            <Card
              bordered={false}
              className="bg-slate-50 rounded-2xl shadow-sm"
            >
              <Title level={5} className="!mb-3">
                Hoàn thiện hồ sơ
              </Title>
              <Progress
                percent={profilePercent}
                strokeColor="#8B5CF6" // Màu tím
                trailColor="#E5E7EB" // Màu xám nhạt
              />
              <Text type="secondary" className="text-xs mt-2 block">
                {profilePercent < 100
                  ? "Cập nhật đủ thông tin để nhận gợi ý chính xác!"
                  : "Hồ sơ của bạn đã hoàn tất! 🎉"}
              </Text>
            </Card>

            {/* Widget 2: Mục tiêu */}
            <Card
              bordered={false}
              className="bg-slate-50 rounded-2xl shadow-sm"
            >
              <Statistic
                title="Điểm mục tiêu"
                value={avgScore || 0}
                precision={1}
                suffix="/ 30"
                valueStyle={{ color: "#6366F1", fontWeight: "bold" }}
                prefix={<StarOutlined />}
              />
            </Card>

            {/* Widget 3: Cài đặt */}
            <Card
              bordered={false}
              className="bg-slate-50 rounded-2xl shadow-sm"
            >
              <Title level={5} className="!mb-3 flex items-center gap-2">
                <SettingOutlined /> Cài đặt tài khoản
              </Title>
              <Space direction="vertical">
                <Button
                  type="text"
                  className="p-0 text-gray-600 hover:!text-indigo-500"
                  onClick={() => message.info("Chức năng sắp ra mắt!")}
                >
                  Đổi mật khẩu
                </Button>
                <Button
                  type="text"
                  className="p-0 text-gray-600 hover:!text-indigo-500"
                  onClick={() => message.info("Chức năng sắp ra mắt!")}
                >
                  Cài đặt thông báo
                </Button>
                <Button
                  type="text"
                  danger
                  className="p-0"
                  onClick={() => message.info("Chức năng sắp ra mắt!")}
                >
                  Xóa tài khoản
                </Button>
              </Space>
            </Card>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}