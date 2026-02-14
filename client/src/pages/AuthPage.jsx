import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  Select,
  Tabs,
  Typography,
  message,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  BookOutlined,
  TeamOutlined,
  ArrowRightOutlined,
  BulbOutlined,
  HomeOutlined,
  AimOutlined,
  KeyOutlined, // 👇 Import icon Key cho OTP
} from "@ant-design/icons";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { motion } from "framer-motion";

const { Title, Paragraph, Text } = Typography;

const features = [
  {
    icon: <BulbOutlined className="text-2xl text-green-600" />,
    title: "Test thông minh",
    desc: "RIASEC, MBTI, MAPP và nhiều hơn nữa",
  },
  {
    icon: <BookOutlined className="text-2xl text-green-600" />,
    title: "Gợi ý ngành học",
    desc: "Dựa trên kết quả test cá nhân",
  },
  {
    icon: <HomeOutlined className="text-2xl text-green-600" />,
    title: "Bản đồ trường",
    desc: "Tìm trường phù hợp với điểm số",
  },
  {
    icon: <TeamOutlined className="text-2xl text-green-600" />,
    title: "Kết nối gia đình",
    desc: "Phụ huynh theo dõi tiến độ học tập",
  },
];

const pageAnimation = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.5 },
};

const AuthPage = () => {
  const { login, register, verifyAdminOtp, currentUser } = useApp(); // 👇 Lấy thêm verifyAdminOtp
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState("login");

  // 👇 State mới cho OTP
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");

  const defaultRole = searchParams.get("role") || "student";

  useEffect(() => {
    if (currentUser) {
      let destination = "/student";
      if (currentUser.role === "parent") destination = "/parent";
      if (currentUser.role === "advisor") destination = "/advisor";
      if (currentUser.role === "admin") destination = "/admin"; // Thêm Admin
      navigate(destination, { replace: true });
    }
  }, [currentUser, navigate]);

  const handleLogin = async (values) => {
    setLoading(true);
    setError("");
    try {
      const result = await login(values.email, values.password);

      if (!result?.ok) {
        setError(result?.message || "Đăng nhập thất bại.");
      } else {
        // 👇 KIỂM TRA OTP
        if (result.requireOtp) {
          message.info("Vui lòng nhập Token được gửi về máy chủ.");
          setAdminEmail(values.email); // Lưu email
          setShowOtpInput(true);       // Hiện form OTP
        } else {
          message.success("Đăng nhập thành công!");
        }
      }
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra khi đăng nhập.");
    } finally {
      setLoading(false);
    }
  };

  // 👇 HÀM XỬ LÝ OTP
  const handleVerifyOtp = async (values) => {
    setLoading(true);
    setError("");
    try {
      const result = await verifyAdminOtp(adminEmail, values.otp);
      if (result?.ok) {
        message.success("Xác thực Admin thành công!");
        navigate('/admin');
      } else {
        setError(result?.message || "Mã Token không đúng.");
      }
    } catch (err) {
      setError("Lỗi xác thực Token.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values) => {
    setLoading(true);
    setError("");
    try {
      const result = await register({ ...values, role: values.role || "student" });

      if (!result?.ok) {
        setError(result?.message || "Đăng ký thất bại.");
      } else {
        message.success("Đăng ký thành công! Vui lòng đăng nhập.");
        setActiveTab("login");
      }

    } catch (err) {
      setError(err.message || "Có lỗi xảy ra khi đăng ký.");
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    {
      value: "student",
      label: "Học sinh",
      icon: <BookOutlined className="text-green-500" />,
      description: "Khám phá bản thân và lập kế hoạch tương lai",
    },
    {
      value: "parent",
      label: "Phụ huynh",
      icon: <TeamOutlined className="text-green-500" />,
      description: "Theo dõi tiến độ học tập của con",
    },
    {
      value: "advisor",
      label: "Cố vấn",
      icon: <UserOutlined className="text-green-500" />,
      description: "Hỗ trợ học sinh trong quá trình hướng nghiệp",
    },
  ];

  const inputStyle =
    "h-12 !rounded-none !border-none !border-b-2 !border-gray-300 !bg-transparent focus:!border-indigo-500 !shadow-none focus:!shadow-none font-patrick-hand text-lg";
  const buttonStyle =
    "w-full h-12 text-lg font-semibold !bg-green-600 hover:!bg-green-700 rounded-lg font-patrick-hand !border-2 !border-green-800 !shadow-md hover:!shadow-lg transform hover:!-translate-y-0.5 transition-all";
  const selectStyle = "font-patrick-hand custom-select-style";

  return (
    <>
      <style>{`
        .custom-select-style .ant-select-selector {
          height: 48px !important;
          padding-top: 5px !important;
          border-radius: 0 !important;
          border-width: 0 0 2px 0 !important;
          border-color: #D1D5DB !important;
          background-color: transparent !important;
          box-shadow: none !important;
        }
        .custom-select-style.ant-select-focused .ant-select-selector {
          border-color: #6366F1 !important;
        }
        .custom-select-style .ant-select-selection-placeholder,
        .custom-select-style .ant-select-selection-item {
          font-family: "Patrick Hand", cursive;
          font-size: 1.125rem;
        }
      `}</style>

      <motion.div
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageAnimation}
        transition={pageAnimation.transition}
        className="flex flex-col items-center justify-start min-h-screen w-full overflow-hidden relative"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1596495577886-d920f1fb7238?q=80&w=2070')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
      >
        <div className="absolute inset-0 w-full h-full bg-black/30 filter blur-sm backdrop-brightness-90 z-0"></div>

        <div className="relative mt-24 text-center w-full pointer-events-none z-30">
          <Title
            level={1}
            className="!text-5xl md:!text-7xl !font-extrabold !text-white !mb-4 drop-shadow-lg"
          >
            Chào mừng đến với <span className="text-indigo-300">EduPath</span>
          </Title>
          <Paragraph className="!text-xl md:!text-2xl !font-semibold !text-white/90 max-w-4xl mx-auto tracking-wide leading-relaxed">
            Hệ thống hướng nghiệp thông minh giúp học sinh khám phá tiềm năng và
            lập kế hoạch tương lai
          </Paragraph>
        </div>

        <div className="relative h-screen w-screen flex items-center justify-center pt-[12vh] z-10">
          <div
            className={`absolute w-[46vw] max-w-7xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden
              transition-transform duration-700 ease-in-out bg-white z-0
              ${isExpanded
                ? "translate-x-[-46%] rotate-[-2deg]"
                : "translate-x-[0%] rotate-[-3deg]"
              }`}
          >
            <Card
              className="border-0 h-full bg-white"
              bodyStyle={{ height: "100%", overflowY: "auto", padding: "3rem" }}
            >
              <div className="absolute inset-0 z-0">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-full border-b border-gray-200"
                    style={{ top: `${i * 30 + 60}px` }}
                  ></div>
                ))}
                <div
                  className="absolute h-full border-l-2 border-red-300"
                  style={{ left: "60px" }}
                ></div>
              </div>

              <div className="relative z-10 text-center mb-8">
                <div className="flex justify-center mb-6">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600 text-4xl">
                    <AimOutlined />
                  </div>
                </div>
                <Title
                  level={3}
                  className="!text-3xl !font-bold !text-gray-900 font-patrick-hand"
                >
                  Tại sao chọn EduPath?
                </Title>
              </div>

              <div className="space-y-6 relative z-10">
                {features.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-5 p-4 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-10 text-center pt-1 text-green-700">
                      {item.icon}
                    </div>
                    <div>
                      <Text strong className="text-lg text-gray-900 font-patrick-hand">
                        {item.title}
                      </Text>
                      <Paragraph className="text-base text-gray-600 mb-0 font-patrick-hand">
                        {item.desc}
                      </Paragraph>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div
            className={`absolute w-[46vw] max-w-7xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden
              transition-transform duration-700 ease-in-out bg-white z-0
              ${isExpanded
                ? "translate-x-[46%] rotate-[2deg]"
                : "translate-x-[0%] rotate-[3deg]"
              }`}
          >
            <Card className="border-0 h-full bg-white" bodyStyle={{ height: "100%", overflowY: "auto" }}>
              <div className="absolute inset-0 z-0">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-full border-b border-gray-200"
                    style={{ top: `${i * 30 + 60}px` }}
                  ></div>
                ))}
                <div
                  className="absolute h-full border-l-2 border-red-300"
                  style={{ left: "60px" }}
                ></div>
              </div>

              <div className="relative z-10 px-10 pt-6">
                <Tabs
                  activeKey={activeTab}
                  onChange={setActiveTab}
                  centered
                  size="large"
                  items={[
                    {
                      key: "login",
                      label: <span className="font-patrick-hand text-xl">Đăng nhập</span>,
                      children: (
                        <div className="space-y-6 pt-4">
                          <div className="text-center">
                            <Title level={3} className="!text-3xl !font-bold !text-gray-900 font-patrick-hand">
                              {showOtpInput ? "Xác thực Admin" : "Đăng nhập"}
                            </Title>
                            <Paragraph className="!text-lg !text-gray-600 font-patrick-hand">
                              {showOtpInput ? "Nhập mã Token từ máy chủ" : "Chào mừng bạn quay trở lại"}
                            </Paragraph>
                          </div>

                          {error && activeTab === 'login' && (
                            <Alert
                              message={error}
                              type="error"
                              showIcon
                              closable
                              onClose={() => setError("")}
                              className="rounded-lg"
                            />
                          )}

                          {/* 👇 LOGIC HIỂN THỊ FORM: OTP HOẶC LOGIN */}
                          {!showOtpInput ? (
                            // FORM ĐĂNG NHẬP THƯỜNG
                            <Form layout="vertical" onFinish={handleLogin} requiredMark={false}>
                              <Form.Item
                                name="email"
                                label={<span className="font-patrick-hand text-gray-700">Email</span>}
                                rules={[
                                  { required: true, message: "Vui lòng nhập email" },
                                  { type: "email", message: "Email không hợp lệ" },
                                ]}
                              >
                                <Input
                                  size="large"
                                  prefix={<MailOutlined className="text-gray-400" />}
                                  placeholder="Nhập email của bạn"
                                  className={inputStyle}
                                />
                              </Form.Item>

                              <Form.Item
                                name="password"
                                label={<span className="font-patrick-hand text-gray-700">Mật khẩu</span>}
                                rules={[
                                  { required: true, message: "Vui lòng nhập mật khẩu" },
                                  { min: 6, message: "Mật khẩu phải có ít nhất 6 ký tự" },
                                ]}
                              >
                                <Input.Password
                                  size="large"
                                  prefix={<LockOutlined className="text-gray-400" />}
                                  placeholder="Nhập mật khẩu"
                                  className={inputStyle}
                                />
                              </Form.Item>

                              <Form.Item>
                                <Button
                                  type="primary"
                                  htmlType="submit"
                                  size="large"
                                  loading={loading}
                                  className={buttonStyle}
                                  icon={<ArrowRightOutlined />}
                                >
                                  Đăng nhập
                                </Button>
                              </Form.Item>
                            </Form>
                          ) : (
                            // FORM NHẬP OTP CHO ADMIN
                            <Form layout="vertical" onFinish={handleVerifyOtp} requiredMark={false}>
                              <div className="bg-blue-50 p-3 rounded-lg mb-4 text-center border border-blue-100">
                                <Text className="text-blue-600 font-patrick-hand text-lg">
                                  🔑 Mã Token đã được gửi về Terminal máy chủ.
                                </Text>
                              </div>
                              <Form.Item
                                name="otp"
                                rules={[{ required: true, message: "Vui lòng nhập Token!" }]}
                              >
                                <Input
                                  size="large"
                                  prefix={<KeyOutlined className="text-gray-400" />}
                                  placeholder="Nhập mã 6 số"
                                  maxLength={6}
                                  className={`${inputStyle} text-center tracking-[0.5em] font-bold text-2xl !h-14`}
                                />
                              </Form.Item>
                              <Form.Item>
                                <Button
                                  type="primary"
                                  htmlType="submit"
                                  size="large"
                                  loading={loading}
                                  className={buttonStyle.replace("!bg-green-600", "!bg-indigo-600").replace("!border-green-800", "!border-indigo-800")}
                                >
                                  Xác thực ngay
                                </Button>
                              </Form.Item>
                              <div className="text-center">
                                <Button type="link" onClick={() => setShowOtpInput(false)} className="text-gray-500 font-patrick-hand text-lg">
                                  Quay lại đăng nhập
                                </Button>
                              </div>
                            </Form>
                          )}
                        </div>
                      ),
                    },
                    {
                      key: "register",
                      label: <span className="font-patrick-hand text-xl">Đăng ký</span>,
                      disabled: showOtpInput, // Khóa tab đăng ký khi đang nhập OTP
                      children: (
                        <div className="space-y-6 pt-4">
                          <div className="text-center">
                            <Title level={3} className="!text-3xl !font-bold !text-gray-900 font-patrick-hand">
                              Đăng ký tài khoản
                            </Title>
                            <Paragraph className="!text-lg !text-gray-600 font-patrick-hand">
                              Tạo tài khoản để bắt đầu hành trình
                            </Paragraph>
                          </div>

                          {error && activeTab === 'register' && (
                            <Alert
                              message={error}
                              type="error"
                              showIcon
                              closable
                              onClose={() => setError("")}
                              className="rounded-lg"
                            />
                          )}

                          <Form
                            layout="vertical"
                            onFinish={handleRegister}
                            requiredMark={false}
                            initialValues={{ role: defaultRole }}
                          >
                            <Form.Item
                              name="fullName"
                              label={<span className="font-patrick-hand text-gray-700">Họ và tên</span>}
                              rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
                            >
                              <Input
                                size="large"
                                prefix={<UserOutlined className="text-gray-400" />}
                                placeholder="Nhập họ và tên"
                                className={inputStyle}
                              />
                            </Form.Item>

                            <Form.Item
                              name="email"
                              label={<span className="font-patrick-hand text-gray-700">Email</span>}
                              rules={[
                                { required: true, message: "Vui lòng nhập email" },
                                { type: "email", message: "Email không hợp lệ" },
                              ]}
                            >
                              <Input
                                size="large"
                                prefix={<MailOutlined className="text-gray-400" />}
                                placeholder="Nhập email của bạn"
                                className={inputStyle}
                              />
                            </Form.Item>

                            <Form.Item
                              name="phone"
                              label={<span className="font-patrick-hand text-gray-700">Số điện thoại</span>}
                              rules={[
                                { required: true, message: "Vui lòng nhập số điện thoại" },
                                { pattern: /^[0-9]{10,11}$/, message: "Số điện thoại không hợp lệ" },
                              ]}
                            >
                              <Input
                                size="large"
                                prefix={<PhoneOutlined className="text-gray-400" />}
                                placeholder="Nhập số điện thoại"
                                className={inputStyle}
                              />
                            </Form.Item>

                            <Form.Item
                              name="role"
                              label={<span className="font-patrick-hand text-gray-700">Loại tài khoản</span>}
                              rules={[{ required: true, message: "Vui lòng chọn loại tài khoản" }]}
                            >
                              <Select
                                size="large"
                                placeholder="Chọn loại tài khoản"
                                style={{ width: "100%" }}
                                className={selectStyle}
                                optionRender={(option) => (
                                  <div className="flex items-center gap-3 py-2 px-3">
                                    {option.data.icon}
                                    <div>
                                      <div className="font-medium font-patrick-hand text-lg">{option.label}</div>
                                      <div className="text-sm text-gray-500 font-patrick-hand">
                                        {option.data.description}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                options={roleOptions.map((opt) => ({
                                  value: opt.value,
                                  label: opt.label,
                                  icon: opt.icon,
                                  description: opt.description,
                                }))}
                              />
                            </Form.Item>

                            <Form.Item
                              name="password"
                              label={<span className="font-patrick-hand text-gray-700">Mật khẩu</span>}
                              rules={[
                                { required: true, message: "Vui lòng nhập mật khẩu" },
                                { min: 6, message: "Mật khẩu phải có ít nhất 6 ký tự" },
                              ]}
                            >
                              <Input.Password
                                size="large"
                                prefix={<LockOutlined className="text-gray-400" />}
                                placeholder="Nhập mật khẩu"
                                className={inputStyle}
                              />
                            </Form.Item>

                            <Form.Item
                              name="confirmPassword"
                              label={<span className="font-patrick-hand text-gray-700">Xác nhận mật khẩu</span>}
                              dependencies={["password"]}
                              rules={[
                                { required: true, message: "Vui lòng xác nhận mật khẩu" },
                                ({ getFieldValue }) => ({
                                  validator(_, value) {
                                    if (!value || getFieldValue("password") === value)
                                      return Promise.resolve();
                                    return Promise.reject(new Error("Mật khẩu xác nhận không khớp"));
                                  },
                                }),
                              ]}
                            >
                              <Input.Password
                                size="large"
                                prefix={<LockOutlined className="text-gray-400" />}
                                placeholder="Nhập lại mật khẩu"
                                className={inputStyle}
                              />
                            </Form.Item>

                            <Form.Item>
                              <Button
                                type="primary"
                                htmlType="submit"
                                size="large"
                                loading={loading}
                                className={buttonStyle}
                                icon={<ArrowRightOutlined />}
                              >
                                Đăng ký
                              </Button>
                            </Form.Item>
                          </Form>
                        </div>
                      ),
                    },
                  ]}
                />
              </div>
            </Card>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default AuthPage;