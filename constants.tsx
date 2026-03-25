import React from 'react';
import { ShipmentStatus, UserRole, Shipment, User, UserStatus } from './types';

export const STATUS_COLORS: Record<ShipmentStatus, string> = {
  [ShipmentStatus.PENDING]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [ShipmentStatus.PICKUP_CONFIRMED]: 'bg-blue-100 text-blue-800 border-blue-200',
  [ShipmentStatus.OUT_FOR_DELIVERY]: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  [ShipmentStatus.DELIVERED]: 'bg-green-100 text-green-800 border-green-200',
  [ShipmentStatus.CANCELLED]: 'bg-red-100 text-red-800 border-red-200',
};

export const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'Admin User',
    email: 'admin@flexship.com',
    role: UserRole.ADMIN,
    status: UserStatus.ACTIVE,
    createdAt: new Date().toISOString()
  },
  {
    id: 'u2',
    name: 'Dave Driver',
    email: 'dave@flexship.com',
    role: UserRole.DRIVER,
    status: UserStatus.ACTIVE,
    createdAt: new Date().toISOString()
  },
  {
    id: 'u3',
    name: 'Sarah Support',
    email: 'support@flexship.com',
    role: UserRole.SUPPORT,
    status: UserStatus.ACTIVE,
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_SHIPMENTS: Shipment[] = [
  {
    id: 's1',
    trackingNumber: 'FS-8829-XJ',
    senderName: 'John Doe',
    receiverName: 'Alice Smith',
    origin: 'New York, NY',
    destination: 'Los Angeles, CA',
    status: ShipmentStatus.OUT_FOR_DELIVERY,
    weight: 2.5,
    shipmentDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    dimensions: '30x20x15 cm',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date().toISOString(),
    events: [
      {
        id: 'e1',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: ShipmentStatus.PENDING,
        location: 'New York Hub',
        description: 'Shipment created and awaiting pickup.',
        // Fix: Added missing required property 'updatedBy'
        updatedBy: 'System'
      },
      {
        id: 'e2',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        status: ShipmentStatus.PICKUP_CONFIRMED,
        location: 'New York Hub',
        description: 'Package picked up and processed.',
        // Fix: Added missing required property 'updatedBy'
        updatedBy: 'System'
      },
      {
        id: 'e3',
        timestamp: new Date().toISOString(),
        status: ShipmentStatus.OUT_FOR_DELIVERY,
        location: 'LA Distribution Center',
        description: 'Package is out for delivery with courier.',
        // Fix: Added missing required property 'updatedBy'
        updatedBy: 'System'
      }
    ]
  },
  {
    id: 's2',
    trackingNumber: 'FS-1102-AQ',
    senderName: 'Tech Corp',
    receiverName: 'Gadget Store',
    origin: 'San Francisco, CA',
    destination: 'Seattle, WA',
    status: ShipmentStatus.DELIVERED,
    weight: 15.0,
    shipmentDate: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    dimensions: '100x80x50 cm',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    events: [
      {
        id: 'e4',
        timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
        status: ShipmentStatus.PENDING,
        location: 'SF Main Hub',
        description: 'Order processed.',
        // Fix: Added missing required property 'updatedBy'
        updatedBy: 'System'
      },
      {
        id: 'e5',
        timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
        status: ShipmentStatus.DELIVERED,
        location: 'Seattle, WA',
        description: 'Successfully delivered to receptionist.',
        // Fix: Added missing required property 'updatedBy'
        updatedBy: 'System'
      }
    ]
  }
];