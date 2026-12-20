import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { authService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { isValidGmail, isValidPassword } from '../../utils/validators';
import { Button, Card, Input } from '../../components/ui';

export function LoginPage() {
  const [mode, setMode] = useState<'user' | 'admin'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      showToast(
        mode === 'admin'
          ? 'Please enter admin email and password'
          : 'Please enter email and password',
        'error'
      );
      return;
    }

    if (mode === 'user') {
      if (!isValidGmail(trimmedEmail)) {
        showToast('Invalid email id (must start lowercase and end with @gmail.com)', 'error');
        return;
      }
      if (!isValidPassword(trimmedPassword)) {
        showToast('Password must be at least 6 characters and alphanumeric', 'error');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await authService.login(trimmedEmail, trimmedPassword);
      if (res.status?.toLowerCase() === 'success' && res.user) {
        if (mode === 'admin') {
          if (res.user.role?.toLowerCase() !== 'admin') {
            showToast('Invalid admin credentials', 'error');
            return;
          }
          setUser(res.user);
          showToast('Welcome back, Admin', 'success');
          navigate('/admin', { replace: true });
        } else {
          setUser(res.user);
          showToast('Welcome back!', 'success');
          navigate(res.user.role === 'admin' ? '/admin' : '/home', { replace: true });
        }
      } else {
        showToast(
          res.message || (mode === 'admin' ? 'Invalid admin credentials' : 'Login failed'),
          'error'
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">Let&apos;s Sign In</h1>
        <p className="mt-1 text-sm text-neutral-400">Welcome back, you&apos;ve been missed!</p>
      </div>

      <Card>
        <div
          className="mb-6 grid grid-cols-2 rounded-xl bg-[#1e1e24] p-1"
          role="tablist"
          aria-label="Login role"
        >
          <button
            type="button"
            onClick={() => setMode('user')}
            className={`rounded-lg py-2 text-sm font-semibold transition-all cursor-pointer ${
              mode === 'user'
                ? 'bg-[#141418] text-[#f5d7a1] shadow'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            User Login
          </button>
          <button
            type="button"
            onClick={() => setMode('admin')}
            className={`rounded-lg py-2 text-sm font-semibold transition-all cursor-pointer ${
              mode === 'admin'
                ? 'bg-[#141418] text-[#f5d7a1] shadow'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Admin Login
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="login-email"
            label="Email"
            type="email"
            placeholder={mode === 'admin' ? 'admin@example.com' : 'user@gmail.com'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            leftIcon={<Mail className="h-4 w-4" />}
          />

          <Input
            id="login-password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            leftIcon={<Lock className="h-4 w-4" />}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          {mode === 'user' && (
            <div className="text-center">
              <Link
                to="/forgot-password"
                className="text-xs text-neutral-400 hover:text-[#f5d7a1]"
              >
                Forgot Password?
              </Link>
            </div>
          )}

          <Button type="submit" fullWidth loading={loading}>
            Login
          </Button>
        </form>
      </Card>

      {mode === 'user' && (
        <p className="text-center text-sm text-neutral-400">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#f5d7a1] hover:underline">
            Register
          </Link>
        </p>
      )}
    </div>
  );
}
