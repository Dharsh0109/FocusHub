export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export const formatRelative = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return formatDate(date);
};

export const PRIORITY_COLORS = {
  low: 'bg-green-900 text-green-300',
  medium: 'bg-yellow-900 text-yellow-300',
  high: 'bg-red-900 text-red-300',
};

export const SUBJECTS = ['Mathematics', 'Science', 'Programming', 'Languages', 'History', 'Arts', 'Business', 'Other'];

export const POMODORO_PRESETS = [
  { label: '25/5', focusMins: 25, breakMins: 5 },
  { label: '50/10', focusMins: 50, breakMins: 10 },
  { label: '90/20', focusMins: 90, breakMins: 20 },
];
