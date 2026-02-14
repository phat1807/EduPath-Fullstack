import React, { useState } from 'react';
import {
  Card,
  Button,
  Typography,
  List,
  Space,
  Tag,
  Spin,
  message,
  Tooltip,
  Modal,
  Result,
  Tabs,
  QRCode,
} from 'antd';
import {
  CheckCircleTwoTone,
  RocketOutlined,
  StarOutlined,
  ThunderboltOutlined,
  CrownOutlined,
  CloseCircleOutlined,
  SafetyCertificateOutlined,
  BankOutlined,
  WalletOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import { useApp } from '../context/AppContext.jsx';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { motion } from 'framer-motion';

const { Title, Paragraph, Text } = Typography;

// --- CẤU HÌNH NGÂN HÀNG (VIETQR) ---
const BANK_INFO = {
  BANK_ID: 'TPBank',
  ACCOUNT_NO: '07682335901', // <--- THAY SỐ TÀI KHOẢN CỦA BẠN
  ACCOUNT_NAME: 'Vo Thanh Phat',
  TEMPLATE: 'compact2',
};

// --- CẤU HÌNH MOMO (CÁ NHÂN) ---
const MOMO_INFO = {
  PHONE: '0938354862', // <--- THAY SỐ ĐIỆN THOẠI MOMO CỦA BẠN
  NAME: 'Vo Thanh Phat', // Tên hiển thị trên MoMo (Không dấu càng tốt để tránh lỗi font)
};

// --- Dữ liệu Gói ---
const plans = [
  {
    key: 'month',
    title: 'Gói 1 Tháng',
    price: '49.000',
    rawPrice: 49000,
    pricePer: 'VNĐ/tháng',
    description: 'Trải nghiệm nhanh các tính năng premium.',
    color: '#1890ff',
  },
  {
    key: 'six_month',
    title: 'Gói 6 Tháng',
    price: '289.000',
    rawPrice: 289000,
    pricePer: 'VNĐ/6 tháng',
    description: 'Tiết kiệm ~15% so với gói tháng.',
    color: '#52c41a',
    popular: true,
  },
  {
    key: 'year',
    title: 'Gói 1 Năm',
    price: '539.000',
    rawPrice: 539000,
    pricePer: 'VNĐ/năm',
    description: 'Lựa chọn tiết kiệm nhất (~20%).',
    color: '#faad14',
  },
];

const features = [
  { name: 'Bài test tính cách cơ bản (RIASEC)', free: true, premium: true, tip: 'Bao gồm 6 nhóm sở thích nghề nghiệp.' },
  { name: 'Khám phá thư viện trường & ngành', free: true, premium: true, tip: 'Dữ liệu cập nhật về các trường đại học và ngành học.' },
  { name: 'Tạo Lộ trình (Roadmap) cá nhân hóa AI', free: false, premium: true, tip: 'AI vạch ra lộ trình học tập và kỹ năng dựa trên mục tiêu của bạn.' },
  { name: 'Mở khóa TẤT CẢ bài test (MBTI, MAPP...)', free: false, premium: true, tip: 'Truy cập không giới hạn các bài test tâm lý & tính cách chuyên sâu.' },
  { name: 'AI Coach không giới hạn lượt hỏi', free: false, premium: true, tip: 'Hỏi AI Coach bất cứ lúc nào về định hướng và lựa chọn.' },
  { name: 'Gợi ý & so sánh trường chuyên sâu', free: false, premium: true, tip: 'Phân tích chi tiết và so sánh tối đa 3 trường/ngành.' },
  { name: 'Chat 1-1 trực tiếp với Cố vấn chuyên môn', free: false, premium: true, tip: 'Đặt lịch hẹn và trò chuyện trực tiếp với chuyên gia định hướng.' },
];

const pageContainerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.2 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } } };
const cardHoverEffect = { y: -8, boxShadow: '0px 20px 30px rgba(0, 0, 0, 0.08)', transition: { type: 'spring', stiffness: 300 } };
const popularCardHoverEffect = { y: -12, scale: 1.03, boxShadow: '0px 25px 35px rgba(0, 0, 0, 0.12)', transition: { type: 'spring', stiffness: 300 } };

