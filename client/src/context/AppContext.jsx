import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import {
  demoRecommendations,
  demoStudentProfiles,
  demoTestResults,
  demoUsers,
  majorGroups,
  universities,
} from "../data/mockData";

const API_URL = "http://localhost:5000/api";
const STORAGE_KEY = "edupath-state";
const TOKEN_KEY = "accessToken";

const clone = (payload) => JSON.parse(JSON.stringify(payload));
const idFactory = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
const majorGroupMap = Object.fromEntries(majorGroups.map((group) => [group.code, group]));

const FAKE_ADVISOR = {
  id: "advisor-01",
  fullName: "ThS. Trần Văn B",
  avatar: "https://api.dicebear.com/9.x/adventurer/svg?seed=AdvisorTranVanB",
};

const buildInitialState = () => ({
  users: clone(demoUsers),
  studentProfiles: clone(demoStudentProfiles),
  testResults: clone(demoTestResults),
  recommendations: clone(demoRecommendations),
  currentUserId: null,
  humanChatThreads: {},
});

const loadState = () => {
  if (typeof window === "undefined") return buildInitialState();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = buildInitialState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const state = JSON.parse(raw);
    if (!state.humanChatThreads) state.humanChatThreads = {};
    return state;
  } catch (error) {
    console.error("Failed to parse cached state", error);
    return buildInitialState();
  }
};

const traitToMajors = (traitSummary) => {
  if (!traitSummary) return [];
  const letters = traitSummary.replace(/[^RIASEC]/g, "").split("");
  const picks = [];
  const add = (...codes) => {
    codes.forEach((code) => {
      if (!picks.includes(code)) picks.push(code);
    });
  };
  if (letters.includes("I") && letters.includes("R")) add("CS_AI", "MECH_ELEC");
  if (letters.includes("A") && letters.includes("S")) add("MARKETING", "PSYCH_SOC", "MEDIA");
  if (letters.includes("E")) add("BUSINESS", "FINANCE");
  if (letters.includes("C")) add("LAW", "FINANCE");
  if (letters.includes("I")) add("DATA_SCI");
  if (letters.includes("R")) add("CYBER");
  if (letters.includes("A")) add("MEDIA");
  return picks.slice(0, 3);
};

