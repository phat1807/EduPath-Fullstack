import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Avatar,
    Button,
    Card,
    Input,
    List,
    Space,
    Tag,
    Empty,
    Typography,
    message as antdMessage,
    Spin,
    Tabs,
    Layout,
    Result,
} from "antd";
import {
    RobotOutlined,
    ThunderboltOutlined,
    SendOutlined,
    DeleteOutlined,
    UserOutlined,
    CommentOutlined,
} from "@ant-design/icons";
import { useApp } from "../context/AppContext.jsx";

// <<< GỌI HÀM THẬT TỪ FILE SERVICE >>>
import { askChatGPT } from "../services/openaiService.js";

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;
const { Sider, Content } = Layout;

// ===================================================================
//
//              COMPONENT CON 1: GIAO DIỆN HỌC SINH
//
// ===================================================================

const assistantIntro = {
    name: "AI Coach EduPath",
    avatar: "https://api.dicebear.com/9.x/bottts/svg?seed=EduPathAI&backgroundColor=76e0c2,c0aede,d1d4f9",
    message:
        "Xin chào 👋 Mình là AI Coach của EduPath! Mình có thể giúp bạn chọn ngành học, khám phá điểm mạnh và định hướng tương lai. Hãy hỏi bất cứ điều gì nhé!",
};

const FAKE_ADVISOR_INFO = {
    id: "advisor-01",
    fullName: "ThS. Trần Văn B",
    avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=AdvisorTranVanB",
    title: "Chuyên gia Hướng nghiệp (10+ năm KN)",
    message:
        "Chào em, thầy là Trần Văn B, Cố vấn Hướng nghiệp của EduPath. Em có bất kỳ thắc mắc nào về lộ trình hoặc cần tư vấn 1-1, hãy nhắn cho thầy nhé. Thầy sẽ trả lời trong giờ hành chính.",
};

const staticPrompts = [
    "Điểm chuẩn ngành Khoa học Máy tính?",
    "Làm sao để cân bằng học tập và ngoại khóa?",
];

