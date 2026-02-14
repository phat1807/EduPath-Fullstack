// src/pages/PrivacyPolicyPage.jsx
import React from 'react';
import { Card, Typography, Space } from 'antd';

const { Title, Paragraph } = Typography; // Removed unused 'Text'

export default function PrivacyPolicyPage() {
  const today = new Date(); // Get current date
  // Format date as DD/MM/YYYY (Vietnamese standard)
  const formattedDate = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;
  const supportEmail = "support@edupath.vn"; // Define support email

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card bordered={false} className="shadow-lg rounded-2xl">
        <div className="p-6 md:p-8">
          <Title level={2} className="text-center mb-8">Chính Sách Bảo Mật</Title>
          {/* *** UPDATED DATE *** */}
          <Paragraph className="text-center text-gray-500 mb-6">Cập nhật lần cuối: {formattedDate}</Paragraph>

          <Space direction="vertical" size="large">
            <section>
              <Title level={4}>1. Giới thiệu</Title>
              <Paragraph>
                Chào mừng bạn đến với EduPath. Chúng tôi cam kết bảo vệ quyền riêng tư của người dùng. Chính sách Bảo mật này giải thích cách chúng tôi thu thập, sử dụng, tiết lộ và bảo vệ thông tin của bạn khi bạn truy cập nền tảng của chúng tôi.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>2. Thu thập thông tin</Title>
              <Paragraph>
                Chúng tôi có thể thu thập thông tin cá nhân mà bạn cung cấp trực tiếp cho chúng tôi, chẳng hạn như tên, địa chỉ email, số điện thoại, thông tin học vấn (lớp, khối thi, điểm số), kết quả bài test tính cách/năng lực, và sở thích cá nhân khi bạn đăng ký tài khoản, làm bài test, cập nhật hồ sơ hoặc liên hệ với chúng tôi.
              </Paragraph>
              <Paragraph>
                Chúng tôi cũng có thể thu thập thông tin tự động khi bạn sử dụng nền tảng, ví dụ như địa chỉ IP, loại trình duyệt, hệ điều hành, trang bạn truy cập, thời gian truy cập.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>3. Sử dụng thông tin</Title>
              <Paragraph>
                Thông tin chúng tôi thu thập được sử dụng để:
                <ul className="list-disc list-inside mt-2 space-y-1"> {/* Added list styling */}
                  <li>Cung cấp, vận hành và duy trì nền tảng EduPath.</li>
                  <li>Cá nhân hóa trải nghiệm của bạn (ví dụ: gợi ý ngành nghề, trường học, tạo lộ trình).</li>
                  <li>Xử lý các bài test và cung cấp kết quả, phân tích.</li>
                  <li>Cho phép phụ huynh liên kết và theo dõi tiến trình (nếu được sự đồng ý).</li>
                  <li>Giao tiếp với bạn, bao gồm trả lời yêu cầu hỗ trợ và gửi thông báo cập nhật.</li>
                  <li>Phân tích việc sử dụng nền tảng để cải thiện dịch vụ.</li>
                  <li>Ngăn chặn gian lận và đảm bảo an ninh.</li>
                </ul>
              </Paragraph>
            </section>

             <section>
              <Title level={4}>4. Chia sẻ thông tin</Title>
              <Paragraph>
                Chúng tôi không bán hoặc cho thuê thông tin cá nhân của bạn cho bên thứ ba. Chúng tôi chỉ có thể chia sẻ thông tin trong các trường hợp hạn chế sau: với các nhà cung cấp dịch vụ cần thiết để vận hành nền tảng (ví dụ: lưu trữ đám mây), khi có yêu cầu pháp lý, hoặc trong trường hợp sáp nhập/mua lại công ty. Khi liên kết tài khoản, phụ huynh có thể xem thông tin học tập và tiến trình của học sinh liên kết.
              </Paragraph>
            </section>

             <section>
              <Title level={4}>5. Bảo mật thông tin</Title>
              <Paragraph>
                Chúng tôi áp dụng các biện pháp bảo mật hợp lý về mặt hành chính, kỹ thuật và vật lý để bảo vệ thông tin cá nhân của bạn khỏi bị truy cập, sử dụng hoặc tiết lộ trái phép. Tuy nhiên, không có phương thức truyền tải qua Internet hoặc lưu trữ điện tử nào là an toàn 100%.
              </Paragraph>
            </section>

             <section>
              <Title level={4}>6. Quyền của bạn</Title>
              <Paragraph>
                Bạn có quyền truy cập, sửa đổi hoặc yêu cầu xóa thông tin cá nhân của mình. Vui lòng liên hệ với chúng tôi qua <a href={`mailto:${supportEmail}`} className="text-blue-600 hover:underline">{supportEmail}</a> để thực hiện các quyền này.
                 {/* *** UPDATED EMAIL *** */}
              </Paragraph>
            </section>

            <section>
              <Title level={4}>7. Thay đổi chính sách</Title>
              <Paragraph>
                Chúng tôi có thể cập nhật Chính sách Bảo mật này theo thời gian. Chúng tôi sẽ thông báo cho bạn về bất kỳ thay đổi nào bằng cách đăng chính sách mới trên trang này và cập nhật ngày "Cập nhật lần cuối".
              </Paragraph>
            </section>

            <section>
              <Title level={4}>8. Liên hệ</Title>
              <Paragraph>
                Nếu bạn có bất kỳ câu hỏi nào về Chính sách Bảo mật này, vui lòng liên hệ với chúng tôi tại <a href={`mailto:${supportEmail}`} className="text-blue-600 hover:underline">{supportEmail}</a>.
                 {/* *** UPDATED EMAIL *** */}
              </Paragraph>
            </section>
          </Space>
        </div>
      </Card>
    </div>
  );
}