const majorRoadmapConfig = {
  CS_AI: { label: "Công nghệ AI", examCombo: "A00/A01", focusSubjects: ["Toán", "Lý", "Tin"], coreSkills: ["Python", "Giải thuật", "Tư duy dữ liệu"], practice: "30 đề chuẩn A00 và 5 đề đánh giá tư duy", activities: "hackathon AI, CLB Robotics, cuộc thi lập trình", targetScore: 26 },
  DATA_SCI: { label: "Khoa học dữ liệu", examCombo: "A00/A01", focusSubjects: ["Toán", "Tin", "Anh"], coreSkills: ["Pandas", "Trực quan hóa dữ liệu", "SQL"], practice: "25 đề chuẩn A00/A01 và 3 đề bài phân tích dữ liệu thực tế", activities: "cuộc thi Data, thử thách Kaggle, CLB Phân tích dữ liệu", targetScore: 25 },
  CYBER: { label: "An ninh mạng", examCombo: "A00/A01", focusSubjects: ["Toán", "Lý", "Tin"], coreSkills: ["Mạng máy tính", "Kỹ năng CTF", "Phân tích log"], practice: "20 đề A00 và 10 bài lab an toàn thông tin", activities: "CLB Security, CTF online, dự án bảo mật nội bộ", targetScore: 25 },
  MECH_ELEC: { label: "Cơ khí - Điện", examCombo: "A00", focusSubjects: ["Toán", "Lý", "Hóa"], coreSkills: ["CAD 2D/3D", "Điện tử cơ bản", "Cơ khí ứng dụng"], practice: "30 đề A00 và 2 mô hình cơ khí hoặc mạch điện", activities: "CLB Kỹ thuật, cuộc thi sáng tạo khoa học, dự án robot", targetScore: 24 },
  MED: { label: "Y khoa", examCombo: "B00", focusSubjects: ["Sinh", "Hóa", "Toán"], coreSkills: ["Sinh học người", "Sơ cứu cơ bản", "Kỹ năng nghiên cứu"], practice: "35 đề B00 và 50 câu hỏi tình huống lâm sàng", activities: "Tình nguyện y tế, shadowing tại bệnh viện, hội thảo y khoa", targetScore: 27 },
  PHARMA: { label: "Dược học", examCombo: "B00", focusSubjects: ["Hóa", "Sinh", "Toán"], coreSkills: ["Hóa dược", "Thực hành phòng thí nghiệm", "Đọc tài liệu tiếng Anh chuyên ngành"], practice: "30 đề B00 và 5 thí nghiệm mô phỏng an toàn", activities: "CLB Khoa học, cuộc thi nghiên cứu khoa học kỹ thuật, thực tập nhà thuốc", targetScore: 25 },
  MARKETING: { label: "Truyền thông & Marketing", examCombo: "D01", focusSubjects: ["Văn", "Anh", "Toán"], coreSkills: ["Content Marketing", "Digital Ads", "Nghiên cứu thị trường"], practice: "20 đề D01 và 3 bản kế hoạch chiến dịch thực tế", activities: "Cuộc thi Marketing, CLB truyền thông, dự án xây dựng thương hiệu cá nhân", targetScore: 23 },
  MEDIA: { label: "Sản xuất nội dung", examCombo: "D01/H00", focusSubjects: ["Văn", "Anh", "Mỹ thuật cơ bản"], coreSkills: ["Kịch bản", "Thiết kế đa phương tiện", "Quay dựng video"], practice: "15 đề D01 và 3 sản phẩm multimedia hoàn chỉnh", activities: "CLB Media, dự án phim ngắn, cuộc thi sáng tạo nội dung", targetScore: 22 },
  PSYCH_SOC: { label: "Tâm lý & Công tác xã hội", examCombo: "C00/D01", focusSubjects: ["Văn", "Sử", "Địa"], coreSkills: ["Lắng nghe - tham vấn", "Phân tích tình huống", "Thiết kế chương trình hỗ trợ"], practice: "20 đề C00/D01 và 10 case study tâm lý - xã hội", activities: "Dự án cộng đồng, tình nguyện dài hạn, CLB kỹ năng mềm", targetScore: 22 },
  BUSINESS: { label: "Kinh doanh", examCombo: "A00/A01/D01", focusSubjects: ["Toán", "Anh", "Lý"], coreSkills: ["Excel tài chính", "Thuyết trình", "Tư duy chiến lược"], practice: "25 đề tổ hợp và 2 bản business plan hoàn chỉnh", activities: "Cuộc thi khởi nghiệp, CLB kinh doanh, chương trình cố vấn doanh nhân", targetScore: 24 },
  FINANCE: { label: "Tài chính - Ngân hàng", examCombo: "A00/A01/D01", focusSubjects: ["Toán", "Anh", "Kinh tế"], coreSkills: ["Phân tích tài chính", "Excel nâng cao", "Tư duy dữ liệu"], practice: "25 đề tổ hợp và 50 bài tập nghiệp vụ tài chính", activities: "Cuộc thi Tài chính, thực tập ngân hàng, CLB chứng khoán", targetScore: 25 },
  LAW: { label: "Luật & Hành chính", examCombo: "C00/D01", focusSubjects: ["Văn", "Sử", "Địa"], coreSkills: ["Tranh biện", "Nghiên cứu văn bản pháp luật", "Kỹ năng viết lập luận"], practice: "20 đề C00/D01 và 10 hồ sơ vụ việc giả định", activities: "Phiên tòa giả định, CLB tranh biện, thực tập văn phòng luật", targetScore: 23 },
  default: { label: "Ngành mục tiêu", examCombo: "A00/D01", focusSubjects: ["Toán", "Anh", "Kỹ năng mềm"], coreSkills: ["Tư duy phản biện", "Nghiên cứu học thuật", "Quản lý dự án"], practice: "20 đề chuẩn theo tổ hợp lựa chọn", activities: "CLB học thuật, dự án cá nhân, hoạt động thiện nguyện", targetScore: 24 },
};

