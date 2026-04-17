import { Link, useNavigate } from 'react-router-dom';
import RegisterForm from '../components/auth/RegisterForm';
import Navbar from '../components/common/Navbar';

export default function Register() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-8">
        <div className="card w-full max-w-md">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🎯</div>
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="text-gray-500 text-sm mt-1">Join thousands of focused learners</p>
          </div>
          <RegisterForm onSuccess={() => navigate('/dashboard')} />
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
