
export enum ShipmentStatus {
  PENDING = 'PENDING',
  PICKUP_CONFIRMED = 'PICKUP_CONFIRMED',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  DRIVER = 'DRIVER',
  SUPPORT = 'SUPPORT',
  INTERNAL = 'INTERNAL',
  SHIPPER = 'SHIPPER',
  CUSTOMER = 'CUSTOMER'
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

export interface TrackingEvent {
  id: string;
  timestamp: string;
  status: ShipmentStatus;
  location: string;
  description: string;
  updatedBy: string; // Name of the user who performed the update
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  senderName: string;
  receiverName: string;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  weight: number;
  shipmentDate: string;
  dueDate: string;
  dimensions: string;
  createdAt: string;
  updatedAt: string;
  events: TrackingEvent[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
