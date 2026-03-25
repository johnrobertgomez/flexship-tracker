
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shipment, ShipmentStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import { getShipmentInsight } from '../services/geminiService';

interface PublicTrackingProps {
  shipments: Shipment[];
}

const PublicTracking: React.FC<PublicTrackingProps> = ({ shipments }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<Shipment | null>(null);
  const [error, setError] = useState('');
  const [aiInsight, setAiInsight] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAiInsight('');
    const found = shipments.find(s => s.trackingNumber.toLowerCase() === query.trim().toLowerCase());
    
    if (found) {
      setResult(found);
      setIsLoading(true);
      const insight = await getShipmentInsight(found);
      setAiInsight(insight);
      setIsLoading(false);
    } else {
      setResult(null);
      setError('No shipment found with that tracking number.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="bg-white border-b px-8 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 p-1.5 rounded-md">
            <i className="fas fa-shipping-fast text-white"></i>
          </div>
          <span className="text-xl font-bold text-slate-900">Flexship</span>
        </div>
        <Link to="/login" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
          Staff Login <i className="fas fa-arrow-right ml-1 text-xs"></i>
        </Link>
      </nav>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Track Your Shipment</h1>
          <p className="text-slate-500 text-lg">Enter your tracking number to get real-time updates and AI insights from Flexship.</p>
        </div>

        <form onSubmit={handleSearch} className="mb-12">
          <div className="relative group">
            <input
              type="text"
              placeholder="e.g. FS-8829-XJ"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full px-6 py-5 rounded-2xl border-2 border-transparent bg-white shadow-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none text-lg transition-all"
            />
            <button
              type="submit"
              className="absolute right-3 top-3 bottom-3 bg-indigo-600 text-white px-8 rounded-xl font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-200"
            >
              Track Now
            </button>
          </div>
          {error && <p className="mt-3 text-red-500 text-sm font-medium ml-2"><i className="fas fa-exclamation-circle mr-2"></i>{error}</p>}
        </form>

        {result && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* AI Summary Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <i className="fas fa-robot text-8xl"></i>
              </div>
              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-4">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">AI Insight</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
                    <span className="text-[10px] text-indigo-100">Live Status Analysis</span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3">Status Summary</h3>
                <p className="text-indigo-50 leading-relaxed text-lg italic">
                  {isLoading ? (
                    <span className="flex items-center">
                      <i className="fas fa-circle-notch fa-spin mr-3"></i> Generating summary...
                    </span>
                  ) : `"${aiInsight}"`}
                </p>
              </div>
            </div>

            {/* Shipment Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border">
                <p className="text-slate-400 text-xs font-bold uppercase mb-4 tracking-widest">General Info</p>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Tracking Number</span>
                    <span className="font-mono font-bold">{result.trackingNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Weight & Dimensions</span>
                    <span className="font-semibold">{result.weight} kg | {result.dimensions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Status</span>
                    <StatusBadge status={result.status} />
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border">
                <p className="text-slate-400 text-xs font-bold uppercase mb-4 tracking-widest">Destination</p>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <i className="fas fa-map-marker-alt text-red-500 mt-1"></i>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{result.destination}</p>
                      <p className="text-xs text-slate-500">Expected Recipient: {result.receiverName}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <i className="fas fa-plane-departure text-indigo-500 mt-1"></i>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{result.origin}</p>
                      <p className="text-xs text-slate-500">Shipped by: {result.senderName}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border">
              <h4 className="text-lg font-bold mb-8 text-slate-900">Shipment Timeline</h4>
              <div className="relative">
                <div className="absolute left-3.5 top-0 bottom-0 w-0.5 bg-slate-100"></div>
                <div className="space-y-10">
                  {result.events.slice().reverse().map((event, idx) => (
                    <div key={event.id} className="relative pl-12">
                      <div className={`absolute left-0 w-7 h-7 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${idx === 0 ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                        {idx === 0 && <i className="fas fa-check text-[10px] text-white"></i>}
                      </div>
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1">
                        <div>
                          <p className={`font-bold ${idx === 0 ? 'text-indigo-600' : 'text-slate-900'}`}>{event.status.replace(/_/g, ' ')}</p>
                          <p className="text-sm text-slate-500 mt-1">{event.description}</p>
                          <p className="text-xs text-slate-400 mt-1"><i className="fas fa-location-dot mr-1"></i> {event.location}</p>
                        </div>
                        <div className="text-xs font-medium text-slate-400 whitespace-nowrap">
                          {new Date(event.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {!result && !error && (
          <div className="mt-20 flex flex-col items-center opacity-40">
             <i className="fas fa-search-location text-6xl text-slate-300 mb-6"></i>
             <p className="text-slate-400">Search results will appear here</p>
          </div>
        )}
      </main>

      <footer className="py-8 text-center text-slate-400 text-sm border-t bg-white">
        &copy; {new Date().getFullYear()} Flexship Tracker. All rights reserved.
      </footer>
    </div>
  );
};

export default PublicTracking;
