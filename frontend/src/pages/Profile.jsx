import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';
import { usersApi } from '../services/api';
import { SUBJECTS } from '../utils/helpers';
import { toast } from 'react-toastify';

const TIMEZONES = [
  'UTC','America/New_York','America/Chicago','America/Denver','America/Los_Angeles',
  'America/Sao_Paulo','Europe/London','Europe/Paris','Europe/Berlin','Europe/Moscow',
  'Asia/Dubai','Asia/Kolkata','Asia/Singapore','Asia/Tokyo','Asia/Shanghai','Australia/Sydney','Pacific/Auckland',
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { register, handleSubmit, setValue, watch } = useForm();
  const interests = watch('interests', []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setValue('displayName', user.displayName || '');
    setValue('bio', user.bio || '');
    setValue('goals', user.goals || '');
    setValue('timezone', user.timezone || 'UTC');
    setValue('interests', user.interests || []);
  }, [user, setValue]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const updated = await usersApi.updateProfile(data);
      updateUser(updated);
      toast.success('Profile updated! 🤝');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleInterest = (subject) => {
    const current = interests || [];
    setValue('interests', current.includes(subject) ? current.filter(s => s !== subject) : [...current, subject]);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* Profile header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-2xl font-bold text-white shrink-0">
            {(user.displayName || user.username || 'U')[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{user.displayName || user.username}</h1>
            <p className="text-slate-400 text-sm">@{user.username}</p>
            <div className="flex gap-4 mt-1">
              <span className="text-xs text-indigo-600 font-medium">🏆 {user.totalPoints} points</span>
              <span className="text-xs text-orange-500 font-medium">🔥 {user.currentStreak} day streak</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="font-semibold text-slate-800">Personal Info</h2>
            <div>
              <label className="label">Display Name</label>
              <input {...register('displayName')} className="input" placeholder="Your display name" />
            </div>
            <div>
              <label className="label">Bio</label>
              <textarea {...register('bio')} className="input resize-none" rows={3} placeholder="Tell others about yourself..." />
            </div>
            <div>
              <label className="label">Study Goals</label>
              <textarea {...register('goals')} className="input resize-none" rows={2} placeholder="What are you working towards?" />
            </div>
            <div>
              <label className="label">Timezone</label>
              <select {...register('timezone')} className="input">
                {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h2 className="font-semibold text-slate-800 mb-1">Interests</h2>
            <p className="text-xs text-slate-400 mb-3">Used for study partner matching — select all that apply.</p>
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((s) => {
                const selected = (interests || []).includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleInterest(s)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
                      selected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                    }`}
                  >
                    {selected && <span className="mr-1">✓</span>}
                    {s}
                  </button>
                );
              })}
            </div>
            {(interests || []).length > 0 && (
              <p className="text-xs text-slate-400 mt-2">{(interests || []).length} selected</p>
            )}
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
