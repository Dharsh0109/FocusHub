import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GoogleAuthButton from './GoogleAuthButton';

export default function RegisterForm({ onSuccess }) {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser({
        email: data.email,
        username: data.username,
        password: data.password,
        phone: data.phone,
        displayName: data.username,
      });
      toast.success('Account created! Welcome to FocusHub 🎯');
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
      <GoogleAuthButton onSuccess={handleGoogleSuccess} label="Sign up with Google" />

      <div className="auth-divider">
        <span>or register with email</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
        <div className="auth-field">
          <label className="auth-label">Email Address</label>
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
            })}
            type="email"
            className={`auth-input${errors.email ? ' auth-input-error' : ''}`}
            placeholder="you@example.com"
            autoComplete="email"
          />
          {errors.email && <p className="auth-error">{errors.email.message}</p>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Phone Number (optional)</label>
          <input
            {...register('phone', {
              pattern: { value: /^\+?[0-9\s\-()]{7,15}$/, message: 'Enter a valid phone number' },
            })}
            type="tel"
            className={`auth-input${errors.phone ? ' auth-input-error' : ''}`}
            placeholder="+1 (555) 000-0000"
            autoComplete="tel"
          />
          {errors.phone && <p className="auth-error">{errors.phone.message}</p>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Username</label>
          <input
            {...register('username', {
              required: 'Username is required',
              minLength: { value: 3, message: 'Minimum 3 characters' },
              maxLength: { value: 20, message: 'Maximum 20 characters' },
              pattern: { value: /^[a-zA-Z0-9_]+$/, message: 'Letters, numbers, underscores only' },
            })}
            type="text"
            className={`auth-input${errors.username ? ' auth-input-error' : ''}`}
            placeholder="johndoe"
            autoComplete="username"
          />
          {errors.username && <p className="auth-error">{errors.username.message}</p>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Password</label>
          <div className="auth-input-wrap">
            <input
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Minimum 6 characters' },
              })}
              type={showPassword ? 'text' : 'password'}
              className={`auth-input${errors.password ? ' auth-input-error' : ''}`}
              placeholder="Min 6 characters"
              autoComplete="new-password"
            />
            <button type="button" className="auth-eye" onClick={() => setShowPassword(v => !v)}>
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.password && <p className="auth-error">{errors.password.message}</p>}
        </div>

        <div className="auth-field">
          <label className="auth-label">Confirm Password</label>
          <div className="auth-input-wrap">
            <input
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (v) => v === password || 'Passwords do not match',
              })}
              type={showConfirm ? 'text' : 'password'}
              className={`auth-input${errors.confirmPassword ? ' auth-input-error' : ''}`}
              placeholder="Re-enter password"
              autoComplete="new-password"
            />
            <button type="button" className="auth-eye" onClick={() => setShowConfirm(v => !v)}>
              {showConfirm ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.confirmPassword && <p className="auth-error">{errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" disabled={loading} className="auth-btn-primary">
          {loading ? <span className="auth-spinner" /> : 'Create Account'}
        </button>
      </form>
    </div>
  );
}
