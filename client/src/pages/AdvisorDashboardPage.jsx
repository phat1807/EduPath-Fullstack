import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Layout, List, Avatar, Input, Button, Card, Empty, Result, Typography } from 'antd';
import { SendOutlined, UserOutlined } from '@ant-design/icons';
import { useApp } from '../context/AppContext.jsx';

const { Sider, Content } = Layout;
const { Text, Title } = Typography;

const AdvisorDashboardPage = () => {
  const { currentUser, getStudentsForAdvisor, getHumanChat, sendHumanMessage, findUser } = useApp();
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [input, setInput] = useState('');
  
  // Lấy danh sách học sinh từ Context
  const students = useMemo(() => {
    if (!currentUser) return [];
    return getStudentsForAdvisor(currentUser.id);
  }, [currentUser, getStudentsForAdvisor, state.humanChatThreads]); // Lắng nghe thay đổi

  // Lấy tin nhắn của học sinh đang chọn
  const messages = useMemo(() => {
    if (!selectedStudentId) return [];
    return getHumanChat(selectedStudentId);
  }, [selectedStudentId, getHumanChat, state.humanChatThreads]); // Lắng nghe thay đổi

  const selectedStudent = useMemo(() => {
    if (!selectedStudentId) return null;
    return findUser(selectedStudentId);
  }, [selectedStudentId, findUser]);

  const scrollContainerRef = useRef(null);

  // Tự động cuộn xuống
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  if (!currentUser || currentUser.role !== 'advisor') {
    return (
      <Card bordered={false} className="m-8">
        <Result status="403" title="Không có quyền truy cập" subTitle="Trang này chỉ dành cho Cố vấn." />
      </Card>
    );
  }

  const handleSend = () => {
    if (!input.trim() || !selectedStudentId) return;
    
    // Cố vấn gửi tin nhắn với role 'assistant'
    sendHumanMessage(selectedStudentId, 'assistant', input, {
      name: currentUser.fullName,
      avatar: currentUser.avatar,
    });
    setInput('');
  };

  return (
    <div className="h-[calc(100vh-96px)] p-4">
      <Layout className="h-full rounded-2xl shadow-xl overflow-hidden bg-white">
        
        {/* CỘT BÊN TRÁI: DANH SÁCH HỌC SINH */}
        <Sider width={300} theme="light" className="border-r border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <Title level={5} className="!mb-0">Hộp thư Cố vấn</Title>
            <Text type="secondary">{students.length} cuộc hội thoại</Text>
          </div>
          <List
            itemLayout="horizontal"
            dataSource={students}
            renderItem={(student) => (
              <List.Item
                onClick={() => setSelectedStudentId(student.id)}
                className={`!px-4 !py-3 cursor-pointer ${selectedStudentId === student.id ? 'bg-green-50' : 'hover:bg-slate-50'}`}
              >
                <List.Item.Meta
                  avatar={<Avatar src={student.avatar} icon={<UserOutlined />} />}
                  title={<Text strong>{student.fullName}</Text>}
                  description="Nhấn để xem tin nhắn..."
                />
              </List.Item>
            )}
          />
        </Sider>
        
        {/* CỘT BÊN PHẢI: KHUNG CHAT */}
        <Layout>
          {!selectedStudentId ? (
            <Content className="flex items-center justify-center h-full bg-slate-50">
              <Empty description="Chọn một học sinh để bắt đầu trò chuyện" />
            </Content>
          ) : (
            <div className="flex flex-col h-full">
              {/* Header khung chat */}
              <div className="flex-shrink-0 p-4 border-b border-slate-200 bg-white">
                <Space>
                  <Avatar src={selectedStudent?.avatar} icon={<UserOutlined />} />
                  <Title level={5} className="!mb-0">{selectedStudent?.fullName}</Title>
                </Space>
              </div>
              
              {/* Vùng tin nhắn */}
              <div 
                ref={scrollContainerRef} 
                className="flex-grow space-y-4 overflow-y-auto px-4 py-5 bg-slate-50 scroll-smooth"
              >
                <List
                  dataSource={messages}
                  renderItem={(item) => (
                    <List.Item className="!border-0 !px-0 !py-0 mb-4">
                      <div className={`flex w-full items-start gap-3 ${item.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                        
                        {/* Tin nhắn của Học sinh (role: user) */}
                        {item.role === 'user' && (
                          <Avatar src={item.sender?.avatar} size={36} icon={<UserOutlined />} className="flex-shrink-0" />
                        )}
                        
                        <div className={`flex flex-col max-w-[75%] md:max-w-[70%] ${item.role === 'user' ? 'items-start' : 'items-end'}`}>
                          <div className={`px-4 py-2 rounded-xl text-base leading-relaxed shadow-sm ${
                              item.role === 'user'
                                ? "bg-gray-100 text-slate-800 rounded-bl-lg" // Tin nhắn học sinh
                                : "bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-br-lg" // Tin nhắn cố vấn
                            }`}
                          >
                            <p className="whitespace-pre-wrap mb-0">{item.text}</p>
                          </div>
                          <span className="block text-xs text-slate-400 mt-1 px-1">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        {/* Tin nhắn của Cố vấn (role: assistant) */}
                        {item.role === 'assistant' && (
                          <Avatar src={item.sender?.avatar} size={36} icon={<UserOutlined />} className="flex-shrink-0" />
                        )}
                        
                      </div>
                    </List.Item>
                  )}
                />
              </div>
              
              {/* Vùng nhập liệu */}
              <div className="border-t border-slate-200 bg-white px-3 py-2 flex items-end gap-2">
                <Input.TextArea
                  autoSize={{ minRows: 1, maxRows: 5 }}
                  placeholder={`Trả lời ${selectedStudent?.fullName}...`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onPressEnter={(e) => {
                    if (!e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  className="flex-grow text-base"
                />
                <Button
                  type="primary"
                  shape="circle"
                  onClick={handleSend}
                  disabled={!input.trim()}
                  icon={<SendOutlined />}
                  className="!bg-green-600 hover:!bg-green-700 !shadow flex-shrink-0 flex items-center justify-center w-10 h-10"
                />
              </div>
            </div>
          )}
        </Layout>
      </Layout>
    </div>
  );
};

export default AdvisorDashboardPage;