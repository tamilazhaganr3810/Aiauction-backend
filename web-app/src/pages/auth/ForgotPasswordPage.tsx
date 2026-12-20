import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft } from 'lucide-react';
import { authService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { Button, Card, Input } from '../../components/ui';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const em = email.trim();
    const pw = newPassword.trim();

    if (!em || !pw) {
      showToast('Please enter email and new password', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.forgotPassword(em, pw);
      if (res.status?.toLowerCase() === 'success') {
        showToast(res.message || 'Password updated successfully', 'success');
        navigate('/login', { replace: true });
      } else {
        showToast(res.message || 'Password update failed', 'error');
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
        <h1 className="text-2xl font-bold tracking-tight text-white">Reset Password</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Enter your registered email and choose a new password
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="fp-email"
            label="Email"
            type="email"
            placeholder="user@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
          />

          <Input
            id="fp-password"
            label="New Password"
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
          />

          <Button type="submit" fullWidth loading={loading}>
            Update Password
          </Button>
        </form>
      </Card>

      <div className="text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f5d7a1] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
