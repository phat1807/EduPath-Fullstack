import React, { useEffect } from 'react';
import {
  Layout,
  Modal,
  Form,
  Input,
  Button as AntButton,
  Space as AntSpace,
  Typography as AntTypography,
} from 'antd';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import './App.css';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import { useApp } from './context/AppContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import ChatDemoPage from './pages/ChatDemoPage.jsx';
import AiChatPage from './pages/AiChatPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import ParentDashboard from './pages/ParentDashboard.jsx';
import ReportPrintPage from './pages/ReportPrintPage.jsx';
import RoadmapPage from './pages/RoadmapPage.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import TakeTestPage from './pages/TakeTestPage.jsx';
import TestResultPage from './pages/TestResultPage.jsx';
import UniversitiesPage from './pages/UniversitiesPage.jsx';
import { MailOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';

// Static pages
import FaqPage from './pages/FaqPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import TermsOfServicePage from './pages/TermsOfServicePage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import PricingPage from './pages/PricingPage.jsx';

// Custom new page
import CustomRoadmapPage from './pages/CustomRoadmapPage.jsx';

// --- IMPORT TRANG ADMIN ---
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx'; // ✅ Đã import trang Quản lý User

const { Content } = Layout;
const { Title: AntTitle, Paragraph: AntParagraph } = AntTypography;

// ==================================================
// 🧭 ScrollToTop Component
// ==================================================
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

// ==================================================
// 🔐 ProtectedRoute
// ==================================================
const ProtectedRoute = ({ allowedRoles, children }) => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // Nếu là admin mà vào trang student/parent thì cho vào admin dashboard
    if (currentUser.role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};

// ==================================================
// 🧩 MainLayout (Header + Footer + Modal Liên hệ)
// ==================================================
const MainLayout = () => {
  const { isContactModalOpen, closeContactModal } = useApp();
  const [form] = Form.useForm();

  const onFinishContact = (values) => {
    console.log('Contact form submitted: ', values);
    console.log('Tin nhắn của bạn đã được gửi (demo)!');
    form.resetFields();
    closeContactModal();
  };

  return (
    <Layout className="min-h-screen bg-white">
      <Header />
      <Content>
        <Outlet />
      </Content>
      <Footer />

      {/* Modal Liên hệ */}
      <Modal
        title={
          <AntTitle
            level={3}
            className="!text-2xl !font-bold !text-gray-900 !mb-1 text-center"
          >
            Kết nối với EduPath
          </AntTitle>
        }
        open={isContactModalOpen}
        onCancel={closeContactModal}
        footer={null}
        centered
        width={600}
      >
        <AntParagraph className="!text-base !text-gray-600 text-center mb-8">
          Để lại thông tin để nhận tư vấn hoặc giải đáp thắc mắc về lộ trình học
          tập và hướng nghiệp.
        </AntParagraph>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinishContact}
          requiredMark={false}
          className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1"
        >
          <Form.Item
            name="fullName"
            label="Họ và tên"
            rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
          >
            <Input
              size="large"
              placeholder="Nguyễn Văn A"
              prefix={<UserOutlined className="text-gray-400" />}
              className="h-12 rounded-lg"
            />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Số điện thoại"
            rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
          >
            <Input
              size="large"
              placeholder="09xxxxxxxx"
              prefix={<PhoneOutlined className="text-gray-400" />}
              className="h-12 rounded-lg"
            />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ type: 'email', message: 'Email không hợp lệ' }]}
            className="md:col-span-2"
          >
            <Input
              size="large"
              placeholder="email@example.com"
              prefix={<MailOutlined className="text-gray-400" />}
              className="h-12 rounded-lg"
            />
          </Form.Item>
          <Form.Item name="message" label="Lời nhắn" className="md:col-span-2">
            <Input.TextArea
              rows={3}
              placeholder="Nội dung bạn muốn trao đổi..."
              className="rounded-lg"
            />
          </Form.Item>
          <Form.Item className="md:col-span-2 mt-4 text-center">
            <AntButton
              type="primary"
              htmlType="submit"
              size="large"
              className="h-12 px-10 text-base bg-green-600 text-white border-none hover:!bg-green-700 rounded-lg font-semibold"
            >
              Gửi thông tin
            </AntButton>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

// ==================================================
// 🚀 Main App Component
// ==================================================
const App = () => (
  <>
    {/* 🧭 Cuộn lên đầu khi đổi route */}
    <ScrollToTop />

    <Routes>
      {/* 👇👇👇 NHÓM 1: CÁC TRANG CÓ HEADER/FOOTER (MainLayout) 👇👇👇 */}
      <Route element={<MainLayout />}>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />

        {/* Shared Protected Routes */}
        <Route
          path="/pricing"
          element={
            <ProtectedRoute allowedRoles={['student', 'parent']}>
              <PricingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/universities"
          element={
            <ProtectedRoute allowedRoles={['student', 'parent']}>
              <UniversitiesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-coach"
          element={
            <ProtectedRoute allowedRoles={['student', 'parent', 'advisor']}>
              <AiChatPage />
            </ProtectedRoute>
          }
        />

        {/* Student Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/take-test"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <TakeTestPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/test-result"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <TestResultPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/roadmap"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <RoadmapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/custom-roadmap"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <CustomRoadmapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Parent Routes */}
        <Route
          path="/parent"
          element={
            <ProtectedRoute allowedRoles={['parent']}>
              <ParentDashboard />
            </ProtectedRoute>
          }
        />

        {/* Demo / Other Routes */}
        <Route
          path="/chat"
          element={
            <ProtectedRoute allowedRoles={['student', 'parent', 'advisor']}>
              <ChatDemoPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 👇👇👇 NHÓM 2: TRANG ADMIN RIÊNG BIỆT (KHÔNG CÓ MainLayout) 👇👇👇 */}

      {/* 2.1 Trang Dashboard Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      {/* 2.2 Trang Quản lý User (Cấp quyền Admin) - ĐÃ THÊM MỚI */}
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />

      {/* Outside Layout */}
      <Route path="/report" element={<ReportPrintPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </>
);

export default App;