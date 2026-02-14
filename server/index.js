// server/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const app = express();

// 1. CẤU HÌNH CORS
app.use(cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));

app.use(express.json());

// 2. KẾT NỐI DATABASE
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '123456', // Mật khẩu của bạn
    database: 'edupath_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Lỗi kết nối MySQL:', err.message);
    } else {
        console.log('✅ MySQL đã kết nối thành công qua Pool!');
        connection.release();
    }
});

// API Test
app.get('/api/users', (req, res) => {
    const sql = "SELECT * FROM users";
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json(err);
        return res.json(data);
    })
});

// API Đăng ký
app.post('/api/register', async (req, res) => {
    const { fullName, email, password, phone, role } = req.body;
    console.log("📥 Đăng ký:", email);

    try {
        const checkSql = "SELECT * FROM users WHERE email = ?";
        db.query(checkSql, [email], async (err, data) => {
            if (err) return res.status(500).json({ error: "Lỗi Server" });
            if (data.length > 0) return res.status(409).json({ message: "Email đã tồn tại!" });

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const insertSql = "INSERT INTO users (username, email, password, phone, role) VALUES (?, ?, ?, ?, ?)";
            const values = [fullName, email, hashedPassword, phone || null, role || 'student'];

            db.query(insertSql, values, (err, result) => {
                if (err) return res.status(500).json({ message: "Lỗi lưu DB" });
                console.log("✅ User mới ID:", result.insertId);
                return res.status(200).json({ message: "Đăng ký thành công" });
            });
        });
    } catch (err) {
        res.status(500).json({ error: "Lỗi Server System" });
    }
});

// API Đăng nhập
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, data) => {
        if (err) return res.status(500).json({ message: "Lỗi Server" });
        if (data.length === 0) return res.status(404).json({ message: "Email không tồn tại" });

        const user = data[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Sai mật khẩu" });

        // 🔥 LOGIC MỚI: NẾU LÀ ADMIN -> CHẶN LẠI & GỬI OTP 🔥
        if (user.role === 'admin' || user.role === 'advisor') {
            // 1. Tạo mã Token 6 số ngẫu nhiên
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            try {
                // 2. Lưu token vào bảng users (để verify sau này)
                await db.promise().query("UPDATE users SET otp_code = ? WHERE id = ?", [otp, user.id]);

                // ============================================================
                // 👇 [MỚI] LƯU LỊCH SỬ GỬI TOKEN VÀO BẢNG token_logs 👇
                // ============================================================
                const logSql = `
                    INSERT INTO token_logs (admin_id, recipient_email, token_code, action_type, created_at) 
                    VALUES (?, ?, ?, 'login_verification', NOW())
                `;
                // Thêm tham số 'login_verification' (hoặc ghi cứng vào query như trên đều được)
                await db.promise().query(logSql, [user.id, user.email, otp]);
                // ============================================================

                // 3. GỬI VỀ MÁY BẠN (Hiện ra Terminal Server)
                console.log("========================================");
                console.log(`🔐 TOKEN ĐĂNG NHẬP ADMIN (${user.email}): ${otp}`);
                console.log("--> Đã lưu lịch sử vào bảng 'token_logs'");
                console.log("========================================");

                // 4. Trả về thông báo yêu cầu OTP
                return res.status(200).json({
                    requireOtp: true,
                    message: "Vui lòng nhập mã Token đã được gửi về máy chủ quản trị."
                });

            } catch (updateErr) {
                console.error("Lỗi khi lưu token:", updateErr);
                return res.status(500).json({ message: "Lỗi hệ thống khi tạo token" });
            }
        }

        // --- NẾU LÀ USER THƯỜNG (STUDENT/PARENT) -> LOGIN LUÔN ---
        const token = jwt.sign({ id: user.id, role: user.role }, "secret_key", { expiresIn: "1d" });
        const { password: pass, otp_code, ...userInfo } = user; // Bỏ pass và otp khi trả về

        return res.status(200).json({
            message: "Đăng nhập thành công",
            token: token,
            user: userInfo
        });
    })
});

// 2. THÊM API XÁC THỰC OTP (Dành riêng cho Admin)
app.post('/api/verify-otp', async (req, res) => {
    const { email, otp } = req.body;

    // Tìm user với email và otp khớp
    const [users] = await db.promise().query("SELECT * FROM users WHERE email = ? AND otp_code = ?", [email, otp]);

    if (users.length === 0) {
        return res.status(400).json({ message: "Mã Token không đúng!" });
    }

    const user = users[0];

    // Reset OTP thành null (để không dùng lại được)
    await db.promise().query("UPDATE users SET otp_code = NULL WHERE id = ?", [user.id]);

    // Cấp quyền đăng nhập thành công
    const token = jwt.sign({ id: user.id, role: user.role }, "secret_key", { expiresIn: "1d" });
    const { password: pass, otp_code, ...userInfo } = user;

    res.status(200).json({
        message: "Xác thực Admin thành công!",
        token: token,
        user: userInfo
    });
});

// ============================================================
// 👇👇👇 XỬ LÝ THANH TOÁN TỰ ĐỘNG (WEBHOOK) 👇👇👇
// ============================================================

