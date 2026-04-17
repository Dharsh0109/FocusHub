import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/common/Navbar';

const features = [
  { icon: '⏱️', title: 'Synchronized Pomodoro', desc: 'Study in sync with your room. Shared timers keep everyone focused together.' },
  { icon: '💬', title: 'Real-time Chat', desc: 'Communicate during breaks. Chat is available between focus sessions.' },
  { icon: '🎨', title: 'Collaborative Whiteboard', desc: 'Solve problems together on a shared canvas with real-time drawing.' },
  { icon: '📊', title: 'Focus Analytics', desc: 'Track your productivity with detailed charts and streak tracking.' },
  { icon: '✅', title: 'Task Manager', desc: 'Manage personal and room tasks with priorities and due dates.' },
  { icon: '🏆', title: 'Leaderboard', desc: 'Earn points for focus sessions and compete with study partners.' },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <div className="text-6xl mb-4">🎯</div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-focus-500 bg-clip-text text-transparent">
            FocusHub
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            The advanced virtual study room platform. Study together, stay focused, and track your productivity in real-time.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/register" className="btn-primary px-8 py-3 text-lg">Get Started Free</Link>
            <Link to="/login" className="btn-ghost px-8 py-3 text-lg border border-gray-700">Sign In</Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card hover:border-gray-700 transition-colors"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
