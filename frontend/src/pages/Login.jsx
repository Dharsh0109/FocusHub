import { Link, useNavigate } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import Navbar from '../components/common/Navbar';

export default function Login() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4">
        <div className="card w-full max-w-md">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🎯</div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-gray-500 text-sm mt-1">Sign in to your FocusHub account</p>
          </div>
          <LoginForm onSuccess={() => navigate('/dashboard')} />
          <p className="text-center text-sm text-gray-500 mt-4">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
