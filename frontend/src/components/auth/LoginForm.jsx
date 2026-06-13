import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GoogleAuthButton from './GoogleAuthButton';

export default function LoginForm({ onSuccess }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await login({ identifier: data.identifier, password: data.password });
      toast.success('Welcome back!');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = useCallback((result) => {
    if (result?.needsOnboarding) {
      navigate('/auth/onboarding', { state: { googleData: result.googleData, idToken: result.idToken } });
    } else {
      onSuccess?.();
    }
  }, [navigate, onSuccess]);

  return (
    <div className="auth-form-wrapper">
      <GoogleAuthButton onSuccess={handleGoogleSuccess} label="Continue with Google" />

      <div className="auth-divider">
        <span>or sign in with email</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
        <div className="auth-field">
          <label className="auth-label">Username or Email</label>
          <input
            {...register('identifier', { required: 'This field is required' })}
            type="text"
            className={`auth-input${errors.identifier ? ' auth-input-error' : ''}`}
            placeholder="johndoe or you@example.com"
            autoComplete="username"
          />
          {errors.identifier && <p className="auth-error">{errors.identifier.message}</p>}
        </div>

        <div className="auth-field">
          <div className="auth-label-row">
            <label className="auth-label">Password</label>
            <button type="button" onClick={() => toast.info('Password reset coming soon!')} className="auth-forgot">
              Forgot password?
            </button>
          </div>
          <div className="auth-input-wrap">
            <input
              {...register('password', { required: 'Password is required' })}
              type={showPassword ? 'text' : 'password'}
              className={`auth-input${errors.password ? ' auth-input-error' : ''}`}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button type="button" className="auth-eye" onClick={() => setShowPassword(v => !v)}>
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.password && <p className="auth-error">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={loading} className="auth-btn-primary">
          {loading ? <span className="auth-spinner" /> : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
