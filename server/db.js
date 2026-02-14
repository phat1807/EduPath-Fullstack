const mysql = require('mysql2');
require('dotenv').config();

// --- 1. Hiển thị thông số kết nối (để debug) ---
if (require.main === module) {
    console.log("-----------------------------------------");
    console.log("🔍 ĐANG KIỂM TRA KẾT NỐI DATABASE:");
    console.log("👉 Host:", process.env.DB_HOST);
    console.log("👉 User:", process.env.DB_USER);
    console.log("👉 Database:", process.env.DB_NAME);
    console.log("-----------------------------------------");
}

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306 // Thêm dự phòng port nếu quên
});

connection.connect((err) => {
    if (err) {
        console.error('❌ Kết nối Database thất bại: ' + err.stack);
        return;
    }

    // Chỉ hiện dòng này nếu file chạy độc lập (để đỡ rác log server)
    if (require.main === module) {
        console.log('✅ Đã kết nối MySQL thành công! ID: ' + connection.threadId);

        // --- 2. LOGIC LẤY DANH SÁCH USER (Chỉ chạy khi gõ node db.js) ---
        console.log("\n📋 Đang tải danh sách Users...");
        const sql = "SELECT * FROM users";

        connection.query(sql, (err, results) => {
            if (err) {
                console.error("❌ Lỗi lấy dữ liệu:", err.message);
            } else {
                console.log(`🎉 Tìm thấy ${results.length} người dùng:\n`);
                // console.table giúp hiển thị bảng cực đẹp trong terminal
                console.table(results);
            }
            // Đóng kết nối ngay sau khi lấy xong (để terminal không bị treo)
            connection.end();
        });
    } else {
        // Nếu được gọi từ server/index.js thì chỉ báo ngắn gọn
        console.log('✅ MySQL Connected!');
    }
});

module.exports = connection;