app.post('/api/payment-webhook', async (req, res) => {
    const { data } = req.body;
    if (!data || !Array.isArray(data)) return res.status(400).json({ message: "Dữ liệu không hợp lệ" });

    try {
        console.log("🔔 Webhook nhận được:", data.length, "giao dịch");
        for (const transaction of data) {
            const description = transaction.description;
            const amount = transaction.amount;
            const match = description.match(/EDUPATH\s+(\d+)\s+([A-Z_]+)/i);

            if (match) {
                const userId = match[1];
                const planKey = match[2].toLowerCase();
                console.log(`💰 User ${userId} thanh toán gói ${planKey} (${amount}đ)`);

                const daysMap = { 'month': 30, 'six_month': 183, 'year': 365 };
                const daysToAdd = daysMap[planKey] || 30;

                const expireDate = new Date();
                expireDate.setDate(expireDate.getDate() + daysToAdd);
                const expireStr = expireDate.toISOString().slice(0, 19).replace('T', ' ');

                // 1. Cập nhật User lên Premium
                const updateSql = "UPDATE users SET subscription_tier = 'premium', subscription_expires = ? WHERE id = ?";
                await db.promise().query(updateSql, [expireStr, userId]);

                // 2. Lưu lịch sử giao dịch vào bảng payments (MỚI)
                const insertPaymentSql = "INSERT INTO payments (user_id, amount, plan_name, payment_method) VALUES (?, ?, ?, ?)";
                // Mặc định là 'bank' vì webhook này thường cho bank
                await db.promise().query(insertPaymentSql, [userId, amount, planKey, 'bank']);
            }
        }
        return res.status(200).json({ success: true, message: "Đã xử lý Webhook" });
    } catch (error) {
        console.error("Webhook Error:", error);
        return res.status(500).json({ message: "Lỗi xử lý webhook" });
    }
});

app.get('/api/users/:id/status', (req, res) => {
    const userId = req.params.id;
    const sql = "SELECT id, role, subscription_tier, subscription_expires FROM users WHERE id = ?";
    db.query(sql, [userId], (err, data) => {
        if (err) return res.status(500).json(err);
        if (data.length === 0) return res.status(404).json("User not found");
        return res.json(data[0]);
    });
});

// ============================================================
// 👇👇👇 PHẦN ADMIN & DỮ LIỆU ẢO (MỚI) 👇👇👇
// ============================================================

// 1. API BÍ MẬT: TẠO ADMIN & DOANH THU GIẢ
app.get('/api/seed-admin-data', async (req, res) => {
    try {
        // A. Tạo tài khoản Admin (admin@admin.com / admin123@)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("admin123@", salt);

        // Xóa admin cũ nếu có
        await db.promise().query("DELETE FROM users WHERE email = 'admin@admin.com'");

        // Tạo Admin mới
        await db.promise().query(
            "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
            ["Super Admin", "admin@admin.com", hashedPassword, "admin"]
        );

        // B. Tạo 50 giao dịch ảo
        await db.promise().query("TRUNCATE TABLE payments"); // Xóa sạch bảng payments

        const plans = [
            { name: 'month', amount: 49000 },
            { name: 'six_month', amount: 289000 },
            { name: 'year', amount: 539000 }
        ];

        // Lấy danh sách user ID hiện có (chỉ lấy học sinh)
        const [users] = await db.promise().query("SELECT id FROM users WHERE role = 'student'");

        // Nếu chưa có học sinh nào thì báo lỗi
        if (users.length === 0) {
            return res.status(400).json({ message: "Cần tạo ít nhất 1 tài khoản học sinh trước khi seed data!" });
        }

        const values = [];
        for (let i = 0; i < 50; i++) {
            const randomUser = users[Math.floor(Math.random() * users.length)];
            const randomPlan = plans[Math.floor(Math.random() * plans.length)];
            const randomMethod = Math.random() > 0.5 ? 'momo' : 'bank';

            // Random ngày trong 30 ngày qua
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));
            const dateStr = date.toISOString().slice(0, 19).replace('T', ' ');

            values.push([randomUser.id, randomPlan.amount, randomPlan.name, randomMethod, dateStr]);
        }

        const sql = "INSERT INTO payments (user_id, amount, plan_name, payment_method, created_at) VALUES ?";
        await db.promise().query(sql, [values]);

        // C. Cập nhật trạng thái Premium cho các user này
        await db.promise().query("UPDATE users SET subscription_tier = 'premium' WHERE id IN (SELECT user_id FROM payments)");

        res.json({ message: "✅ Đã tạo Admin và 50 giao dịch ảo thành công!" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// 2. API DASHBOARD: Lấy thống kê chi tiết
app.get('/api/admin/stats', async (req, res) => {
    try {
        // A. Tổng doanh thu
        const [revenueRes] = await db.promise().query("SELECT SUM(amount) as total FROM payments");
        const totalRevenue = revenueRes[0].total || 0;

        // B. Tổng User
        const [usersRes] = await db.promise().query("SELECT COUNT(*) as total FROM users WHERE role = 'student'");
        const totalUsers = usersRes[0].total || 0;

        // C. Tổng Premium
        const [premiumRes] = await db.promise().query("SELECT COUNT(*) as total FROM users WHERE subscription_tier = 'premium'");
        const totalPremium = premiumRes[0].total || 0;

        // D. Giao dịch gần đây
        const [recentRes] = await db.promise().query(`
            SELECT p.*, u.username, u.email 
            FROM payments p 
            JOIN users u ON p.user_id = u.id 
            ORDER BY p.created_at DESC 
            LIMIT 5
        `);

        // E. (FIXED) DOANH THU THEO THÁNG
        // Sửa lỗi: Dùng MIN(created_at) để sắp xếp thay vì created_at
        const [monthlyRes] = await db.promise().query(`
            SELECT 
                DATE_FORMAT(created_at, '%m-%Y') as month_year,
                SUM(amount) as total
            FROM payments
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
            GROUP BY month_year
            ORDER BY MIN(created_at) ASC
        `);

        res.json({
            totalRevenue,
            totalUsers,
            totalPremium,
            recentPayments: recentRes,
            monthlyStats: monthlyRes
        });
    } catch (err) {
        console.error("❌ Lỗi API Stats:", err); // In lỗi ra terminal để dễ debug
        res.status(500).json({ error: err.message });
    }
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});