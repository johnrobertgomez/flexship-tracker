
import React from 'react';
import { Link } from 'react-router-dom';

const Register: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4">
      <Link to="/" className="flex items-center space-x-2 mb-10 group">
        <div className="bg-indigo-600 p-2 rounded-lg group-hover:scale-110 transition-transform">
          <i className="fas fa-shipping-fast text-white"></i>
        </div>
        <span className="text-2xl font-bold text-slate-900 tracking-tight">Flexship Tracker</span>
      </Link>

      <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md border">
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">Create Account</h2>
        <p className="text-center text-slate-500 mb-8">Join the Flexship delivery network</p>
        
        <form className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">First Name</label>
              <input type="text" className="w-full px-5 py-3 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Last Name</label>
              <input type="text" className="w-full px-5 py-3 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Work Email</label>
            <input
              type="email"
              className="w-full px-5 py-3 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Password</label>
            <input
              type="password"
              className="w-full px-5 py-3 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500"
              required
            />
          </div>
          <button
            type="button"
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all"
          >
            Create Account
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500">
            Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
