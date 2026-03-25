
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface LoginProps {
  onLogin: (email: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('admin@flexship.com');
  const [password, setPassword] = useState('password');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4">
      <div className="flex items-center space-x-2 mb-10 group">
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="bg-indigo-600 p-2 rounded-lg group-hover:scale-110 transition-transform">
            <i className="fas fa-shipping-fast text-white"></i>
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">Flexship Tracker</span>
        </Link>
      </div>

      <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md border">
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">Welcome Back</h2>
        <p className="text-center text-slate-500 mb-8">Login to manage your logistics</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border rounded-2xl outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border rounded-2xl outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 active:scale-95 transition-all"
          >
            Login to Dashboard
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-100 space-y-4 text-center">
          <Link to="/" className="block w-full py-3 px-4 border border-indigo-100 text-indigo-600 rounded-2xl font-bold hover:bg-indigo-50 transition-all">
            <i className="fas fa-search-location mr-2"></i> Track a Shipment
          </Link>
          <p className="text-sm text-slate-500">
            Don't have an account? <Link to="/register" className="text-indigo-600 font-bold hover:underline">Register</Link>
          </p>
        </div>
      </div>
      
      <p className="mt-8 text-slate-400 text-xs">Demo Credentials: admin@flexship.com / password</p>
    </div>
  );
};

export default Login;
