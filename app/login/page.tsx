import { AuthForm } from '@/components/auth-form';

export const dynamic = 'force-dynamic';

export default function Login() {
  const signInUnavailable = !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32;
  return <AuthForm mode="login" signInUnavailable={signInUnavailable} />;
}
