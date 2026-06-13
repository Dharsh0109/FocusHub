import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { useState } from 'react';

export default function GoogleOnboarding() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { googleLogin } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const googleData = state?.googleData;
  const accessToken = state?.accessToken;

  // If someone lands here without Google data, redirect to login
  if (!googleData || !accessToken) {
    navigate('/login', { replace: true });
    return null;
  }

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await googleLogin(accessToken, {
        email: googleData.email,
        name: googleData.name,
        picture: googleData.picture,
        username: data.username,
      });
      toast.success('Account created! Welcome to FocusHub 🎯');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo-icon">🎯</span>
          <span className="auth-logo-text">FocusHub</span>
        </div>

        <h1 className="auth-title">One last step</h1>
        <p className="auth-subtitle">Choose a username to complete your account</p>

        {/* Google account info */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: '#F8FAFC', borderRadius: 10, padding: '12px 14px',
          border: '1px solid #E2E8F0', marginBottom: 24,
        }}>
          {googleData.picture ? (
            <img src={googleData.picture} alt="avatar" style={{ width: 40, height: 40, borderRadius: '50%' }} />
          ) : (
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: '#4F46E5', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 18,
            }}>
              {googleData.name?.[0]?.toUpperCase() || 'G'}
            </div>
          )}
          <div>
            <p style={{ margin: 0, fontWeight: 600, color: '#0F172A', fontSize: 14 }}>{googleData.name}</p>
            <p style={{ margin: 0, color: '#64748B', fontSize: 12 }}>{googleData.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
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
              autoFocus
              autoComplete="username"
            />
            {errors.username && <p className="auth-error">{errors.username.message}</p>}
          </div>

          <button type="submit" disabled={loading} className="auth-btn-primary">
            {loading ? <span className="auth-spinner" /> : 'Complete Sign Up'}
          </button>
        </form>

        <p className="auth-footer">
          Wrong account?{' '}
          <button
            onClick={() => navigate('/login')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            className="auth-link"
          >
            Go back
          </button>
        </p>
      </div>
    </div>
  );
}
