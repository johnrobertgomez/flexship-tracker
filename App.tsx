
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import PublicTracking from './pages/PublicTracking';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ShipmentManagement from './pages/ShipmentManagement';
import AdminUsers from './pages/AdminUsers';
import SystemSettings from './pages/SystemSettings';
import { Shipment, User, ShipmentStatus, UserRole, UserStatus, AuthState, TrackingEvent } from './types';
import { dbService } from './services/dbService';

const App: React.FC = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState<AuthState>(() => {
    const saved = localStorage.getItem('flexship_auth');
    return saved ? JSON.parse(saved) : { user: null, isAuthenticated: false };
  });

  // Database Initialization
  useEffect(() => {
    const initDb = async () => {
      const s = await dbService.getShipments();
      const u = await dbService.getUsers();
      setShipments(s);
      setUsers(u);
      setLoading(false);
    };
    initDb();
  }, []);

  // Sync to database service on changes
  useEffect(() => {
    if (!loading) {
      dbService.saveShipments(shipments);
    }
  }, [shipments, loading]);

  useEffect(() => {
    if (!loading) {
      dbService.saveUsers(users);
    }
  }, [users, loading]);

  useEffect(() => {
    localStorage.setItem('flexship_auth', JSON.stringify(auth));
  }, [auth]);

  const handleLogin = (email: string) => {
    const user = users.find(u => u.email === email) || users[0];
    setAuth({ user, isAuthenticated: true });
  };

  const handleLogout = () => {
    setAuth({ user: null, isAuthenticated: false });
  };

  const addShipment = (data: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt' | 'events' | 'trackingNumber'>) => {
    const newShipment: Shipment = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      trackingNumber: `FS-${Math.floor(1000 + Math.random() * 9000)}-${['A','B','X','Z'][Math.floor(Math.random()*4)]}${['K','Q','Y','P'][Math.floor(Math.random()*4)]}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      events: [{
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        status: data.status,
        location: data.origin,
        description: 'Shipment record created in system.',
        updatedBy: auth.user?.name || 'System'
      }]
    };
    setShipments(prev => [...prev, newShipment]);
  };

  const updateShipmentStatus = (id: string, eventData: Omit<TrackingEvent, 'id'>) => {
    setShipments(prev => prev.map(s => {
      if (s.id === id) {
        const newEvent: TrackingEvent = {
          ...eventData,
          id: Math.random().toString(36).substr(2, 9),
        };
        return {
          ...s,
          status: eventData.status,
          updatedAt: new Date().toISOString(),
          events: [...s.events, newEvent]
        };
      }
      return s;
    }));
  };

  const deleteShipment = (id: string) => {
    setShipments(prev => prev.filter(s => s.id !== id));
  };

  const addUser = (data: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...data,
      id: `u${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString()
    };
    setUsers(prev => [...prev, newUser]);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    if (auth.user?.id === id) {
      setAuth(prev => ({ ...prev, user: { ...prev.user!, ...updates } }));
    }
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <i className="fas fa-circle-notch fa-spin text-4xl text-indigo-600 mb-4"></i>
          <p className="font-bold text-gray-900">Connecting to database...</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Layout user={auth.user} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<PublicTracking shipments={shipments} />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register />} />

          <Route 
            path="/dashboard" 
            element={auth.isAuthenticated ? <Dashboard shipments={shipments} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/shipments" 
            element={auth.isAuthenticated ? (
              <ShipmentManagement 
                shipments={shipments} 
                currentUser={auth.user}
                onAddShipment={addShipment}
                onUpdateStatus={updateShipmentStatus}
                onDelete={deleteShipment}
              />
            ) : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/users" 
            element={auth.isAuthenticated && auth.user?.role === UserRole.ADMIN ? (
              <AdminUsers 
                users={users} 
                onAddUser={addUser} 
                onUpdateUser={updateUser} 
                onDeleteUser={deleteUser} 
              />
            ) : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/admin/system" 
            element={auth.isAuthenticated && auth.user?.role === UserRole.ADMIN ? (
              <SystemSettings />
            ) : <Navigate to="/dashboard" />} 
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
