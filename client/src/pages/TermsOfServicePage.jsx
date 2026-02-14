// src/pages/TermsOfServicePage.jsx
import React from 'react';
import { Card, Typography, Space } from 'antd';

const { Title, Paragraph } = Typography; // Removed unused 'Text'

export default function TermsOfServicePage() {
  const today = new Date(); // Get current date
  // Format date as DD/MM/YYYY (Vietnamese standard)
  const formattedDate = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;
  const supportEmail = "support@edupath.vn"; // Define support email

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card bordered={false} className="shadow-lg rounded-2xl">
        <div className="p-6 md:p-8">
          <Title level={2} className="text-center mb-8">Điều Khoản Sử Dụng</Title>
          {/* *** UPDATED DATE *** */}
          <Paragraph className="text-center text-gray-500 mb-6">Cập nhật lần cuối: {formattedDate}</Paragraph>

          <Space direction="vertical" size="large">
            <section>
              <Title level={4}>1. Chấp nhận Điều khoản</Title>
              <Paragraph>
                Bằng cách truy cập hoặc sử dụng nền tảng EduPath ("Dịch vụ"), bạn đồng ý bị ràng buộc bởi các Điều khoản Sử dụng này ("Điều khoản"). Nếu bạn không đồng ý với bất kỳ phần nào của Điều khoản, bạn không được phép truy cập Dịch vụ.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>2. Mô tả Dịch vụ</Title>
              <Paragraph>
                EduPath cung cấp một nền tảng trực tuyến giúp học sinh khám phá năng lực, sở thích, tìm hiểu thông tin hướng nghiệp, ngành nghề, trường đại học và xây dựng lộ trình học tập cá nhân. Dịch vụ bao gồm các bài test, thông tin tham khảo, công cụ lập kế hoạch và tính năng liên kết tài khoản.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>3. Tài khoản Người dùng</Title>
              <Paragraph>
                Bạn cần đăng ký tài khoản để truy cập đầy đủ các tính năng. Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và mọi hoạt động diễn ra dưới tài khoản của mình. Bạn phải cung cấp thông tin chính xác và cập nhật khi đăng ký. Bạn không được phép sử dụng tài khoản của người khác mà không có sự cho phép.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>4. Sử dụng Hợp lệ</Title>
              <Paragraph>
                Bạn đồng ý chỉ sử dụng Dịch vụ cho các mục đích hợp pháp và phù hợp với các Điều khoản này. Bạn không được: sử dụng Dịch vụ theo bất kỳ cách nào vi phạm pháp luật; đăng tải nội dung sai lệch, lừa đảo, phỉ báng, tục tĩu hoặc gây khó chịu; can thiệp hoặc phá vỡ tính toàn vẹn hoặc hiệu suất của Dịch vụ; cố gắng truy cập trái phép vào Dịch vụ hoặc các hệ thống liên quan; mạo danh bất kỳ cá nhân hoặc tổ chức nào.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>5. Nội dung và Sở hữu Trí tuệ</Title>
              <Paragraph>
                Tất cả nội dung trên Dịch vụ, bao gồm văn bản, đồ họa, logo, bài test, thuật toán, giao diện người dùng, là tài sản của EduPath hoặc các bên cấp phép và được bảo vệ bởi luật sở hữu trí tuệ. Bạn không được sao chép, sửa đổi, phân phối lại, bán, cấp phép lại hoặc tạo ra các tác phẩm phái sinh từ nội dung của chúng tôi mà không có sự đồng ý trước bằng văn bản.
              </Paragraph>
              <Paragraph>
                Nội dung do người dùng tạo ra (ví dụ: thông tin hồ sơ, sở thích) vẫn thuộc về người dùng, nhưng bạn cấp cho EduPath quyền không độc quyền, miễn phí bản quyền, trên toàn thế giới để sử dụng, sao chép, sửa đổi (cho mục đích định dạng), hiển thị và phân phối nội dung đó chỉ nhằm mục đích cung cấp và cải thiện Dịch vụ.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>6. Giới hạn Trách nhiệm</Title>
              <Paragraph>
                Dịch vụ được cung cấp "nguyên trạng" và "sẵn có". EduPath không đưa ra bất kỳ bảo đảm nào, dù rõ ràng hay ngụ ý, về hoạt động của Dịch vụ hoặc thông tin, nội dung, tài liệu có trên đó. Bạn đồng ý rõ ràng rằng việc sử dụng Dịch vụ là rủi ro của riêng bạn. Thông tin hướng nghiệp, kết quả test chỉ mang tính tham khảo và không thay thế cho tư vấn chuyên nghiệp. EduPath không chịu trách nhiệm cho bất kỳ quyết định nào của bạn dựa trên thông tin từ Dịch vụ. Trong phạm vi tối đa pháp luật cho phép, EduPath, giám đốc, nhân viên, đối tác, đại lý, nhà cung cấp hoặc chi nhánh của chúng tôi, sẽ không chịu trách nhiệm cho bất kỳ thiệt hại gián tiếp, ngẫu nhiên, đặc biệt, do hậu quả hoặc trừng phạt nào, bao gồm nhưng không giới hạn ở việc mất lợi nhuận, dữ liệu, hoặc các tổn thất vô hình khác, phát sinh từ (i) việc bạn truy cập hoặc sử dụng hoặc không thể truy cập hoặc sử dụng Dịch vụ; (ii) bất kỳ hành vi hoặc nội dung nào của bất kỳ bên thứ ba nào trên Dịch vụ.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>7. Chấm dứt</Title>
              <Paragraph>
                Chúng tôi có thể chấm dứt hoặc đình chỉ quyền truy cập của bạn vào Dịch vụ ngay lập tức, mà không cần thông báo trước hoặc chịu trách nhiệm pháp lý, vì bất kỳ lý do gì, bao gồm nhưng không giới hạn ở việc bạn vi phạm các Điều khoản này. Khi chấm dứt, quyền sử dụng Dịch vụ của bạn sẽ ngay lập tức chấm dứt.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>8. Thay đổi Điều khoản</Title>
              <Paragraph>
                Chúng tôi có quyền, theo quyết định riêng của mình, sửa đổi hoặc thay thế các Điều khoản này bất kỳ lúc nào. Nếu sửa đổi là quan trọng, chúng tôi sẽ cố gắng cung cấp thông báo ít nhất 30 ngày trước khi các điều khoản mới có hiệu lực bằng cách đăng thông báo trên Dịch vụ hoặc gửi email cho bạn. Việc bạn tiếp tục sử dụng Dịch vụ sau khi các sửa đổi đó có hiệu lực cấu thành sự chấp nhận của bạn đối với các điều khoản mới.
              </Paragraph>
            </section>

             <section>
              <Title level={4}>9. Luật áp dụng</Title>
              <Paragraph>
                Các Điều khoản này sẽ được điều chỉnh và giải thích theo luật pháp của Việt Nam, không tính đến các quy định về xung đột pháp luật.
              </Paragraph>
            </section>

            <section>
              <Title level={4}>10. Liên hệ</Title>
              <Paragraph>
                Nếu bạn có bất kỳ câu hỏi nào về các Điều khoản này, vui lòng liên hệ với chúng tôi tại <a href={`mailto:${supportEmail}`} className="text-blue-600 hover:underline">{supportEmail}</a>.
                 {/* *** UPDATED EMAIL *** */}
              </Paragraph>
            </section>
          </Space>
        </div>
      </Card>
    </div>
  );
}