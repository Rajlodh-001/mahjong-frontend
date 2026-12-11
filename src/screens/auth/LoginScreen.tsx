import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppDispatch } from '@/app/hooks';
import { normalizeApiError } from '@/lib/http/axiosClient';
import { signIn } from '@/modules/session/sessionApi';
import { signedIn } from '@/modules/session/sessionSlice';
import { Button } from '@/components';

interface LoginValues {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>();

  const onSubmit = async (values: LoginValues) => {
    try {
      const tokens = await signIn(values.email.trim(), values.password);
      dispatch(signedIn(tokens));
      navigate('/');
    } catch (error) {
      toast.error(normalizeApiError(error).message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <h1 className="typo-h2">Sign in</h1>
        <p className="typo-body mt-0.5">Access your parlor dashboard.</p>
      </div>

      <div className="space-y-1.5">
        <label className="typo-label block">Email</label>
        <input
          type="email"
          placeholder="manager@margaery.club"
          className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--color-primary)]"
          {...register('email', { required: 'Email is required' })}
        />
        {errors.email && (
          <p className="text-xs text-[var(--color-danger)]">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="typo-label block">Password</label>
        <input
          type="password"
          placeholder="••••••••"
          className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--color-primary)]"
          {...register('password', { required: 'Password is required' })}
        />
        {errors.password && (
          <p className="text-xs text-[var(--color-danger)]">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}
