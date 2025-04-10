
// Types for our cargo management system
export type CargoStatus = 'available' | 'in-use' | 'expired' | 'waste';
export type CargoPriority = 'critical' | 'high' | 'medium' | 'low';
export type CargoLocation = 'module-a' | 'module-b' | 'module-c' | 'storage-bay' | 'waste-container';
export type CargoCategory = 'food' | 'equipment' | 'medicine' | 'scientific' | 'personal' | 'waste';
export type CargoRecommendationType = 'placement' | 'retrieval' | 'rearrangement' | 'waste' | 'return' | 'move';

export interface Dimensions {
  length: number; // in meters
  width: number;  // in meters
  height: number; // in meters
}

export interface CargoItem {
  id: string;
  name: string;
  description: string;
  category: CargoCategory;
  location: CargoLocation;
  status: CargoStatus;
  priority: CargoPriority;
  expiryDate?: Date;
  volume: number; // in cubic meters
  dimensions?: Dimensions; // optional for backward compatibility
  retrievalTime: number; // in minutes
  dateAdded: Date;
  lastAccessed?: Date;
}

export interface CargoContainer {
  id: string;
  name: string;
  location: CargoLocation;
  capacity: number; // total volume in cubic meters
  usedCapacity: number; // used volume in cubic meters
  items: string[]; // ids of items stored in this container
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  actionType: 'add' | 'retrieve' | 'move' | 'dispose' | 'rearrange';
  itemId?: string;
  userId: string;
  description: string;
  locationFrom?: CargoLocation;
  locationTo?: CargoLocation;
}

export interface CargoRecommendation {
  type: CargoRecommendationType;
  items: string[]; // item ids
  containers?: string[]; // container ids
  description: string;
  reason: string;
  priority: CargoPriority;
}
