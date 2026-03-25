
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shipment, ShipmentStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  shipments: Shipment[];
}

const Dashboard: React.FC<DashboardProps> = ({ shipments }) => {
  const navigate = useNavigate();
  
  const stats = {
    total: shipments.length,
    delivered: shipments.filter(s => s.status === ShipmentStatus.DELIVERED).length,
    outForDelivery: shipments.filter(s => s.status === ShipmentStatus.OUT_FOR_DELIVERY).length,
    pending: shipments.filter(s => s.status === ShipmentStatus.PENDING || s.status === ShipmentStatus.PICKUP_CONFIRMED).length,
  };

  const chartData = [
    { name: 'Pending', count: stats.pending, color: '#FBBF24' },
    { name: 'In Transit', count: stats.outForDelivery, color: '#6366F1' },
    { name: 'Delivered', count: stats.delivered, color: '#10B981' },
  ];

  const handleCardClick = (status: ShipmentStatus | 'ALL') => {
    if (status === 'ALL') {
      navigate('/shipments');
    } else {
      navigate('/shipments', { state: { initialFilter: status } });
    }
  };

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Shipments', value: stats.total, icon: 'fa-boxes', color: 'blue', status: 'ALL' },
          { label: 'Pending/Confirmed', value: stats.pending, icon: 'fa-clock', color: 'amber', status: ShipmentStatus.PENDING },
          { label: 'Out for Delivery', value: stats.outForDelivery, icon: 'fa-truck-fast', color: 'indigo', status: ShipmentStatus.OUT_FOR_DELIVERY },
          { label: 'Delivered', value: stats.delivered, icon: 'fa-check-circle', color: 'green', status: ShipmentStatus.DELIVERED },
        ].map((stat, i) => (
          <button 
            key={i} 
            onClick={() => handleCardClick(stat.status as any)}
            className="bg-white p-6 rounded-2xl border shadow-sm flex items-center justify-between hover:shadow-md hover:border-indigo-100 transition-all text-left"
          >
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600`}>
              <i className={`fas ${stat.icon} text-xl`}></i>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl border shadow-sm">
          <h3 className="text-lg font-bold mb-6">Delivery Performance</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#F9FAFB' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Shipments List */}
        <div className="bg-white p-8 rounded-2xl border shadow-sm flex flex-col">
          <h3 className="text-lg font-bold mb-6">Recent Activities</h3>
          <div className="space-y-6 flex-1">
            {shipments.slice(-5).reverse().map((shipment) => (
              <div key={shipment.id} className="flex items-start space-x-4">
                <div className="mt-1">
                   <div className={`w-2 h-2 rounded-full mt-2 ${
                     shipment.status === ShipmentStatus.DELIVERED ? 'bg-green-500' : 'bg-blue-500'
                   }`}></div>
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-bold text-gray-900 truncate">{shipment.trackingNumber}</p>
                  <p className="text-xs text-gray-500 truncate">{shipment.origin} &rarr; {shipment.destination}</p>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">
                    {new Date(shipment.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={shipment.status} />
              </div>
            ))}
          </div>
          <button 
            onClick={() => navigate('/shipments')}
            className="w-full mt-8 py-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors border-t pt-6"
          >
            View All Shipments
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