const createPersonalRoadmap = (profile, { majorCodes, targetScore, targetUniNames }) => {
  const start = dayjs();
  const steps = [];
  let offset = 20;

  const pushStep = (phase, title, extraOffset = 30) => {
    offset += extraOffset;
    steps.push({ phase, title, offset });
  };

  const focusCodes = majorCodes.length ? majorCodes : ["CS_AI"];

  focusCodes.forEach((code) => {
    const config = majorRoadmapConfig[code] || majorRoadmapConfig.default;
    const majorName = majorGroupMap[code]?.name || config.label;
    const subjects = config.focusSubjects.join(" - ");
    const examCombo = config.examCombo;
    const effectiveScore = targetScore ? Math.max(targetScore, config.targetScore) : config.targetScore;

    pushStep(`Nền tảng chuyên môn (${majorName})`, `Ôn chắc ${subjects} theo tổ hợp ${examCombo}, hoàn thành ${config.practice}.`, 30);
    pushStep(`Kỹ năng & dự án ${majorName}`, `Luyện ${config.coreSkills.join(", ")} qua 2 dự án mini liên quan ${majorName}.`, 35);
    pushStep("Hoạt động nổi bật", `Tham gia ${config.activities}, lưu lại minh chứng và viết nhật ký học tập hằng tuần.`, 35);
    pushStep(`Kiểm tra tiến độ ${majorName}`, `Đặt mục tiêu điểm ${examCombo} ≥ ${effectiveScore} và rà soát GPA cùng cố vấn mỗi tháng.`, 35);
  });

  pushStep("Ngoại ngữ & chứng chỉ", "Hoàn thành chứng chỉ ngoại ngữ (IELTS 6.5+) hoặc MOS/IC3 để cộng điểm ưu tiên.", 30);
  const uniSummary = targetUniNames.length ? targetUniNames.join(", ") : "các trường mục tiêu";
  pushStep("Hồ sơ & nộp đơn", `Chuẩn bị CV, Personal Statement và đặt lịch nộp hồ sơ cho ${uniSummary}.`, 35);
  pushStep("Phỏng vấn & tâm lý", "Luyện phỏng vấn, quản lý thời gian nghỉ ngơi và sức khỏe trước kỳ thi.", 25);

  return steps.map((step) => ({
    id: idFactory("road"),
    phase: step.phase,
    title: step.title,
    dueDate: start.add(step.offset, "day").format("YYYY-MM-DD"),
    status: "todo",
  }));
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [state, setState] = useState(() => loadState());
  const [currentUser, setCurrentUser] = useState(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const navigate = useNavigate();

  // EFFECT 1: Kiểm tra Token khi reload trang
  useEffect(() => {
    const savedToken = window.localStorage.getItem(TOKEN_KEY);
    const savedUser = window.localStorage.getItem("edupath-user-info");

    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setCurrentUser(parsedUser);
        setState(prev => ({
          ...prev,
          currentUserId: parsedUser.id,
          users: prev.users.some(u => u.id === parsedUser.id) ? prev.users : [...prev.users, parsedUser]
        }));
      } catch (e) {
        console.error("Lỗi parse user storage", e);
        logOut();
      }
    }
  }, []);

  const persist = (nextState) => {
    setState(nextState);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    }
  };

  // <<< HÀM ĐĂNG XUẤT >>>
  const logOut = () => {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem("edupath-user-info");
    setCurrentUser(null);
    persist({ ...state, currentUserId: null });
    navigate('/auth');
  };

  // <<< EFFECT 2: Auto Logout sau 15 phút không hoạt động >>>
  useEffect(() => {
    if (!currentUser) return;

    const INACTIVITY_LIMIT = 15 * 60 * 1000;
    let logoutTimer;

    const performAutoLogout = () => {
      logOut();
      alert("Phiên đăng nhập đã hết hạn do không hoạt động.");
    };

    const resetTimer = () => {
      if (logoutTimer) clearTimeout(logoutTimer);
      logoutTimer = setTimeout(performAutoLogout, INACTIVITY_LIMIT);
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keypress', resetTimer);
    window.addEventListener('click', resetTimer);
    window.addEventListener('scroll', resetTimer);

    resetTimer();

    return () => {
      if (logoutTimer) clearTimeout(logoutTimer);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keypress', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('scroll', resetTimer);
    };
  }, [currentUser]);

  // Các hàm helper tìm kiếm (Giữ nguyên)
  const findProfile = (ownerId) => state.studentProfiles.find((profile) => profile.ownerId === ownerId) || null;
  const findTestResult = (ownerId) => state.testResults.find((result) => result.ownerId === ownerId) || null;
  const findUser = (userId) => state.users.find((user) => user.id === userId) || null;

  const updateProfile = (ownerId, updater) => {
    const profile = findProfile(ownerId);
    if (!profile) return;
    const updated = state.studentProfiles.map((item) =>
      item.ownerId === ownerId ? { ...item, ...updater(item) } : item,
    );
    persist({ ...state, studentProfiles: updated });
  };

  // eslint-disable-next-line no-unused-vars
  const updateUser = (userId, updates) => {
    const updatedUsers = state.users.map((user) => (user.id === userId ? { ...user, ...updates } : user));
    persist({ ...state, users: updatedUsers });
  };

  const signUp = async (payload) => {
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: payload.fullName,
          email: payload.email,
          password: payload.password,
          phone: payload.phone,
          role: payload.role || "student"
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { ok: false, message: data.message || "Đăng ký thất bại." };
      }

      return { ok: true, message: "Đăng ký thành công! Vui lòng đăng nhập." };

    } catch (error) {
      console.error("Register Error:", error);
      return { ok: false, message: "Lỗi kết nối đến Server." };
    }
  };

  // <<< 2. HÀM ĐĂNG NHẬP (GỌI API) >>>
  const logIn = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { ok: false, message: data.message || "Sai thông tin đăng nhập." };
      }

      // 🔥 LOGIC MỚI: Nếu Server trả về yêu cầu OTP thì DỪNG LẠI và báo cho UI
      if (data.requireOtp) {
        return { ok: true, requireOtp: true, message: data.message };
      }

      // Nếu không cần OTP (user thường) -> Xử lý đăng nhập luôn
      const { token, user } = data;

      window.localStorage.setItem(TOKEN_KEY, token);
      window.localStorage.setItem("edupath-user-info", JSON.stringify(user));

      setCurrentUser(user);

      // Logic Mock Data (Giữ nguyên)
      let nextProfiles = state.studentProfiles;
      if (user.role === 'student' && !state.studentProfiles.find(p => p.ownerId === user.id)) {
        const newProfile = {
          ownerId: user.id,
          gradeLevel: "11",
          stream: "A00",
          avgScore: 24,
          interests: [],
          testResultId: null,
          roadmapUnlocked: false,
          roadmap: [],
          savedUniversities: [],
        };
        nextProfiles = [...state.studentProfiles, newProfile];
      }

      const existingUserInState = state.users.find(u => u.id === user.id);
      let nextUsers = state.users;
      if (!existingUserInState) {
        nextUsers = [...state.users, user];
      }

      persist({
        ...state,
        users: nextUsers,
        studentProfiles: nextProfiles,
        currentUserId: user.id
      });

      return { ok: true, user };

    } catch (error) {
      console.error("Login Error:", error);
      return { ok: false, message: "Không thể kết nối Server." };
    }
  };

  // <<< HÀM XÁC THỰC OTP ADMIN (MỚI) >>>
  const verifyAdminOtp = async (email, otp) => {
    try {
      const response = await fetch(`${API_URL}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { ok: false, message: data.message || "Xác thực thất bại." };
      }

      // OTP đúng -> Login thành công
      const { token, user } = data;

      window.localStorage.setItem(TOKEN_KEY, token);
      window.localStorage.setItem("edupath-user-info", JSON.stringify(user));

      setCurrentUser(user);

      // Logic Mock Data (Copy từ login)
      let nextProfiles = state.studentProfiles;
      if (user.role === 'student' && !state.studentProfiles.find(p => p.ownerId === user.id)) {
        const newProfile = {
          ownerId: user.id,
          gradeLevel: "11",
          stream: "A00",
          avgScore: 24,
          interests: [],
          testResultId: null,
          roadmapUnlocked: false,
          roadmap: [],
          savedUniversities: [],
        };
        nextProfiles = [...state.studentProfiles, newProfile];
      }

      const existingUserInState = state.users.find(u => u.id === user.id);
      let nextUsers = state.users;
      if (!existingUserInState) {
        nextUsers = [...state.users, user];
      }

      persist({
        ...state,
        users: nextUsers,
        studentProfiles: nextProfiles,
        currentUserId: user.id
      });

      return { ok: true, user };

    } catch (error) {
      console.error("OTP Verify Error:", error);
      return { ok: false, message: "Lỗi kết nối Server." };
    }
  };

  const linkParentToStudent = (code) => {
    if (!currentUser || currentUser.role !== "parent") {
      return { ok: false, message: "Chỉ phụ huynh mới sử dụng được tính năng này." };
    }
    const trimmed = code.trim().toUpperCase();
    const student = state.users.find((user) => user.role === "student" && user.linkedParentCode === trimmed);
    if (!student) {
      return { ok: false, message: "Không tìm thấy học sinh với mã này." };
    }
    const updatedUsers = state.users.map((user) => {
      if (user.id === student.id) {
        return { ...user, linkedParentId: currentUser.id };
      }
      if (user.id === currentUser.id) {
        return { ...user, linkedStudentId: student.id };
      }
      return user;
    });
    persist({ ...state, users: updatedUsers });
    return { ok: true, student };
  };

  const submitAssessment = (payload) => {
    if (!currentUser || currentUser.role !== "student") {
      return { ok: false, message: "Vui lòng đăng nhập bằng tài khoản học sinh." };
    }
    const majorCodes = payload.topMajorGroupCodes?.length ? payload.topMajorGroupCodes : traitToMajors(payload.traitSummary);
    const testId = idFactory("test");
    const newResult = {
      id: testId,
      ownerId: currentUser.id,
      ...payload,
      createdAt: new Date().toISOString(),
      topMajorGroupCodes: majorCodes.length ? majorCodes : ["BUSINESS", "MARKETING", "DATA_SCI"],
    };
    const filtered = state.testResults.filter((result) => result.ownerId !== currentUser.id);
    const updatedResults = [...filtered, newResult];
    const updatedProfiles = state.studentProfiles.map((profile) =>
      profile.ownerId === currentUser.id ? { ...profile, testResultId: testId } : profile,
    );
    persist({ ...state, testResults: updatedResults, studentProfiles: updatedProfiles });
    return { ok: true, result: newResult };
  };

  const toggleRoadmapStep = (ownerId, stepId) => {
    const profile = findProfile(ownerId);
    if (!profile) return;
    const updatedRoadmap = profile.roadmap.map((step) => {
      if (step.id !== stepId) return step;
      const nextStatus = step.status === "todo" ? "doing" : step.status === "doing" ? "done" : "todo";
      return { ...step, status: nextStatus };
    });
    updateProfile(ownerId, () => ({ roadmap: updatedRoadmap }));
  };

  const unlockRoadmap = () => {
    if (!currentUser || currentUser.role !== "student") return { ok: false, message: "Chỉ học sinh mới mở khóa lộ trình." };
    const profile = findProfile(currentUser.id);
    if (!profile) return { ok: false, message: "Không tìm thấy hồ sơ học sinh." };
    if (profile.roadmapUnlocked) return { ok: true, message: "Lộ trình đã mở sẵn." };

    const result = findTestResult(currentUser.id);
    if (!result) return { ok: false, message: "Bạn phải làm bài test hướng nghiệp trước." };

    const savedUniversities = (profile.savedUniversities || []).map((uniId) => universities.find((item) => item.id === uniId)).filter(Boolean);
    const derivedMajorCodes = [];
    if (result?.topMajorGroupCodes?.length) derivedMajorCodes.push(...result.topMajorGroupCodes);
    savedUniversities.forEach((uni) => derivedMajorCodes.push(...uni.majors));

    const focusMajors = [...new Set(derivedMajorCodes.filter((code) => majorRoadmapConfig[code]))].slice(0, 2);
    const targetScore = savedUniversities.length ? Math.max(...savedUniversities.map((uni) => uni.minScore)) : undefined;
    const targetUniNames = savedUniversities.slice(0, 3).map((uni) => uni.name);

    const roadmap = createPersonalRoadmap(profile, { majorCodes: focusMajors, targetScore, targetUniNames });

    updateProfile(currentUser.id, () => ({
      roadmapUnlocked: true,
      roadmapUnlockedAt: new Date().toISOString(),
      roadmap,
    }));

    return { ok: true };
  };

  const saveUniversityPreference = (ownerId, universityId) => {
    const profile = findProfile(ownerId);
    if (!profile) return;
    const exists = profile.savedUniversities.includes(universityId);
    const updated = exists ? profile.savedUniversities.filter((id) => id !== universityId) : [...profile.savedUniversities, universityId];
    updateProfile(ownerId, () => ({ savedUniversities: updated }));
  };

  const getRecommendation = (studentId) => state.recommendations.find((rec) => rec.ownerId === studentId) || null;
  const getLinkedStudentForParent = (parentId) => {
    const parent = state.users.find((user) => user.id === parentId);
    if (!parent || !parent.linkedStudentId) return null;
    return state.users.find((user) => user.id === parent.linkedStudentId) || null;
  };

  const getStudentsForAdvisor = (advisorId) => {
    const studentIds = Object.keys(state.humanChatThreads);
    return state.users.filter(user => user.role === 'student' && studentIds.includes(user.id));
  };
  const getHumanChat = (studentId) => state.humanChatThreads[studentId] || [];
  const sendHumanMessage = (studentId, role, text, senderInfo) => {
    const thread = state.humanChatThreads[studentId] || [];
    const newMessage = { id: idFactory("msg"), role, text, timestamp: new Date().toISOString(), sender: senderInfo };
    let updatedThread = [...thread, newMessage];
    if (role === 'user') {
      const autoReply = { id: idFactory("msg"), role: 'assistant', text: "Chào em, thầy đã nhận được tin nhắn.", timestamp: new Date(Date.now() + 1500).toISOString(), sender: { name: FAKE_ADVISOR.fullName, avatar: FAKE_ADVISOR.avatar } };
      updatedThread.push(autoReply);
    }
    persist({ ...state, humanChatThreads: { ...state.humanChatThreads, [studentId]: updatedThread } });
  };

  const openContactModal = () => setIsContactModalOpen(true);
  const closeContactModal = () => setIsContactModalOpen(false);

  const subscribeUser = (planKey) => {
    if (!currentUser) return { ok: false, message: "Bạn cần đăng nhập." };
    const plans = { month: { tier: 'premium', durationDays: 30, price: '49k' }, six_month: { tier: 'premium', durationDays: 183, price: '289k' }, year: { tier: 'premium', durationDays: 365, price: '539k' } };
    const plan = plans[planKey];
    if (!plan) return { ok: false, message: "Gói không hợp lệ." };

    const expiryDate = dayjs().add(plan.durationDays, 'day').toISOString();
    const updatedUsers = state.users.map((user) => user.id === currentUser.id ? { ...user, subscription: { tier: plan.tier, expires: expiryDate } } : user);
    persist({ ...state, users: updatedUsers });
    setCurrentUser(prev => ({ ...prev, subscription: { tier: plan.tier, expires: expiryDate } }));
    return { ok: true, message: "Nâng cấp gói thành công!" };
  };

  const value = {
    state,
    currentUser,
    majorGroups,
    universities,
    findProfile,
    findTestResult,
    findUser,
    register: signUp,
    login: logIn,
    verifyAdminOtp, // 👇 Đã thêm hàm này để AuthPage dùng
    logOut,
    linkParentToStudent,
    submitAssessment,
    toggleRoadmapStep,
    unlockRoadmap,
    saveUniversityPreference,
    getRecommendation,
    getLinkedStudentForParent,
    getStudentsForAdvisor,
    getHumanChat,
    sendHumanMessage,
    isContactModalOpen,
    openContactModal,
    closeContactModal,
    subscribeUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
};