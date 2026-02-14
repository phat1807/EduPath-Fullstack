import { Layout, Button, Space, Typography, Dropdown, Avatar } from 'antd';
import {
  CompassOutlined,
  ExperimentOutlined,
  HomeOutlined,
  RobotOutlined,
  RocketOutlined,
  TeamOutlined,
  UserOutlined,
  LogoutOutlined,
  StarFilled,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const { Text } = Typography;

const badgePalette = {
  student: { label: 'Học sinh', icon: <RocketOutlined />, color: 'green' },
  parent: { label: 'Phụ huynh', icon: <TeamOutlined />, color: 'blue' },
  advisor: { label: 'Cố vấn', icon: <ExperimentOutlined />, color: 'purple' },
};

const Header = () => {
  const { currentUser, logOut } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Logic navLinks giữ nguyên
  const navLinks = currentUser
    ? currentUser.role === 'student'
      ? [
        { to: '/student', icon: <HomeOutlined />, label: 'Bảng tin' },
        { to: '/take-test', icon: <ExperimentOutlined />, label: 'Bài test' },
        { to: '/universities', icon: <CompassOutlined />, label: 'Trường học' },
        { to: '/roadmap', icon: <RocketOutlined />, label: 'Lộ trình' },
        { to: '/ai-coach', icon: <RobotOutlined />, label: 'AI Coach' },
      ]
      : currentUser.role === 'parent'
        ? [
          { to: '/parent', icon: <HomeOutlined />, label: 'Bảng PH' },
          { to: '/universities', icon: <CompassOutlined />, label: 'Trường học' },
          { to: '/ai-coach', icon: <RobotOutlined />, label: 'AI Coach' },
        ]
        : [
          { to: '/ai-coach', icon: <RobotOutlined />, label: 'AI Coach' },
          { to: '/universities', icon: <CompassOutlined />, label: 'Trường học' },
        ]
    : [
      { to: '/', icon: <HomeOutlined />, label: 'Trang chủ' },
      { to: '/take-test', icon: <ExperimentOutlined />, label: 'Làm thử' },
      { to: '/ai-coach', icon: <RobotOutlined />, label: 'AI Coach' },
    ];

  const primaryCta = currentUser
    ? currentUser.role === 'student'
      ? { label: 'Vào trang HS', action: () => navigate('/student') }
      : currentUser.role === 'parent'
        ? { label: 'Vào trang PH', action: () => navigate('/parent') }
        : { label: 'Phòng cố vấn', action: () => navigate('/ai-coach') }
    : { label: 'Bắt đầu ngay', action: () => navigate('/auth?role=student') };

  const badge = currentUser ? badgePalette[currentUser.role] : null;

  // --- SỬA Ở ĐÂY: Bỏ điều kiện check 'subscription.tier' để nút hiện ra ngay ---
  // Chỉ cần là Học sinh hoặc Phụ huynh là hiện nút Nâng cấp
  const isFreeTier = currentUser && (currentUser.role === 'student' || currentUser.role === 'parent');

  // Menu dropdown cho user
  const menuItems = [
    {
      key: 'info',
      label: (
        <div className="py-1 min-w-[150px]">
          <Text strong className="block text-gray-800">{currentUser?.displayName || 'Người dùng'}</Text>
          {currentUser?.email && (
            <Text type="secondary" className="block text-xs text-gray-500">{currentUser.email}</Text>
          )}
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    {
      key: 'profile',
      label: 'Trang cá nhân',
      icon: <UserOutlined />,
    },
    {
      key: 'logout',
      label: 'Đăng xuất',
      icon: <LogoutOutlined />,
      danger: true,
    },
  ];

  const handleMenuClick = ({ key }) => {
    if (key === 'logout') {
      logOut();
    } else if (key === 'profile') {
      navigate(
        currentUser.role === 'student'
          ? '/student'
          : currentUser.role === 'parent'
            ? '/parent'
            : '/ai-coach'
      );
    }
  };

  return (
    <Layout.Header className="sticky top-0 z-50 border-b border-gray-100 bg-white h-20 flex items-center shadow-sm px-0">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-6 h-full">
        {/* Logo */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-3 group"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
            <RocketOutlined className="text-lg" />
          </span>
          <span className="font-bold text-xl text-gray-800 group-hover:text-green-600 transition-colors">EduPath</span>
        </button>

        {/* Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.to;
            return (
              <Link key={link.to} to={link.to}>
                <Button
                  type="text"
                  icon={link.icon}
                  className={`px-4 rounded-full h-10 text-sm font-medium transition-all ${isActive
                    ? 'text-green-700 bg-green-50'
                    : 'text-gray-500 hover:text-green-600 hover:bg-gray-50'
                    }`}
                >
                  {link.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* User / Action Section */}
        <Space size="small" className="items-center">

          {/* Badge Vai trò */}
          {badge && (
            <span className={`hidden lg:flex items-center gap-1.5 rounded-full bg-${badge.color}-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-${badge.color}-600 border border-${badge.color}-100`}>
              {badge.label}
            </span>
          )}

          {/* --- NÚT PREMIUM --- */}
          {isFreeTier && (
            <Button
              type="primary"
              icon={<StarFilled className="text-yellow-300" />}
              onClick={() => navigate('/pricing')}
              className="h-10 px-5 rounded-full font-semibold border-none shadow-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              Nâng cấp Premium
            </Button>
          )}

          {currentUser ? (
            <Dropdown
              menu={{ items: menuItems, onClick: handleMenuClick }}
              trigger={['click']}
              placement="bottomRight"
              arrow
            >
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-gray-100 bg-white hover:border-green-200 transition-colors cursor-pointer ml-2"
              >
                <Avatar
                  src={currentUser.avatarUrl}
                  icon={<UserOutlined className="text-gray-400" />}
                  size={34}
                  className="bg-transparent"
                />
              </button>
            </Dropdown>
          ) : (
            // Guest Buttons
            <Space size="small">
              <Button type="text" onClick={() => navigate('/auth')}>
                Đăng nhập
              </Button>
              <Button type="primary" onClick={primaryCta.action} className="bg-green-600 hover:bg-green-700">
                {primaryCta.label}
              </Button>
            </Space>
          )}
        </Space>
      </div>
    </Layout.Header>
  );
};

export default Header;