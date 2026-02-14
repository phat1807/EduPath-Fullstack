import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import 'antd/dist/reset.css';
import './index.css';
import { AnimatePresence } from 'framer-motion'; // <-- THÊM MỚI

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#3B82F6',
          colorSuccess: '#10B981',
          colorWarning: '#F59E0B',
          colorError: '#EF4444',
          colorInfo: '#3B82F6',
          colorTextBase: '#1F2937',
          colorTextSecondary: '#6B7280',
          colorTextTertiary: '#9CA3AF',
          colorBgBase: '#FFFFFF',
          colorBgContainer: '#FFFFFF',
          colorBgElevated: '#F9FAFB',
          colorBorder: '#E5E7EB',
          colorBorderSecondary: '#F3F4F6',
          borderRadius: 12,
          borderRadiusLG: 16,
          borderRadiusXL: 20,
          fontSize: 16,
          fontSizeLG: 18,
          fontSizeXL: 20,
          fontSizeHeading1: 48,
          fontSizeHeading2: 36,
          fontSizeHeading3: 24,
          fontSizeHeading4: 20,
          fontSizeHeading5: 18,
          lineHeight: 1.6,
          lineHeightLG: 1.8,
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          boxShadowSecondary: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          boxShadowTertiary: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        },
        components: {
          Button: {
            controlHeight: 48,
            controlHeightLG: 56,
            controlHeightSM: 40,
            borderRadius: 12,
            fontWeight: 600,
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
          },
          Card: {
            borderRadius: 16,
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            boxShadowTertiary: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          },
          Input: {
            controlHeight: 48,
            borderRadius: 12,
            paddingInline: 16,
          },
          Select: {
            controlHeight: 48,
            borderRadius: 12,
          },
          Typography: {
            titleMarginBottom: '0.5em',
            titleMarginTop: '0',
          },
          Layout: {
            bodyBg: '#F8FAFC',
            headerBg: '#FFFFFF',
            footerBg: '#F8FAFC',
          },
        },
      }}
    >
      {/* 1. SỬA LỖI SERVER */}
      <BrowserRouter basename="/edupath-web">
        <AppProvider>
          {/* 2. THÊM HIỆU ỨNG CHUYỂN TRANG */}
          <AnimatePresence mode="wait">
            <App />
          </AnimatePresence>
        </AppProvider>
      </BrowserRouter>
    </ConfigProvider>
  </StrictMode>,
);

