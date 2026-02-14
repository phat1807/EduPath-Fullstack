import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, message, Card, Typography } from 'antd';
import { CheckCircleOutlined, StopOutlined, TeamOutlined } from '@ant-design/icons';
import { useApp } from '../context/AppContext.jsx';
import { Navigate, useNavigate } from 'react-router-dom';

const { Title } = Typography;

const AdminUsersPage = () => {
    const { currentUser } = useApp();
    const [users, setUsers] = useState([]);
    const navigate = useNavigate();

    // Chỉ cho phép truy cập nếu là Admin và ĐÃ CÓ TOKEN (trường hợp này là Super Admin)
    if (!currentUser || currentUser.role !== 'admin') return <Navigate to="/auth" replace />;

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = () => {
        fetch('http://localhost:5000/api/admin/users')
            .then(res => res.json())
            .then(data => setUsers(data));
    };

    const handleGrant = (userId) => {
        fetch('http://localhost:5000/api/admin/grant-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId })
        })
            .then(res => res.json())
            .then(data => {
                message.success(data.message);
                fetchUsers(); // Load lại bảng
            });
    };

    const handleRevoke = (userId) => {
        fetch('http://localhost:5000/api/admin/revoke-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId })
        })
            .then(res => res.json())
            .then(data => {
                message.warning(data.message);
                fetchUsers();
            });
    };

    const columns = [
        { title: 'Tên', dataIndex: 'username', key: 'username' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        {
            title: 'Vai trò',
            dataIndex: 'role',
            key: 'role',
            render: (role) => <Tag color={role === 'admin' ? 'red' : 'blue'}>{role.toUpperCase()}</Tag>
        },
        {
            title: 'Trạng thái',
            dataIndex: 'access_token',
            key: 'status',
            render: (token) => token ? <Tag color="success">ĐÃ CẤP QUYỀN</Tag> : <Tag color="default">CHƯA CẤP</Tag>
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <>
                    {!record.access_token ? (
                        <Button type="primary" size="small" icon={<CheckCircleOutlined />} onClick={() => handleGrant(record.id)}>
                            Cấp quyền
                        </Button>
                    ) : (
                        <Button danger size="small" icon={<StopOutlined />} onClick={() => handleRevoke(record.id)}>
                            Thu hồi
                        </Button>
                    )}
                </>
            )
        }
    ];

    return (
        <div className="min-h-screen bg-slate-900 p-10 font-sans text-white">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex justify-between items-center">
                    <Title level={2} className="!text-white !mb-0"><TeamOutlined /> Quản Lý Truy Cập</Title>
                    <Button onClick={() => navigate('/admin')}>Quay lại Dashboard</Button>
                </div>
                <Card bordered={false} style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <Table
                        dataSource={users}
                        columns={columns}
                        rowKey="id"
                        className="dark-glass-table" // Dùng lại CSS cũ của bạn
                        pagination={{ pageSize: 5 }}
                    />
                </Card>
            </div>
            <style>{`
        .dark-glass-table .ant-table { background: transparent !important; color: white; }
        .dark-glass-table .ant-table-thead > tr > th { background: rgba(0,0,0,0.3) !important; color: white !important; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .dark-glass-table .ant-table-tbody > tr > td { border-bottom: 1px solid rgba(255,255,255,0.1) !important; color: white; }
        .dark-glass-table .ant-table-tbody > tr:hover > td { background: rgba(255, 255, 255, 0.1) !important; }
      `}</style>
        </div>
    );
};

export default AdminUsersPage;