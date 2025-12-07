// Entrada da aplicação Next.js
import '../styles/globals.css';
import { ToastProvider } from '../components/Toast';
import { ThemeProvider } from '../components/ThemeContext';
import { ConfirmProvider } from '../components/ConfirmModal';

function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <ConfirmProvider>
        <ToastProvider>
          <Component {...pageProps} />
        </ToastProvider>
      </ConfirmProvider>
    </ThemeProvider>
  );
}

export default MyApp;
