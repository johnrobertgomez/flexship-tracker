
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';

const SystemSettings: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [isResetting, setIsResetting] = useState(false);

  const loadStats = async () => {
    const s = await dbService.getDatabaseStats();
    setStats(s);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleReset = async () => {
    if (window.confirm("ARE YOU SURE? This will delete all shipments and user accounts, restoring the app to factory defaults. You will be logged out.")) {
      setIsResetting(true);
      await dbService.resetToDefaults();
      window.location.reload();
    }
  };

  const handleExport = () => {
    dbService.exportDatabase();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System & Database</h1>
        <p className="text-gray-500 text-sm">Monitor system health and manage persistent storage.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Record Stats</p>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.shipmentCount || 0}</p>
              <p className="text-xs text-gray-500">Total Shipments</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats?.userCount || 0}</p>
              <p className="text-xs text-gray-500">Total Users</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Storage Usage</p>
          <p className="text-2xl font-bold text-gray-900">{stats?.storageUsed || '0 KB'}</p>
          <p className="text-xs text-gray-500">Local Browser Storage</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Database Engine</p>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <p className="text-sm font-bold text-gray-900">Browser LocalStore (MVP)</p>
          </div>
          <p className="text-xs text-gray-500">Next sync: On page refresh</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-gray-50">
          <h3 className="font-bold text-gray-900">Data Management Tools</h3>
        </div>
        <div className="p-8 space-y-8">
          <div className="flex items-center justify-between">
            <div className="max-w-md">
              <h4 className="font-bold text-gray-900">Full Database Backup</h4>
              <p className="text-sm text-gray-500 mt-1">Export all system data (shipments, users, events) into a single JSON file. Use this for migrating to a production server later.</p>
            </div>
            <button 
              onClick={handleExport}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center"
            >
              <i className="fas fa-file-export mr-2"></i> Export JSON
            </button>
          </div>

          <div className="h-[1px] bg-gray-100"></div>

          <div className="flex items-center justify-between">
            <div className="max-w-md">
              <h4 className="font-bold text-gray-900">Factory Reset</h4>
              <p className="text-sm text-gray-500 mt-1">Wipe the local database and restore the original demo datasets. All current changes will be permanently lost.</p>
            </div>
            <button 
              onClick={handleReset}
              disabled={isResetting}
              className="px-6 py-2.5 border border-red-200 text-red-600 rounded-xl font-bold hover:bg-red-50 transition-all flex items-center disabled:opacity-50"
            >
              <i className={`fas ${isResetting ? 'fa-spinner fa-spin' : 'fa-trash-alt'} mr-2`}></i> Reset Database
            </button>
          </div>
        </div>
      </div>
      
      <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl">
        <div className="flex items-start space-x-4">
          <i className="fas fa-info-circle text-indigo-600 mt-1"></i>
          <div>
            <h4 className="font-bold text-indigo-900 text-sm">MVP Persistence Note</h4>
            <p className="text-xs text-indigo-700 mt-1 leading-relaxed">
              This application is currently using <strong>Browser LocalStorage</strong>. Your data is tied to this specific browser and device. 
              In the production version, this `dbService` will be connected to a PostgreSQL database for multi-user, cross-device synchronization.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
