import {StrictMode} from 'react';
import {ConfigProvider, theme as antTheme} from 'antd';
import {Provider} from 'react-redux';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';

import {store} from './config/store';
import 'antd/dist/reset.css';
import './index.css';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const theme = {
  algorithm: antTheme.darkAlgorithm,
  token: {
    borderRadius: 6,
    colorBgBase: '#09090B', // --surface2
    colorBorder: '#27272A', // --border
    colorError: '#ef4444',
    colorInfo: '#0cdeed',
    colorPrimary: '#0cdeed', // --primary
    colorSuccess: '#10b981',
    colorText: '#fafafa', // --text1
    colorTextSecondary: '#d4d4d8', // --text2
    colorWarning: '#f59e0b',
    fontFamily: 'Sora, sans-serif',
  },
  components: {
    Table: {
      colorBgContainer: '#18181B', // --surface
      headerBg: '#27272A', // --surface3
    },
    Modal: {
      contentBg: '#18181B', // --surface
      headerBg: '#18181B', // --surface
    },
  },
};

createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Provider store={store}>
        <ConfigProvider theme={theme}>
          <BrowserRouter future={{v7_startTransition: true, v7_relativeSplatPath: true}}>
            <ErrorBoundary>
              <App />
            </ErrorBoundary>
          </BrowserRouter>
        </ConfigProvider>
      </Provider>
    </StrictMode>,
);
