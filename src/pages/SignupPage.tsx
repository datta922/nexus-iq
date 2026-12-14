import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { BackButton } from '@/src/components/ui/BackButton';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { cn } from '@/src/lib/utils';

const signupSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().min(1, 'Work email is required').email('Enter a valid work email'),
    workspaceName: z.string().min(2, 'Workspace name is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupFormValues = z.infer<typeof signupSchema>;

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: 'Enter a password', score: 0, color: 'bg-[#E5E8ED]' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { label: 'Weak', score: 25, color: 'bg-[#D9534F]' };
  if (score === 2) return { label: 'Fair', score: 50, color: 'bg-[#D99A24]' };
  if (score === 3) return { label: 'Good', score: 75, color: 'bg-[#3985D6]' };
  return { label: 'Strong', score: 100, color: 'bg-[#159B68]' };
}

export function SignupPage() {
  const { signupDemo } = useAuth();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successName, setSuccessName] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      workspaceName: '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordVal = watch('password');
  const strength = getPasswordStrength(passwordVal || '');

  const onSubmit = (data: SignupFormValues) => {
    setSubmitting(true);
    window.setTimeout(() => {
      signupDemo({
        name: data.fullName,
        email: data.email,
        workspaceName: data.workspaceName,
      });
      setSuccessName(data.workspaceName);
      pushToast({
        title: 'Workspace created',
        description: `${data.workspaceName} initialized in demo session.`,
        variant: 'success',
      });
      setSubmitting(false);
      window.setTimeout(() => navigate('/dashboard'), 600);
    }, 350);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F5F6F8] dark:bg-[#0E1117]">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-[#20242D] text-white">
        <Link to="/" className="inline-flex w-fit">
          <NexusLogo size="lg" onDarkBg />
        </Link>
        <div className="space-y-4 max-w-md">
          <h1 className="font-display text-3xl font-bold leading-tight text-balance">
            Launch your connected engineering workspace.
          </h1>
          <p className="text-sm text-[#A6B0C2] leading-relaxed">
            Create a local demonstration workspace to explore DORA delivery metrics, PR review
            intelligence, SonarQube gates, and Jenkins pipeline stability.
          </p>
        </div>
        <p className="text-xs text-[#9299A5]">
          Demo workspace setup · Data stored locally in your browser.
        </p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <BackButton fallbackTo="/login" label="Back" />
            <ThemeToggle showLabel />
          </div>

          <div className="lg:hidden">
            <Link to="/">
              <NexusLogo />
            </Link>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#252A34] dark:text-[#F1F4F9]">
              Create Demo Workspace
            </h2>
            <p className="text-[13px] text-[#697386] dark:text-[#A6B0C2]">
              Provision an illustrative NexusIQ engineering organization.
            </p>
          </div>

          {successName ? (
            <div className="p-5 rounded-xl bg-[#ECFDF5] dark:bg-[#132C22] border border-[#BCEAD5] dark:border-[#1E4736] text-center space-y-2">
              <CheckCircle2 className="w-7 h-7 text-[#159B68] mx-auto" />
              <p className="text-sm font-semibold text-[#127C53] dark:text-[#34D399]">
                Workspace &ldquo;{successName}&rdquo; ready
              </p>
              <p className="text-xs text-[#697386] dark:text-[#A6B0C2]">
                Redirecting to Engineering Overview...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <Input
                label="Full Name"
                placeholder="Jordan Taylor"
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label="Work Email"
                type="email"
                placeholder="jordan@company.com"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label="Workspace Name"
                placeholder="Acme Platform Engineering"
                error={errors.workspaceName?.message}
                {...register('workspaceName')}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-[#252A34] dark:text-[#E2E8F0]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 8 characters"
                    className="w-full h-9 pl-3 pr-10 text-[13px] rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] bg-white dark:bg-[#161B24] text-[#252A34] dark:text-[#F1F4F9] placeholder:text-[#9299A5] focus:outline-none focus:ring-2 focus:ring-[#E87524]/30 focus:border-[#E87524]"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2.5 top-2 text-[#9299A5] hover:text-[#252A34] dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordVal && (
                  <div className="space-y-1 pt-1">
                    <div className="h-1.5 w-full rounded-full bg-[#ECEFF3] dark:bg-[#262E3D] overflow-hidden">
                      <div
                        className={cn('h-full transition-all duration-200', strength.color)}
                        style={{ width: `${strength.score}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#697386] dark:text-[#9299A5]">
                      Strength: <span className="font-medium">{strength.label}</span>
                    </p>
                  </div>
                )}
                {errors.password && (
                  <p className="text-xs text-[#D9534F]">{errors.password.message}</p>
                )}
              </div>

              <Input
                label="Confirm Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

              <Button type="submit" className="w-full" loading={submitting}>
                <span>Create Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </form>
          )}

          <p className="text-center text-xs text-[#697386] dark:text-[#9299A5]">
            Already have a session?{' '}
            <Link to="/login" className="font-medium text-[#E87524] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