const PricingPage = () => {
  const { currentUser, subscribeUser } = useApp();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentStep, setPaymentStep] = useState('qr');
  const [activeTab, setActiveTab] = useState('bank'); // State để quản lý Tab đang chọn

  const handleOpenPayment = (plan) => {
    if (!currentUser) {
      message.warning('Vui lòng đăng nhập để nâng cấp gói!');
      navigate('/auth');
      return;
    }
    setSelectedPlan(plan);
    setPaymentStep('qr');
    setActiveTab('bank'); // Mặc định mở tab ngân hàng
    setIsModalOpen(true);
  };

  // --- HÀM TẠO LINK VIETQR ---
  const generateQrUrl = () => {
    if (!selectedPlan || !currentUser) return '';
    const content = `EDUPATH ${currentUser.id} ${selectedPlan.key}`.toUpperCase().replace(/\s+/g, '%20');
    return `https://img.vietqr.io/image/${BANK_INFO.BANK_ID}-${BANK_INFO.ACCOUNT_NO}-${BANK_INFO.TEMPLATE}.png?amount=${selectedPlan.rawPrice}&addInfo=${content}&accountName=${encodeURIComponent(BANK_INFO.ACCOUNT_NAME)}`;
  };

  // --- HÀM TẠO MÃ QR MOMO (CẬP NHẬT: DÙNG CẤU TRÚC NỘI BỘ MOMO) ---
  const generateMomoLink = () => {
    if (!selectedPlan || !currentUser) return '';

    // Nội dung chuyển khoản
    const content = `EDUPATH ${currentUser.id} ${selectedPlan.key}`;

    // Cấu trúc chuỗi dữ liệu mà App MoMo có thể đọc trực tiếp (Deep Link payload)
    // Format: 2|99|SĐT|TÊN|EMAIL|0|0|SỐ_TIỀN|LỜI_NHẮN|transfer_p2p
    // Lưu ý: Phần EMAIL để dummy (admin@edupath.vn) vì MoMo yêu cầu trường này nhưng không check kỹ
    return `2|99|${MOMO_INFO.PHONE}|${MOMO_INFO.NAME}|admin@edupath.vn|0|0|${selectedPlan.rawPrice}|${content}|transfer_p2p`;
  };

  const handleConfirmPayment = () => {
    setPaymentStep('checking');
    setTimeout(() => {
      const result = subscribeUser(selectedPlan.key);
      if (result.ok) {
        setPaymentStep('success');
        message.success('Thanh toán thành công! Gói cước đã được kích hoạt.');
      } else {
        message.error(result.message);
        setIsModalOpen(false);
      }
    }, 2000);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (paymentStep === 'success') {
      navigate('/roadmap');
    }
  };

  // --- NỘI DUNG TABS ---
  const paymentTabs = [
    {
      key: 'bank',
      label: (
        <span className="flex items-center gap-2 text-base">
          <BankOutlined /> Chuyển khoản
        </span>
      ),
      children: (
        <div className="bg-white p-4 rounded-xl border-2 border-dashed border-blue-200 relative group">
          <img
            src={generateQrUrl()}
            alt="QR Code"
            className="w-full h-auto rounded-lg object-contain mx-auto"
            style={{ maxHeight: '300px' }}
          />
          <div className="mt-4 bg-blue-50 p-3 rounded-lg">
            <div className="flex justify-between items-center mb-1">
              <Text type="secondary">Ngân hàng:</Text>
              <Text strong>{BANK_INFO.BANK_ID}</Text>
            </div>
            <div className="flex justify-between items-center">
              <Text type="secondary">Số TK:</Text>
              <Text strong code copyable>{BANK_INFO.ACCOUNT_NO}</Text>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'momo',
      label: (
        <span className="flex items-center gap-2 text-base">
          <WalletOutlined className="text-pink-600" /> Ví MoMo
        </span>
      ),
      children: (
        <div className="bg-white p-6 rounded-xl border-2 border-dashed border-pink-300 relative flex flex-col items-center">
          {/* Component QRCode của Ant Design tạo mã QR từ chuỗi lệnh MoMo */}
          <div className="bg-white p-2 rounded-xl shadow-sm border border-pink-100">
            <QRCode
              value={generateMomoLink()}
              size={220}
              icon="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" // Logo MoMo
              color="#A50064" // Màu thương hiệu MoMo
              errorLevel="H" // Mức độ sửa lỗi cao để dễ quét
            />
          </div>

          <div className="mt-6 bg-pink-50 p-3 rounded-lg w-full text-sm">
            <div className="flex justify-between items-center mb-1">
              <Text type="secondary">Người nhận:</Text>
              <Text strong className="text-pink-700">{MOMO_INFO.NAME}</Text>
            </div>
            <div className="flex justify-between items-center">
              <Text type="secondary">Số MoMo:</Text>
              <Text strong code copyable>{MOMO_INFO.PHONE}</Text>
            </div>
          </div>

          <Text type="secondary" className="mt-2 text-xs italic text-center">
            *Mở ứng dụng MoMo và quét mã trên để thanh toán
          </Text>
        </div>
      ),
    },
  ];

  // --- Nếu đã là Premium ---
  if (currentUser?.subscription?.tier === 'premium') {
    const expiryDate = dayjs(currentUser.subscription.expires).format('DD/MM/YYYY');
    return (
      <div className="py-12 bg-gray-50 flex items-center justify-center min-h-[60vh]">
        <motion.div className="max-w-4xl mx-auto px-6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, type: 'spring' }}>
          <Card bordered={false} className="shadow-lg rounded-2xl text-center p-8">
            <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 10, delay: 0.2 }}>
              <CrownOutlined style={{ fontSize: '64px', color: '#faad14' }} />
            </motion.div>
            <Title level={2} className="mt-4">Bạn là thành viên Premium!</Title>
            <Paragraph className="text-lg text-gray-600">Bạn đang tận hưởng tất cả các tính năng tốt nhất của EduPath.</Paragraph>
            <Title level={4} className="mt-8">Gói của bạn sẽ hết hạn vào: <Text className="text-green-600">{expiryDate}</Text></Title>
            <Space className="mt-6" size="large">
              <Button type="primary" size="large" icon={<RocketOutlined />} onClick={() => navigate('/roadmap')} className="h-12 px-6 text-base rounded-lg">Tới Lộ trình</Button>
              <Button size="large" onClick={() => navigate('/student')} className="h-12 px-6 text-base rounded-lg">Về Bảng tin</Button>
            </Space>
          </Card>
        </motion.div>
      </div>
    );
  }

  // --- Giao diện Chọn gói (Free) ---
  return (
    <motion.div className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white" variants={pageContainerVariants} initial="hidden" animate="visible">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-12">
          <motion.div variants={itemVariants}>
            <Tag color="blue" className="px-4 py-2 text-sm font-semibold rounded-full"><StarOutlined /> Mở khóa Premium</Tag>
          </motion.div>
          <motion.div variants={itemVariants}>
            <Title level={1} className="mt-4 !text-3xl md:!text-5xl font-extrabold text-gray-900">Mở Khóa Toàn Bộ Lộ Trình Của Bạn</Title>
          </motion.div>
          <motion.div variants={itemVariants}>
            <Paragraph className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">Nâng cấp để nhận Lộ trình cá nhân hóa, AI Coach không giới hạn và chat 1-1 với Cố vấn chuyên môn.</Paragraph>
          </motion.div>
        </div>

        {/* So sánh tính năng */}
        <motion.div variants={itemVariants}><Title level={3} className="text-center mb-8 font-bold">So Sánh Tính Năng</Title></motion.div>
        <motion.div variants={itemVariants}>
          <Card bordered={false} className="max-w-4xl mx-auto bg-gray-50 rounded-2xl shadow-sm mb-20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8">
              {/* Free column */}
              <div>
                <Title level={4} className="!text-gray-800">Cơ Bản (Free)</Title>
                <List dataSource={features} renderItem={(item) => (
                  <Tooltip title={item.tip} placement="left"><List.Item className="p-1.5 rounded-md transition-colors hover:bg-gray-200"><Text className={`text-base ${item.free ? 'text-gray-700' : 'text-gray-400 line-through'}`}>{item.free ? <CheckCircleTwoTone twoToneColor="#52c41a" className="mr-2" /> : <CloseCircleOutlined className="mr-2 text-gray-400" />}{item.name}</Text></List.Item></Tooltip>
                )} />
              </div>
              {/* Premium column */}
              <div className="border-2 border-blue-500 bg-white rounded-xl p-6 shadow-lg relative">
                <Tag color="blue" className="absolute -top-4 left-6 px-3 py-1 text-sm font-semibold rounded-full"><ThunderboltOutlined /> Premium</Tag>
                <Title level={4} className="!text-blue-600">Premium</Title>
                <List dataSource={features} renderItem={(item) => (
                  <Tooltip title={item.tip} placement="left"><List.Item className="p-1.5 rounded-md transition-colors hover:bg-blue-50"><Text className={`text-base font-medium ${item.premium ? 'text-gray-900' : 'text-gray-400'}`}><CheckCircleTwoTone twoToneColor={item.premium ? '#1890ff' : '#52c41a'} className="mr-2" />{item.name}</Text></List.Item></Tooltip>
                )} />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Danh sách Gói đăng ký */}
        <motion.div variants={itemVariants}><Title level={3} className="text-center mb-10 font-bold">Chọn Gói Của Bạn</Title></motion.div>
        <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" variants={pageContainerVariants}>
          {plans.map((plan) => (
            <motion.div key={plan.key} variants={itemVariants} whileHover={plan.popular ? popularCardHoverEffect : cardHoverEffect}>
              <Card className={`rounded-2xl transition-all duration-300 ${plan.popular ? 'border-4 border-green-500 shadow-2xl scale-[1.02]' : 'border shadow-lg'}`} bodyStyle={{ padding: '2rem' }}>
                {plan.popular && <Tag color="green" className="absolute -top-4 left-6 px-3 py-1 text-sm font-semibold rounded-full">Phổ biến nhất</Tag>}
                <Title level={3} style={{ color: plan.color }}>{plan.title}</Title>
                <Paragraph className="text-gray-600 h-12">{plan.description}</Paragraph>
                <div className="my-6">
                  <Text className="text-5xl font-extrabold text-gray-900">{plan.price}</Text>
                  <Text className="text-lg text-gray-500 ml-2">{plan.pricePer}</Text>
                </div>
                <Button type="primary" size="large" block onClick={() => handleOpenPayment(plan)} className="h-14 text-lg font-semibold rounded-lg transition-transform duration-200 ease-out hover:scale-[1.03]" style={{ backgroundColor: plan.color, borderColor: plan.color }}>
                  Chọn Gói Này
                </Button>
                <div className="text-center mt-4"><Text type="secondary" className="text-sm"><SafetyCertificateOutlined className="mr-1" /> Đảm bảo hoàn tiền trong 7 ngày.</Text></div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* --- MODAL THANH TOÁN (HỖ TRỢ VIETQR & MOMO) --- */}
      <Modal
        title={null}
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        centered
        width={480} // Rộng hơn chút để vừa QR MoMo
        maskClosable={false}
        className="rounded-2xl overflow-hidden"
      >
        <div className="text-center p-2">

          {/* STEP 1: HIỂN THỊ TABS QR */}
          {paymentStep === 'qr' && selectedPlan && (
            <Space direction="vertical" size="middle" className="w-full">
              <div>
                <Title level={4} className="!m-0">Thanh toán {selectedPlan.title}</Title>
                <Text type="secondary">Số tiền cần thanh toán:</Text> <br />
                <Text className="text-2xl font-bold text-blue-600">{selectedPlan.price}</Text>
              </div>

              {/* TABS CHUYỂN ĐỔI NGÂN HÀNG / MOMO */}
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={paymentTabs}
                centered
                className="font-medium"
              />

              <div className="bg-yellow-50 p-3 rounded-lg text-left border border-yellow-200">
                <div className="flex justify-between items-center text-sm mb-1">
                  <Text type="secondary">Nội dung chuyển khoản:</Text>
                  {/* Nút copy nội dung */}
                  <Text strong code copyable>{`EDUPATH ${currentUser?.id} ${selectedPlan.key}`}</Text>
                </div>
                <Text className="text-xs text-yellow-700 italic block mt-1">
                  ⚠️ Vui lòng giữ nguyên nội dung để hệ thống tự động kích hoạt.
                </Text>
              </div>

              <Button
                type="primary"
                size="large"
                block
                className={`h-12 font-semibold ${activeTab === 'momo' ? 'bg-pink-600 hover:!bg-pink-700' : 'bg-green-600 hover:!bg-green-700'}`}
                onClick={handleConfirmPayment}
              >
                Tôi đã {activeTab === 'momo' ? 'chuyển MoMo' : 'chuyển khoản'} xong
              </Button>
            </Space>
          )}

          {/* STEP 2: CHECKING */}
          {paymentStep === 'checking' && (
            <div className="py-12">
              <Spin size="large" />
              <Title level={4} className="mt-6">Đang kiểm tra giao dịch...</Title>
              <Text type="secondary">Vui lòng đợi trong giây lát, hệ thống đang đối soát.</Text>
            </div>
          )}

          {/* STEP 3: SUCCESS */}
          {paymentStep === 'success' && (
            <Result
              status="success"
              title="Thanh toán thành công!"
              subTitle={`Chúc mừng! Gói ${selectedPlan?.title} đã được kích hoạt.`}
              extra={[
                <Button type="primary" key="console" onClick={handleCloseModal} size="large" className="bg-green-600 h-12 px-8 font-semibold">
                  Bắt đầu sử dụng
                </Button>,
              ]}
            />
          )}

        </div>
      </Modal>
    </motion.div>
  );
};

export default PricingPage;