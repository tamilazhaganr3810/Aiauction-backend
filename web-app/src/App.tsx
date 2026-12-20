import { AuthProvider } from './store/authStore';
import { ToastProvider } from './store/toastStore';
import { AppRouter } from './routes/AppRouter';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
