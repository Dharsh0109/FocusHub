import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/common/Navbar';

const features = [
  { icon: '⏱️', title: 'Synchronized Pomodoro', desc: 'Shared timers keep everyone focused together.', tint: '#E0E7FF' },
  { icon: '💬', title: 'Real-time Chat',         desc: 'Communicate during breaks between sessions.',  tint: '#DBEAFE' },
  { icon: '🎨', title: 'Collaborative Whiteboard', desc: 'Solve problems on a shared canvas.',         tint: '#FAF089' },
  { icon: '📊', title: 'Focus Analytics',         desc: 'Charts, streaks, and productivity insights.',  tint: '#DCFCE7' },
  { icon: '✅', title: 'Task Manager',            desc: 'Personal and room tasks with priorities.',     tint: '#F7F5F0' },
  { icon: '🏆', title: 'Leaderboard',             desc: 'Earn points and compete with study partners.', tint: '#FEE2E2' },
];

const fade = { hidden: { opacity: 0, y: 18 }, show: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08 } }) };

export default function Home() {
  return (
    <div className="min-h-screen bg-[#ECE9E4]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 pt-16 pb-28">

        {/* ── Hero Bento ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bento mb-4 relative overflow-hidden"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 70% 40%, #E0E7FF 0%, #FAF9F6 55%, #ECE9E4 100%)',
          }}
        >
          <div className="relative z-10 py-10 text-center">
            <span className="badge-butter mb-4 inline-block">STUDY PLATFORM</span>
            <h1 className="font-serif text-5xl md:text-6xl text-[#18181B] mb-4 leading-tight">
              Focus together.<br />
              <em>Achieve more.</em>
            </h1>
            <p className="text-[#71717A] text-lg mb-8 max-w-xl mx-auto">
              The advanced virtual study room — synchronized timers, real-time chat, collaborative whiteboard, and deep analytics.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link to="/register" className="btn-primary px-8 py-3 text-base">Get Started Free</Link>
              <Link to="/login"    className="btn-ghost   px-8 py-3 text-base border border-[#F2EFE9]">Sign In</Link>
            </div>
          </div>

          {/* decorative stacked cards */}
          <div className="absolute -right-6 -bottom-6 w-32 h-20 bg-[#FAF089]/60 rounded-[20px] rotate-6 pointer-events-none" aria-hidden="true" />
          <div className="absolute -right-2 -bottom-2 w-28 h-16 bg-white/70 rounded-[18px] rotate-2 pointer-events-none" aria-hidden="true" />
        </motion.div>

        {/* ── Feature Bento grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              custom={i}
              variants={fade}
              initial="hidden"
              animate="show"
              className="bento-sm hover:shadow-bento transition-shadow"
              style={{ background: f.tint }}
            >
              <span className="text-3xl mb-3 block" aria-hidden="true">{f.icon}</span>
              <h3 className="font-bold text-[#18181B] mb-1">{f.title}</h3>
              <p className="text-sm text-[#71717A]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
