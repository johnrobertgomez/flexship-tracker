
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Shipment, ShipmentStatus, User, TrackingEvent } from '../types';
import StatusBadge from '../components/StatusBadge';

interface ShipmentManagementProps {
  shipments: Shipment[];
  currentUser: User | null;
  onAddShipment: (s: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt' | 'events' | 'trackingNumber'>) => void;
  onUpdateStatus: (id: string, event: Omit<TrackingEvent, 'id'>) => void;
  onDelete: (id: string) => void;
}

type SortKey = 'trackingNumber' | 'senderName' | 'shipmentDate' | 'status' | 'weight';

const ShipmentManagement: React.FC<ShipmentManagementProps> = ({ shipments, currentUser, onAddShipment, onUpdateStatus, onDelete }) => {
  const location = useLocation();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  
  // Filter & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'ALL'>('ALL');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
    key: 'shipmentDate',
    direction: 'desc'
  });

  // Handle navigation state from dashboard
  useEffect(() => {
    if (location.state?.initialFilter) {
      setStatusFilter(location.state.initialFilter);
    }
  }, [location.state]);

  const filteredAndSortedShipments = useMemo(() => {
    let result = [...shipments];

    // Filter by Search Term
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(s => 
        s.trackingNumber.toLowerCase().includes(lowerSearch) ||
        s.senderName.toLowerCase().includes(lowerSearch) ||
        s.receiverName.toLowerCase().includes(lowerSearch)
      );
    }

    // Filter by Status
    if (statusFilter !== 'ALL') {
      result = result.filter(s => s.status === statusFilter);
    }

    // Sort
    result.sort((a, b) => {
      let valA: any = a[sortConfig.key];
      let valB: any = b[sortConfig.key];

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [shipments, searchTerm, statusFilter, sortConfig]);

  const toggleSort = (key: SortKey) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Status Update Form State
  const [statusFormData, setStatusFormData] = useState({
    status: ShipmentStatus.PENDING,
    timestamp: new Date().toISOString().slice(0, 16), // datetime-local format
    location: '',
    description: '',
    updatedBy: currentUser?.name || ''
  });

  // Shipment Create Form State
  const [addFormData, setAddFormData] = useState({
    senderName: '',
    receiverName: '',
    origin: '',
    destination: '',
    status: ShipmentStatus.PENDING,
    weight: 1,
    shipmentDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    dimensions: ''
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddShipment(addFormData);
    setIsAddModalOpen(false);
    setAddFormData({
      senderName: '',
      receiverName: '',
      origin: '',
      destination: '',
      status: ShipmentStatus.PENDING,
      weight: 1,
      shipmentDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
      dimensions: ''
    });
  };

  const handleStatusUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedShipment) {
      onUpdateStatus(selectedShipment.id, {
        ...statusFormData,
        timestamp: new Date(statusFormData.timestamp).toISOString()
      });
      setIsStatusModalOpen(false);
      setSelectedShipment(null);
    }
  };

  const openStatusModal = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setStatusFormData({
      status: shipment.status,
      timestamp: new Date().toISOString().slice(0, 16),
      location: '',
      description: '',
      updatedBy: currentUser?.name || ''
    });
    setIsStatusModalOpen(true);
  };

  const openDetailsModal = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setIsDetailsModalOpen(true);
  };

  const handleExportCSV = () => {
    const headers = ["Tracking Number", "Sender", "Receiver", "Origin", "Destination", "Status", "Weight (kg)", "Shipment Date", "Due Date", "Dimensions"];
    const rows = filteredAndSortedShipments.map(s => [
      `"${s.trackingNumber}"`, 
      `"${s.senderName}"`, 
      `"${s.receiverName}"`, 
      `"${s.origin}"`, 
      `"${s.destination}"`, 
      `"${s.status}"`, 
      s.weight, 
      `"${s.shipmentDate}"`, 
      `"${s.dueDate}"`, 
      `"${s.dimensions}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `flexship_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Shipments</h1>
          <p className="text-gray-500 text-sm">Create, track, and update shipment records for Flexship.</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleExportCSV}
            className="bg-white border text-gray-700 px-5 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition-all flex items-center shadow-sm"
          >
            <i className="fas fa-download mr-2"></i> Export CSV
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-all flex items-center shadow-lg shadow-indigo-100"
          >
            <i className="fas fa-plus mr-2"></i> New Shipment
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input 
            type="text" 
            placeholder="Search tracking, sender, or receiver..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:border-indigo-500 transition-all"
          />
        </div>
        <div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:border-indigo-500 transition-all"
          >
            <option value="ALL">All Statuses</option>
            {Object.values(ShipmentStatus).map(s => (
              <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-end px-2 text-xs text-gray-400">
          Showing {filteredAndSortedShipments.length} of {shipments.length} shipments
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => toggleSort('trackingNumber')}>
                  Tracking # {sortConfig.key === 'trackingNumber' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => toggleSort('senderName')}>
                  Customer {sortConfig.key === 'senderName' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => toggleSort('shipmentDate')}>
                  Dates {sortConfig.key === 'shipmentDate' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => toggleSort('status')}>
                  Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => toggleSort('weight')}>
                  Specs {sortConfig.key === 'weight' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredAndSortedShipments.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => openDetailsModal(s)}
                      className="font-mono font-bold text-indigo-600 hover:text-indigo-800 hover:underline transition-all"
                    >
                      {s.trackingNumber}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-900">{s.senderName}</p>
                    <p className="text-xs text-gray-500">To: {s.receiverName}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-600"><span className="text-gray-400">Shipped:</span> {s.shipmentDate}</p>
                    <p className="text-xs text-gray-600"><span className="text-gray-400">Due:</span> {s.dueDate}</p>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-600">{s.weight} kg</p>
                    <p className="text-[10px] text-gray-400 italic">{s.dimensions || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button
                      onClick={() => openStatusModal(s)}
                      className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg font-semibold hover:bg-gray-200 transition-all border"
                    >
                      Update Status
                    </button>
                    <button 
                      onClick={() => onDelete(s.id)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                      title="Delete Shipment"
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAndSortedShipments.length === 0 && (
            <div className="p-20 text-center text-gray-400">
              {shipments.length === 0 ? 'No shipments found. Start by creating one.' : 'No shipments match your search criteria.'}
            </div>
          )}
        </div>
      </div>

      {/* Modals (Existing Code) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900">Create New Shipment</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Sender Name</label>
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    value={addFormData.senderName}
                    onChange={(e) => setAddFormData({...addFormData, senderName: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Receiver Name</label>
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    value={addFormData.receiverName}
                    onChange={(e) => setAddFormData({...addFormData, receiverName: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Origin Address</label>
                  <input
                    required
                    type="text"
                    placeholder="City, State, Country"
                    value={addFormData.origin}
                    onChange={(e) => setAddFormData({...addFormData, origin: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Destination Address</label>
                  <input
                    required
                    type="text"
                    placeholder="City, State, Country"
                    value={addFormData.destination}
                    onChange={(e) => setAddFormData({...addFormData, destination: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Shipment Date</label>
                  <input
                    required
                    type="date"
                    value={addFormData.shipmentDate}
                    onChange={(e) => setAddFormData({...addFormData, shipmentDate: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Expected Due Date</label>
                  <input
                    required
                    type="date"
                    value={addFormData.dueDate}
                    onChange={(e) => setAddFormData({...addFormData, dueDate: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Weight (kg)</label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    value={addFormData.weight}
                    onChange={(e) => setAddFormData({...addFormData, weight: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Dimensions (L x W x H)</label>
                  <input
                    type="text"
                    placeholder="e.g. 50x30x20 cm"
                    value={addFormData.dimensions}
                    onChange={(e) => setAddFormData({...addFormData, dimensions: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Initial Status</label>
                <select
                  value={addFormData.status}
                  onChange={(e) => setAddFormData({...addFormData, status: e.target.value as ShipmentStatus})}
                  className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                >
                  {Object.values(ShipmentStatus).map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <div className="pt-4 flex space-x-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 px-6 py-3 border border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100"
                >
                  Register Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isStatusModalOpen && selectedShipment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Update Status</h2>
                <p className="text-xs text-indigo-600 font-mono mt-1">{selectedShipment.trackingNumber}</p>
              </div>
              <button onClick={() => setIsStatusModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleStatusUpdateSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">New Status</label>
                  <select
                    value={statusFormData.status}
                    onChange={(e) => setStatusFormData({...statusFormData, status: e.target.value as ShipmentStatus})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  >
                    {Object.values(ShipmentStatus).map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Event Date & Time</label>
                  <input
                    required
                    type="datetime-local"
                    value={statusFormData.timestamp}
                    onChange={(e) => setStatusFormData({...statusFormData, timestamp: e.target.value})}
                    className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Location</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Hub 7 - Warehouse"
                  value={statusFormData.location}
                  onChange={(e) => setStatusFormData({...statusFormData, location: e.target.value})}
                  className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Comments / Description</label>
                <textarea
                  rows={3}
                  placeholder="Additional details about this update..."
                  value={statusFormData.description}
                  onChange={(e) => setStatusFormData({...statusFormData, description: e.target.value})}
                  className="w-full px-4 py-2 border rounded-xl outline-none focus:border-indigo-500 bg-gray-50 resize-none"
                />
              </div>
              <div className="bg-gray-50 p-3 rounded-xl flex items-center justify-between border">
                <span className="text-xs text-gray-500 font-medium">Logged By</span>
                <span className="text-xs font-bold text-indigo-600">{statusFormData.updatedBy}</span>
              </div>
              <div className="pt-4 flex space-x-4">
                <button
                  type="button"
                  onClick={() => setIsStatusModalOpen(false)}
                  className="flex-1 px-6 py-3 border border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100"
                >
                  Log Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDetailsModalOpen && selectedShipment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 h-[90vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="bg-indigo-600 p-2 rounded-lg text-white">
                  <i className="fas fa-box"></i>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Shipment Profile</h2>
                  <p className="text-xs text-indigo-600 font-mono uppercase tracking-widest">{selectedShipment.trackingNumber}</p>
                </div>
              </div>
              <button onClick={() => setIsDetailsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Shipment Details</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Weight</span>
                        <span className="font-bold">{selectedShipment.weight} kg</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Dimensions</span>
                        <span className="font-bold">{selectedShipment.dimensions || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Created At</span>
                        <span className="font-bold">{new Date(selectedShipment.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                    <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-3">Delivery Dates</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-indigo-600/70">Shipment Date</span>
                        <span className="font-bold text-indigo-900">{selectedShipment.shipmentDate}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-indigo-600/70">Due Date</span>
                        <span className="font-bold text-indigo-900">{selectedShipment.dueDate}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-5">
                      <i className="fas fa-route text-6xl"></i>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Route Path</p>
                   <div className="space-y-4 relative z-10">
                      <div className="flex items-start space-x-3">
                        <div className="mt-1 w-2 h-2 rounded-full bg-slate-300"></div>
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tight">Origin</p>
                          <p className="text-sm font-bold text-gray-900">{selectedShipment.origin}</p>
                          <p className="text-[10px] text-gray-500">Sender: {selectedShipment.senderName}</p>
                        </div>
                      </div>
                      <div className="ml-1 h-6 w-0.5 border-l-2 border-dashed border-indigo-200"></div>
                      <div className="flex items-start space-x-3">
                        <div className="mt-1 w-2 h-2 rounded-full bg-indigo-600"></div>
                        <div>
                          <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-tight">Destination</p>
                          <p className="text-sm font-bold text-gray-900">{selectedShipment.destination}</p>
                          <p className="text-[10px] text-gray-500">Receiver: {selectedShipment.receiverName}</p>
                        </div>
                      </div>
                   </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                  <i className="fas fa-history mr-3 text-indigo-600"></i> Full Tracking History
                </h3>
                <div className="space-y-0">
                   {selectedShipment.events.slice().reverse().map((event, idx) => (
                     <div key={event.id} className="relative pl-10 pb-8 last:pb-0">
                        {idx !== selectedShipment.events.length - 1 && (
                          <div className="absolute left-[15px] top-[30px] bottom-0 w-0.5 bg-indigo-100"></div>
                        )}
                        <div className={`absolute left-0 w-8 h-8 rounded-full border-4 border-white shadow-sm flex items-center justify-center z-10 ${
                          idx === 0 ? 'bg-indigo-600' : 'bg-slate-200'
                        }`}>
                          {idx === 0 ? <i className="fas fa-star text-[10px] text-white"></i> : <i className="fas fa-check text-[10px] text-slate-500"></i>}
                        </div>

                        <div className="bg-white p-5 rounded-2xl border shadow-sm group hover:border-indigo-200 transition-all">
                           <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div>
                                 <div className="flex items-center space-x-3">
                                    <span className={`text-xs font-bold uppercase tracking-wider ${idx === 0 ? 'text-indigo-600' : 'text-slate-600'}`}>
                                      {event.status.replace(/_/g, ' ')}
                                    </span>
                                    <span className="text-[10px] text-gray-400">•</span>
                                    <span className="text-[10px] text-gray-400 font-mono">{new Date(event.timestamp).toLocaleString()}</span>
                                 </div>
                                 <p className="text-sm text-gray-700 font-medium mt-1">{event.description}</p>
                                 <div className="flex items-center space-x-3 mt-2">
                                    <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md flex items-center">
                                       <i className="fas fa-location-dot mr-1"></i> {event.location}
                                    </span>
                                    <span className="text-[10px] text-gray-400">
                                       By: <span className="font-bold text-gray-500">{event.updatedBy}</span>
                                    </span>
                                 </div>
                              </div>
                              {idx === 0 && <StatusBadge status={event.status} />}
                           </div>
                        </div>
                     </div>
                   ))}
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t bg-gray-50 flex justify-end">
              <button 
                onClick={() => setIsDetailsModalOpen(false)}
                className="px-6 py-2 bg-white border rounded-xl font-bold text-gray-600 hover:bg-gray-100 transition-all"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShipmentManagement;