const StudentChatView = () => {
    const { currentUser, findProfile, getHumanChat, sendHumanMessage, state } = useApp();
    const profile = currentUser ? findProfile(currentUser.id) : null;

    const [activeTab, setActiveTab] = useState("ai");
    const [aiMessages, setAiMessages] = useState([
        {
            id: "welcome-ai",
            role: "assistant",
            text: assistantIntro.message,
            timestamp: new Date().toISOString(),
        },
    ]);

    const [input, setInput] = useState("");
    const [aiLoading, setAiLoading] = useState(false);
    const scrollContainerRef = useRef(null);

    // Đọc tin nhắn Cố vấn từ Context
    const humanMessages = useMemo(() => {
        if (!currentUser) return [];
        // Lắng nghe `state.humanChatThreads` để tự động re-render
        return getHumanChat(currentUser.id);
    }, [currentUser, getHumanChat, state.humanChatThreads]);

    // Sửa lỗi cuộn
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (container) {
            const messages = activeTab === 'ai' ? aiMessages : humanMessages;
            const isNewMessage = messages.length > 1;
            container.scrollTo({
                top: container.scrollHeight,
                behavior: isNewMessage ? "smooth" : "auto",
            });
        }
    }, [aiMessages, humanMessages, aiLoading, activeTab]);

    // Logic tạo prompt từ lộ trình
    const roadmapPrompts = useMemo(() => {
        if (!profile?.roadmap?.length) return [];
        const activeSteps = profile.roadmap
            .filter(step => step.status === 'todo' || step.status === 'doing')
            .slice(0, 3);
        return activeSteps.map(step => `Hỏi về: "${step.title}"`);
    }, [profile]);

    const allQuickPrompts = [...roadmapPrompts, ...staticPrompts];

    // Logic hiển thị tin nhắn
    const displayMessages = useMemo(() => {
        const messages = activeTab === 'ai' ? aiMessages : humanMessages;
        return messages.map((item) => ({
            ...item,
            timeLabel: new Date(item.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
        }));
    }, [aiMessages, humanMessages, activeTab]);

    // Gửi tin nhắn AI
    const pushAiMessage = (role, text) => {
        setAiMessages((prev) => [
            ...prev,
            { id: `${role}-${Date.now()}`, role, text, timestamp: new Date().toISOString() },
        ]);
    };

    // Xóa chat
    const clearChat = () => {
        if (activeTab === 'ai') {
            setAiMessages([
                { id: "welcome-reset-ai", role: "assistant", text: assistantIntro.message, timestamp: new Date().toISOString() },
            ]);
            antdMessage.success("Đã xóa lịch sử chat AI.");
        } else {
            antdMessage.warn("Tính năng xóa chat cố vấn đang phát triển.");
            // (Trong tương lai, bạn sẽ gọi hàm context `clearHumanChat(currentUser.id)`)
        }
    };

    // Gửi tin nhắn AI
    const handleSendAi = async (content) => {
        const text = content?.trim();
        if (!text || aiLoading) return;
        pushAiMessage("user", text);
        setInput("");
        setAiLoading(true);
        try {
            const reply = await askChatGPT(text);
            pushAiMessage("assistant", reply);
        } catch (err) {
            console.error("Error calling AI service:", err);
            antdMessage.error("AI đang gặp sự cố, vui lòng thử lại sau.");
            pushAiMessage("assistant", "⚠️ Xin lỗi, mình đang gặp chút trục trặc kỹ thuật. Bạn vui lòng thử lại sau giây lát nhé!");
        } finally {
            setAiLoading(false);
        }
    };

    // Gửi tin nhắn (chung)
    const handleSend = (content) => {
        const text = content?.trim();
        if (!text) return;

        if (activeTab === 'ai') {
            handleSendAi(text);
        } else {
            // Gọi hàm context
            sendHumanMessage(currentUser.id, 'user', text, {
                name: currentUser.fullName,
                avatar: currentUser.avatar,
            });
            setInput("");
        }
    };

    // Render header
    const renderChatHeader = () => {
        if (activeTab === 'ai') {
            return (
                <Card
                    bordered={false}
                    className="shadow-sm rounded-xl border border-t-4 border-t-green-600 border-slate-100 bg-white flex-shrink-0"
                    bodyStyle={{ padding: "1rem 1.5rem" }}
                >
                    <div className="flex justify-between items-start mb-3">
                        <Space align="start" size="middle">
                            <Avatar src={assistantIntro.avatar} size={48} icon={<RobotOutlined />} className="mt-1" />
                            <div>
                                <Title level={5} className="!font-semibold !text-slate-800 !mb-0">{assistantIntro.name}</Title>
                                <Text type="secondary" className="text-sm">EduPath AI Coach (GPT-4o-mini)</Text>
                            </div>
                        </Space>
                        <Tag color="cyan" className="rounded-full mt-1">GPT-4o-mini</Tag>
                    </div>
                    <Paragraph className="!text-base !text-slate-600 !mb-3">
                        AI chỉ mang tính gợi ý — hãy tham khảo thêm ý kiến thật trước khi ra quyết định nhé 🌱
                    </Paragraph>
                    <Space wrap size={[8, 8]}>
                        {allQuickPrompts.map((prompt) => (
                            <Button
                                key={prompt}
                                type="text"
                                size="small"
                                icon={<ThunderboltOutlined />}
                                className="!text-sm !rounded-full !bg-green-50 !text-green-700 hover:!bg-green-100 !border-green-100"
                                onClick={() => handleSend(prompt)}
                            >
                                {prompt}
                            </Button>
                        ))}
                    </Space>
                </Card>
            );
        }

        // Header Cố vấn
        return (
            <Card
                bordered={false}
                className="shadow-sm rounded-xl border border-t-4 border-t-blue-600 border-slate-100 bg-white flex-shrink-0"
                bodyStyle={{ padding: "1rem 1.5rem" }}
            >
                <div className="flex justify-between items-start mb-3">
                    <Space align="start" size="middle">
                        <Avatar src={FAKE_ADVISOR_INFO.avatar} size={48} icon={<UserOutlined />} className="mt-1" />
                        <div>
                            <Title level={5} className="!font-semibold !text-slate-800 !mb-0">{FAKE_ADVISOR_INFO.fullName}</Title>
                            <Text type="secondary" className="text-sm">{FAKE_ADVISOR_INFO.title}</Text>
                        </div>
                    </Space>
                    <Tag color="blue" className="rounded-full mt-1">Cố vấn</Tag>
                </div>
                <Paragraph className="!text-base !text-slate-600 !mb-0">
                    Trò chuyện 1-1 với Chuyên gia. Thầy/cô sẽ phản hồi trong giờ hành chính.
                </Paragraph>
            </Card>
        );
    };

    // Giao diện chính của Học sinh
    return (
        <div className="h-[calc(100vh-96px)] w-full flex flex-col bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 gap-4">
            <Tabs activeKey={activeTab} onChange={setActiveTab} className="flex-shrink-0 -mb-4 custom-chat-tabs">
                <TabPane
                    tab={<span className="flex items-center gap-2"><RobotOutlined /> AI Coach</span>}
                    key="ai"
                />
                <TabPane
                    tab={<span className="flex items-center gap-2"><CommentOutlined /> Cố vấn Chuyên môn</span>}
                    key="human"
                />
            </Tabs>

            {renderChatHeader()}

            <Card
                bordered={false}
                className="shadow-xl rounded-xl bg-white flex-grow flex flex-col overflow-hidden"
                bodyStyle={{ padding: 0, flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
                <div
                    ref={scrollContainerRef}
                    className="flex-grow space-y-4 overflow-y-auto px-4 py-5 bg-slate-50 scroll-smooth"
                >
                    <List
                        dataSource={displayMessages}
                        renderItem={(item) => (
                            <List.Item className="!border-0 !px-0 !py-0 mb-4">
                                <div className={`flex w-full items-start gap-3 ${item.role === "user" ? "justify-end" : "justify-start"}`}>

                                    {item.role === "assistant" && (
                                        <Avatar
                                            src={item.sender?.avatar || assistantIntro.avatar}
                                            size={36}
                                            icon={<RobotOutlined />}
                                            className="flex-shrink-0"
                                        />
                                    )}

                                    <div className={`flex flex-col max-w-[75%] md:max-w-[70%] ${item.role === 'user' ? 'items-end' : 'items-start'}`}>
                                        <div className={`px-4 py-2 rounded-xl text-base leading-relaxed shadow-sm ${
                                            item.role === "user"
                                                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-br-lg"
                                                : (activeTab === 'human'
                                                    ? "bg-blue-100 text-slate-800 rounded-bl-lg"
                                                    : "bg-gray-100 text-slate-800 rounded-bl-lg")
                                            }`}
                                        >
                                            <p className="whitespace-pre-wrap mb-0">{item.text}</p>
                                        </div>
                                        <span className="block text-xs text-slate-400 mt-1 px-1">
                                            {item.timeLabel}
                                        </span>
                                    </div>

                                    {item.role === "user" && (
                                        <Avatar src={currentUser.avatar} size={36} icon={<UserOutlined />} className="flex-shrink-0" />
                                    )}
                                </div>
                            </List.Item>
                        )}
                    />

                    {aiLoading && activeTab === 'ai' && (
                        <div className="flex justify-start items-start gap-3">
                            <Avatar
                                src={assistantIntro.avatar}
                                size={36}
                                icon={<RobotOutlined />}
                                className="flex-shrink-0"
                            />
                            <div className="flex items-center gap-2 rounded-xl rounded-bl-lg bg-gray-100 px-4 py-3 text-base text-slate-500 shadow-sm">
                                <Spin size="small" />
                                <span>AI đang soạn...</span>
                            </div>
                        </div>
                    )}

                </div>

                <div className="border-t border-slate-200 bg-white px-3 py-2 flex items-end gap-2">
                    <Input.TextArea
                        autoSize={{ minRows: 1, maxRows: 5 }}
                        placeholder={activeTab === 'ai' ? 'Hỏi AI Coach...' : 'Nhắn cho Cố vấn...'}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onPressEnter={(e) => {
                            const currentLoading = activeTab === 'ai' ? aiLoading : false;
                            if (!e.shiftKey && !currentLoading) {
                                e.preventDefault();
                                handleSend(input);
                            }
                        }}
                        disabled={activeTab === 'ai' ? aiLoading : false}
                        className="flex-grow text-base rounded-lg border-slate-300 focus:border-green-500 focus:ring focus:ring-green-500/20 transition-all duration-200 resize-none"
                        style={{ overflowY: 'auto' }}
                    />
                    <Button
                        type="primary"
                        shape="circle"
                        onClick={() => handleSend(input)}
                        loading={activeTab === 'ai' ? aiLoading : false}
                        disabled={!input.trim()}
                        icon={<SendOutlined />}
                        className="!bg-green-600 hover:!bg-green-700 !border-green-600 hover:!border-green-700 !shadow flex-shrink-0 flex items-center justify-center w-10 h-10"
                    />
                </div>
            </Card>

            <div className="flex justify-center mt-2 flex-shrink-0">
                <Button danger type="text" icon={<DeleteOutlined />} onClick={clearChat} className="text-sm">
                    Xóa hội thoại {activeTab === 'ai' ? 'AI' : 'Cố vấn'}
                </Button>
            </div>
        </div>
    );
};

// ===================================================================
//
//              COMPONENT CON 2: GIAO DIỆN CỐ VẤN
//
// ===================================================================

const AdvisorChatView = () => {
    const { currentUser, getStudentsForAdvisor, getHumanChat, sendHumanMessage, findUser, state } = useApp();
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [input, setInput] = useState('');

    // Lấy danh sách học sinh từ Context
    const students = useMemo(() => {
        if (!currentUser) return [];
        // Lắng nghe `state.humanChatThreads`
        return getStudentsForAdvisor(currentUser.id);
    }, [currentUser, getStudentsForAdvisor, state.humanChatThreads]);

    // Lấy tin nhắn của học sinh đang chọn
    const messages = useMemo(() => {
        if (!selectedStudentId) return [];
        // Lắng nghe `state.humanChatThreads`
        return getHumanChat(selectedStudentId);
    }, [selectedStudentId, getHumanChat, state.humanChatThreads]);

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
                                    className="flex-grow text-base rounded-lg border-slate-300 focus:border-green-500 focus:ring focus:ring-green-500/20 transition-all duration-200 resize-none"
                                />
                                <Button
                                    type="primary"
                                    shape="circle"
                                    onClick={handleSend}
                                    disabled={!input.trim()}
                                    icon={<SendOutlined />}
                                    className="!bg-green-600 hover:!bg-green-700 !border-green-600 hover:!border-green-700 !shadow flex-shrink-0 flex items-center justify-center w-10 h-10"
                                />
                            </div>
                        </div>
                    )}
                </Layout>
            </Layout>
        </div>
    );
};


// ===================================================================
//
//              COMPONENT CHÍNH: BỘ ĐIỀU HƯỚNG
//
// ===================================================================

const AiChatPage = () => {
    const { currentUser } = useApp();

    if (!currentUser) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                <Card bordered={false} className="shadow-lg rounded-2xl mt-8">
                    <Empty description="Vui lòng đăng nhập để sử dụng AI Coach." />
                </Card>
            </div>
        );
    }

    // ĐIỀU HƯỚNG TÙY THEO VAI TRÒ
    if (currentUser.role === 'student') {
        return <StudentChatView />;
    }

    if (currentUser.role === 'advisor') {
        return <AdvisorChatView />;
    }

    // Phụ huynh và các role khác
    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <Card bordered={false} className="shadow-lg rounded-2xl mt-8">
                <Result
                    status="403"
                    title="Tính năng đang phát triển"
                    subTitle="Hiện tại, tính năng AI Coach chỉ hỗ trợ Học sinh và Cố vấn."
                />
            </Card>
        </div>
    );
};

export default AiChatPage;