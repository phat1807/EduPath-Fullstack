// src/components/Footer.jsx
import { Layout, Space, Typography, Divider, Button } from 'antd';
import { MailOutlined, PhoneOutlined, EnvironmentOutlined, FacebookOutlined, InstagramOutlined, YoutubeOutlined, RocketOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom'; // Keep this import
import { useApp } from '../context/AppContext.jsx';

const { Title, Text, Link: AntLink } = Typography; // Keep AntLink for external/social links

const Footer = () => {
  const { openContactModal } = useApp();

  return (
    <Layout.Footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="mx-auto w-full max-w-6xl px-4">
        {/* Top section with columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">

          {/* Column 1: Logo and description */}
          <div className="col-span-2 md:col-span-1">
             <Space direction="vertical" size="middle">
                <Link to="/" className="flex items-center gap-2 group mb-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-green-600 text-white transition-colors">
                      <RocketOutlined className="text-xl"/>
                  </span>
                  <span className="font-semibold text-xl text-white group-hover:text-green-400 transition-colors">EduPath</span>
                </Link>
                <Text className="text-sm text-gray-400">
                  Nền tảng hướng nghiệp thông minh, đồng hành cùng học sinh Việt Nam khám phá tiềm năng và định hướng tương lai.
                </Text>
                <Space size="middle" className="mt-2">
                  {/* Use AntLink for external social media links */}
                  <AntLink href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white text-lg"><FacebookOutlined /></AntLink>
                  <AntLink href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white text-lg"><InstagramOutlined /></AntLink>
                  <AntLink href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white text-lg"><YoutubeOutlined /></AntLink>
                </Space>
             </Space>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <Title level={5} className="!text-white !font-semibold !mb-4 uppercase tracking-wider text-sm">Liên kết nhanh</Title>
            <Space direction="vertical" size="small">
              {/* Use Link for internal navigation */}
              <Link to="/" className="text-gray-300 hover:text-white text-sm">Trang chủ</Link>
              {/* *** ĐÃ SỬA: Link đến /take-test *** */}
              <Link to="/take-test" className="text-gray-300 hover:text-white text-sm">Làm test</Link>
              <Link to="/universities" className="text-gray-300 hover:text-white text-sm">Tìm trường</Link>
              <Link to="/ai-coach" className="text-gray-300 hover:text-white text-sm">AI Coach</Link>
            </Space>
          </div>

          {/* Column 3: Support */}
          <div>
             <Title level={5} className="!text-white !font-semibold !mb-4 uppercase tracking-wider text-sm">Hỗ trợ</Title>
             <Space direction="vertical" size="small">
               <Link to="/faq" className="text-gray-300 hover:text-white text-sm">Câu hỏi thường gặp</Link>
               <Link to="/privacy-policy" className="text-gray-300 hover:text-white text-sm">Chính sách bảo mật</Link>
               <Link to="/terms-of-service" className="text-gray-300 hover:text-white text-sm">Điều khoản sử dụng</Link>
               <Button
                 type="link"
                 onClick={openContactModal} // This correctly opens the modal
                 className="!p-0 !h-auto text-gray-300 hover:!text-white text-left !text-sm"
                 style={{ lineHeight: 'inherit' }} // Match text link style
               >
                 Liên hệ tư vấn
               </Button>
             </Space>
          </div>

          {/* Column 4: Contact Info */}
          <div>
             <Title level={5} className="!text-white !font-semibold !mb-4 uppercase tracking-wider text-sm">Liên hệ</Title>
             <Space direction="vertical" size="small">
                <Space align="start" size="small">
                  <EnvironmentOutlined className="mt-1 text-gray-400"/>
                  <Text className="text-gray-300 text-sm">TP. Hồ Chí Minh, Việt Nam</Text>
                </Space>
                <Space align="start" size="small">
                  <PhoneOutlined className="mt-1 text-gray-400"/>
                  {/* Use AntLink or <a> for tel links */}
                  <AntLink href="tel:19001234" className="text-gray-300 hover:text-white text-sm">1900 1234</AntLink>
                </Space>
                  <Space align="start" size="small">
                  <MailOutlined className="mt-1 text-gray-400"/>
                   {/* Use AntLink or <a> for mailto links */}
                  <AntLink href="mailto:support@edupath.vn" className="text-gray-300 hover:text-white text-sm">support@edupath.vn</AntLink>
                </Space>
             </Space>
          </div>

        </div>

        {/* Bottom section: Copyright */}
        <Divider className="!border-gray-700" />
        <div className="text-center text-xs text-gray-500 mt-8">
          © {new Date().getFullYear()} EduPath. All rights reserved.
        </div>
      </div>
    </Layout.Footer>
  );
};

export default Footer;