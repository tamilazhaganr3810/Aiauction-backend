import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, ArrowLeft } from 'lucide-react';
import { authService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { isValidGmail, isValidPassword } from '../../utils/validators';
import { Button, Card, Input } from '../../components/ui';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim();
    const pw = password.trim();

    if (!n || !em || !pw) {
      showToast('Please fill all fields', 'error');
      return;
    }
    if (!isValidGmail(em)) {
      showToast('Invalid email id (must start lowercase and end with @gmail.com)', 'error');
      return;
    }
    if (!isValidPassword(pw)) {
      showToast('Password must be at least 6 alphanumeric characters', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.register(n, em, pw);
      if (res.status?.toLowerCase() === 'success') {
        showToast('Registration successful! Please sign in.', 'success');
        navigate('/login', { replace: true });
      } else {
        showToast(res.message || 'Registration failed', 'error');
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
        <h1 className="text-2xl font-bold tracking-tight text-white">Create Account</h1>
        <p className="mt-1 text-sm text-neutral-400">Join AI Auction to explore curated listings</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="reg-name"
            label="Full Name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<UserIcon className="h-4 w-4" />}
          />

          <Input
            id="reg-email"
            label="Gmail Address"
            type="email"
            placeholder="name@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
          />

          <Input
            id="reg-password"
            label="Password (6+ alphanumeric chars)"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
          />

          <Button type="submit" fullWidth loading={loading}>
            Register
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
