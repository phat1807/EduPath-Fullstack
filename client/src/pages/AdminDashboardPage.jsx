import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Table, Tag, Typography, Spin, Avatar, Badge, Space, Button, Dropdown, Tooltip as AntTooltip } from 'antd';
import {
    DollarCircleOutlined,
    UserOutlined,
    CrownOutlined,
    RiseOutlined,
    BellOutlined,
    RocketOutlined,
    LogoutOutlined,
    HomeOutlined,
    TeamOutlined // 👇 Import icon Quản lý User
} from '@ant-design/icons';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import { useApp } from '../context/AppContext.jsx';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';

const { Title, Text } = Typography;

const BG_IMAGE_URL = "https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2690&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

const AdminDashboardPage = () => {
    const { currentUser, logout } = useApp();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chartData, setChartData] = useState([]);
    const navigate = useNavigate();

    // Bảo vệ Route
    if (!currentUser || currentUser.role !== 'admin') {
        return <Navigate to="/auth" replace />;
    }

    useEffect(() => {
        fetch('http://localhost:5000/api/admin/stats')
            .then(res => res.json())
            .then(data => {
                setStats(data);

                // --- LOGIC REAL-TIME: Tự động tính 6 tháng gần nhất ---
                const last6Months = [];
                for (let i = 5; i >= 0; i--) {
                    const d = new Date();
                    d.setMonth(d.getMonth() - i);
                    const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`; // VD: "12-2025"
                    const label = `T${d.getMonth() + 1}`; // VD: "T12"
                    last6Months.push({ name: label, key: key, uv: 0 });
                }

                // Map dữ liệu từ Server vào biểu đồ
                if (data.monthlyStats) {
                    data.monthlyStats.forEach(item => {
                        const foundMonth = last6Months.find(m => m.key === item.month_year);
                        if (foundMonth) {
                            foundMonth.uv = item.total;
                        }
                    });
                }
                setChartData(last6Months); // Cập nhật State
                setLoading(false);
            })
            .catch(err => console.error(err));
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleGoHome = () => {
        navigate('/');
    };

    const menuItems = [
        {
            key: 'home',
            label: <div onClick={handleGoHome} className="w-full h-full inline-block">Về trang chủ</div>,
            icon: <HomeOutlined />
        },
        {
            type: 'divider'
        },
        {
            key: 'logout',
            label: <div onClick={handleLogout} className="w-full h-full inline-block font-semibold">Đăng xuất</div>,
            icon: <LogoutOutlined />,
            danger: true
        },
    ];

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-slate-900">
            <Spin size="large" tip="Đang tải dữ liệu..." />
        </div>
    );

    const glassCardStyle = {
        background: 'rgba(25, 30, 45, 0.6)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        borderRadius: '24px',
        color: 'white',
    };

    const columns = [
        {
            title: <span className="text-gray-300">Khách hàng</span>,
            dataIndex: 'username',
            key: 'username',
            render: (text, record) => (
                <Space>
                    <Avatar style={{ backgroundColor: '#f56a00', border: '2px solid rgba(255,255,255,0.2)' }}>{text[0]?.toUpperCase()}</Avatar>
                    <div>
                        <div className="font-semibold text-white">{text}</div>
                        <div className="text-xs text-gray-400">{record.email}</div>
                    </div>
                </Space>
            ),
        },
        {
            title: <span className="text-gray-300">Gói đăng ký</span>,
            dataIndex: 'plan_name',
            key: 'plan',
            render: (plan) => {
                let color = 'rgba(59, 130, 246, 0.8)';
                let label = plan.toUpperCase();
                if (plan === 'year') { color = 'rgba(245, 158, 11, 0.9)'; label = 'YEAR (VIP)'; }
                if (plan === 'six_month') { color = 'rgba(139, 92, 246, 0.8)'; label = '6 MONTHS'; }
                return <Tag color={color} className="font-bold rounded-full px-3 border-0 shadow-sm" style={{ backdropFilter: 'blur(4px)' }}>{label}</Tag>;
            }
        },
        {
            title: <span className="text-gray-300">Số tiền</span>,
            dataIndex: 'amount',
            key: 'amount',
            render: (val) => <span className="font-mono text-emerald-400 font-bold">+{val.toLocaleString()} đ</span>
        },
        {
            title: <span className="text-gray-300">Phương thức</span>,
            dataIndex: 'payment_method',
            key: 'method',
            render: (val) => val === 'momo'
                ? <Tag color="rgba(236, 72, 153, 0.8)" className="rounded-md border-0">MOMO</Tag>
                : <Tag color="rgba(14, 165, 233, 0.8)" className="rounded-md border-0">BANK</Tag>
        },
        {
            title: <span className="text-gray-300">Thời gian</span>,
            dataIndex: 'created_at',
            key: 'date',
            render: (val) => <span className="text-gray-400">{new Date(val).toLocaleDateString('vi-VN')}</span>
        },
    ];

    const StatCard = ({ title, value, prefix, colorStart, colorEnd, suffix = "" }) => (
        <motion.div
            whileHover={{ scale: 1.03, translateY: -5 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, type: 'spring', stiffness: 200 }}
        >
            <Card bordered={false} style={glassCardStyle} bodyStyle={{ padding: '24px' }} className="h-full overflow-hidden relative group">
                <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20 blur-3xl bg-gradient-to-br ${colorStart} ${colorEnd} group-hover:opacity-30 transition-opacity duration-500`}></div>
                <div className="flex items-center gap-5 relative z-10">
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${colorStart} ${colorEnd} text-white text-3xl shadow-lg shadow-black/20`}>
                        {prefix}
                    </div>
                    <div>
                        <div className="text-gray-300 font-medium text-base mb-1">{title}</div>
                        <div className="text-4xl font-extrabold text-white tracking-tight">
                            <CountUp end={value} duration={2.5} separator="," />
                            <span className="text-xl ml-1 text-gray-400 font-semibold">{suffix}</span>
                        </div>
                    </div>
                </div>
            </Card>
        </motion.div>
    );

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-slate-800/90 backdrop-blur-md p-4 rounded-xl shadow-xl border border-slate-700/50">
                    <p className="font-bold text-gray-200 mb-2">{`Tháng ${label}`}</p>
                    <p className="text-indigo-400 font-semibold text-lg">
                        {`Doanh thu: ${payload[0].value.toLocaleString()} đ`}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="min-h-screen relative overflow-hidden font-sans text-white">
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: `url(${BG_IMAGE_URL})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'blur(8px) brightness(0.4) saturate(1.2)',
                    transform: 'scale(1.1)'
                }}
            />

            <div className="relative z-10 flex flex-col h-full">
                {/* HEADER */}
                <div className="px-6 md:px-10 py-5 flex items-center justify-between border-b border-white/10 bg-gradient-to-b from-black/40 to-transparent">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                            <RocketOutlined className="text-white text-xl" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300">EduPath</span>
                    </div>

                    <div className="flex items-center gap-4">

                        {/* 👇 NÚT QUẢN LÝ USER (MỚI) */}
                        <AntTooltip title="Quản lý người dùng">
                            <Button
                                type="text"
                                icon={<TeamOutlined className="text-xl text-emerald-400" />}
                                className="hover:!bg-white/10 text-gray-300 font-medium flex items-center"
                                onClick={() => navigate('/admin/users')}
                            >
                                Users
                            </Button>
                        </AntTooltip>

                        <Button type="text" shape="circle" icon={<BellOutlined className="text-xl text-gray-300" />} className="hover:!bg-white/10" />

                        <Dropdown menu={{ items: menuItems }} placement="bottomRight" arrow>
                            <div className="flex items-center gap-3 cursor-pointer p-1.5 pr-4 rounded-full hover:bg-white/10 transition border border-transparent hover:border-white/10">
                                <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=AdminVIP" className="border-2 border-emerald-500" />
                                <div className="hidden md:block text-right">
                                    <div className="text-sm font-semibold leading-none text-white">{currentUser.username}</div>
                                    <div className="text-xs text-emerald-400 font-medium">Super Admin</div>
                                </div>
                            </div>
                        </Dropdown>
                    </div>
                </div>

                {/* CONTENT */}
                <div className="p-6 md:p-10 max-w-7xl mx-auto w-full space-y-10 overflow-y-auto custom-scrollbar">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
                            <Title level={2} className="!mb-1 !text-white tracking-tight drop-shadow-md">Dashboard Quản Trị</Title>
                            <Text className="text-lg text-gray-300">Cập nhật số liệu kinh doanh thời gian thực</Text>
                        </motion.div>
                    </div>

                    <Row gutter={[24, 24]}>
                        <Col xs={24} md={8}>
                            <StatCard title="Tổng Doanh Thu" value={stats.totalRevenue} suffix="₫" prefix={<DollarCircleOutlined />} colorStart="from-emerald-500" colorEnd="to-teal-600" />
                        </Col>
                        <Col xs={24} md={8}>
                            {/* 👇 Đổi label thành Tổng Học Sinh */}
                            <StatCard title="Tổng Học Sinh" value={stats.totalUsers} prefix={<UserOutlined />} colorStart="from-blue-500" colorEnd="to-indigo-600" />
                        </Col>
                        <Col xs={24} md={8}>
                            <StatCard title="Thành Viên Premium" value={stats.totalPremium} prefix={<CrownOutlined />} colorStart="from-amber-500" colorEnd="to-orange-600" />
                        </Col>
                    </Row>

                    <Row gutter={[24, 24]}>
                        <Col xs={24} lg={16}>
                            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="h-full">
                                <Card style={glassCardStyle} title={<div className="flex items-center gap-3 text-white"><RiseOutlined className="text-indigo-400 text-xl" /> <span className="font-bold text-lg">Phân Tích Tăng Trưởng</span></div>} bordered={false} className="h-full">
                                    <div style={{ height: 380, width: '100%' }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                                                <defs>
                                                    <linearGradient id="colorUvDark" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.9} />
                                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.2} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontWeight: 500 }} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontWeight: 500 }} tickFormatter={(value) => `${value / 1000000}M`} />
                                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                                <Bar
                                                    dataKey="uv"
                                                    fill="url(#colorUvDark)"
                                                    radius={[8, 8, 0, 0]}
                                                    barSize={45}
                                                    animationDuration={1500}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </Card>
                            </motion.div>
                        </Col>

                        <Col xs={24} lg={8}>
                            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="h-full">
                                <Card style={glassCardStyle} title={<span className="font-bold text-lg text-white">Giao dịch gần đây</span>} bordered={false} className="h-full" bodyStyle={{ padding: '12px' }}>
                                    <Table dataSource={stats.recentPayments} columns={columns} pagination={false} size="middle" rowKey="id" scroll={{ x: 'max-content' }} className="dark-glass-table" />
                                </Card>
                            </motion.div>
                        </Col>
                    </Row>
                </div>
            </div>

            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .dark-glass-table .ant-table { background: transparent !important; color: white; }
        .dark-glass-table .ant-table-thead > tr > th { background: rgba(255, 255, 255, 0.05) !important; border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important; color: #d1d5db !important; font-weight: 600; }
        .dark-glass-table .ant-table-tbody > tr > td { border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important; }
        .dark-glass-table .ant-table-tbody > tr:hover > td { background: rgba(255, 255, 255, 0.1) !important; }
        .dark-glass-table .ant-empty-description { color: rgba(255, 255, 255, 0.5); }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: rgba(25, 30, 45, 1); }
        ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 4px; }
      `}</style>
        </div>
    );
};

export default AdminDashboardPage;