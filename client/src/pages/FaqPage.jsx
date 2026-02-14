// src/pages/FaqPage.jsx
import React from 'react';
import { Card, Typography, Collapse, Space } from 'antd';

const { Title, Paragraph, Text } = Typography;
const { Panel } = Collapse;

const faqData = [
  {
    key: '1',
    question: 'EduPath là gì?',
    answer: 'EduPath là nền tảng hướng nghiệp thông minh, giúp học sinh khám phá tiềm năng bản thân, tìm hiểu ngành nghề, trường học và xây dựng lộ trình học tập phù hợp để đạt được mục tiêu.',
  },
  {
    key: '2',
    question: 'Bài test tính cách/năng lực có chính xác không?',
    answer: 'Các bài test của EduPath được xây dựng dựa trên các mô hình tâm lý học uy tín (như Holland RIASEC, MBTI). Kết quả mang tính tham khảo, giúp bạn hiểu rõ hơn về bản thân, nhưng quyết định cuối cùng về ngành nghề nên dựa trên nhiều yếu tố khác nữa.',
  },
  {
    key: '3',
    question: 'Làm thế nào để mở khóa Lộ trình học tập?',
    answer: 'Sau khi hoàn thành bài test đánh giá năng lực, bạn sẽ có tùy chọn mở khóa Lộ trình học tập cá nhân hóa. Hiện tại, tính năng này có thể yêu cầu một khoản phí nhỏ để duy trì hoạt động.',
  },
  {
    key: '4',
    question: 'Thông tin trường đại học có được cập nhật thường xuyên không?',
    answer: 'Chúng tôi cố gắng cập nhật thông tin về các trường đại học (điểm chuẩn, học phí, ngành học) thường xuyên nhất có thể. Tuy nhiên, thông tin chính xác và mới nhất luôn được công bố trên website chính thức của từng trường.',
  },
  {
    key: '5',
    question: 'Làm sao để liên kết tài khoản với phụ huynh?',
    answer: 'Trong trang "Bảng điều khiển" (Dashboard) của học sinh, bạn sẽ tìm thấy một mã liên kết duy nhất. Hãy gửi mã này cho phụ huynh để họ có thể nhập vào tài khoản của mình và theo dõi tiến trình của bạn.',
  },
];

export default function FaqPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card bordered={false} className="shadow-lg rounded-2xl">
        <div className="p-6 md:p-8">
          <Title level={2} className="text-center mb-8">Câu Hỏi Thường Gặp (FAQ)</Title>
          <Paragraph className="text-center text-gray-600 mb-10">
            Tìm câu trả lời cho các thắc mắc phổ biến về cách sử dụng nền tảng EduPath.
          </Paragraph>

          <Collapse accordion defaultActiveKey={['1']} ghost>
            {faqData.map(item => (
              <Panel header={<Text strong>{item.question}</Text>} key={item.key} className="bg-gray-50 mb-4 rounded-lg">
                <Paragraph className="text-gray-700">{item.answer}</Paragraph>
              </Panel>
            ))}
          </Collapse>

          <Paragraph className="text-center mt-10 text-gray-500">
            Không tìm thấy câu trả lời? Vui lòng <a href="#" onClick={(e) => { e.preventDefault(); /* Logic mở contact modal ở đây nếu cần */ }}>liên hệ bộ phận hỗ trợ</a>.
          </Paragraph>
        </div>
      </Card>
    </div>
  );
}