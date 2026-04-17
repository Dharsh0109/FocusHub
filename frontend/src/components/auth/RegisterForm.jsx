import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { useState } from 'react';

export default function RegisterForm({ onSuccess }) {
  const { register: registerUser } = useAuth();
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser(data);
      toast.success('Account created! Welcome to FocusHub 🎯');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Username</label>
          <input {...register('username', { required: true, minLength: 3, maxLength: 20, pattern: /^[a-zA-Z0-9]+$/ })} className="input" placeholder="johndoe" />
          {errors.username && <p className="text-red-400 text-xs mt-1">3-20 alphanumeric chars</p>}
        </div>
        <div>
          <label className="label">Display Name</label>
          <input {...register('displayName')} className="input" placeholder="John Doe" />
        </div>
      </div>
      <div>
        <label className="label">Email</label>
        <input {...register('email', { required: true })} type="email" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label className="label">Password</label>
        <input {...register('password', { required: true, minLength: 6 })} type="password" className="input" placeholder="Min 6 characters" />
        {errors.password && <p className="text-red-400 text-xs mt-1">Minimum 6 characters</p>}
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
}
