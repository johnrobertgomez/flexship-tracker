
import { Shipment, User, UserStatus, UserRole } from '../types';
import { INITIAL_SHIPMENTS, INITIAL_USERS } from '../constants';

const SHIPMENTS_KEY = 'flexship_db_shipments';
const USERS_KEY = 'flexship_db_users';

// Mock delay to simulate real database latency
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

export const dbService = {
  // SHIPMENTS
  async getShipments(): Promise<Shipment[]> {
    await delay();
    const data = localStorage.getItem(SHIPMENTS_KEY);
    return data ? JSON.parse(data) : INITIAL_SHIPMENTS;
  },

  async saveShipments(shipments: Shipment[]): Promise<void> {
    await delay(100);
    localStorage.setItem(SHIPMENTS_KEY, JSON.stringify(shipments));
  },

  // USERS
  async getUsers(): Promise<User[]> {
    await delay();
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : INITIAL_USERS;
  },

  async saveUsers(users: User[]): Promise<void> {
    await delay(100);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  // SYSTEM
  async resetToDefaults(): Promise<void> {
    await delay(500);
    localStorage.removeItem(SHIPMENTS_KEY);
    localStorage.removeItem(USERS_KEY);
    localStorage.removeItem('flexship_auth');
  },

  async getDatabaseStats() {
    const shipments = await this.getShipments();
    const users = await this.getUsers();
    const rawData = (localStorage.getItem(SHIPMENTS_KEY) || '') + (localStorage.getItem(USERS_KEY) || '');
    return {
      shipmentCount: shipments.length,
      userCount: users.length,
      storageUsed: (new Blob([rawData]).size / 1024).toFixed(2) + ' KB',
      lastUpdated: new Date().toLocaleString()
    };
  },

  exportDatabase(): void {
    const data = {
      shipments: JSON.parse(localStorage.getItem(SHIPMENTS_KEY) || '[]'),
      users: JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
      exportedAt: new Date().toISOString(),
      version: "1.0.0-MVP"
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `flexship_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }
};
