
import { CargoItem, CargoContainer, LogEntry, CargoRecommendation } from '../types/cargo';

// Helper function to generate a random ID
const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15);
};

// Create mock cargo items
export const mockCargoItems: CargoItem[] = [
  {
    id: 'item-1',
    name: 'Emergency Medical Kit',
    description: 'First aid and emergency medical supplies',
    category: 'medicine',
    location: 'module-a',
    status: 'available',
    priority: 'critical',
    expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365), // 1 year from now
    volume: 0.03,
    retrievalTime: 1.5,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30), // 30 days ago
  },
  {
    id: 'item-2',
    name: 'Freeze-Dried Pasta',
    description: 'Long-shelf life pasta meals',
    category: 'food',
    location: 'module-b',
    status: 'available',
    priority: 'medium',
    expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180), // 180 days from now
    volume: 0.05,
    retrievalTime: 3,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15), // 15 days ago
  },
  {
    id: 'item-3',
    name: 'Waste Processing Filters',
    description: 'Replacement filters for waste recycling system',
    category: 'equipment',
    location: 'storage-bay',
    status: 'available',
    priority: 'high',
    volume: 0.1,
    retrievalTime: 5,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60), // 60 days ago
  },
  {
    id: 'item-4',
    name: 'Plant Growth Experiment',
    description: 'Scientific equipment for botanical experiments',
    category: 'scientific',
    location: 'module-c',
    status: 'in-use',
    priority: 'high',
    volume: 0.2,
    retrievalTime: 7,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45), // 45 days ago
    lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: 'item-5',
    name: 'Personal Hygiene Kit',
    description: 'Toiletries and hygiene supplies',
    category: 'personal',
    location: 'module-a',
    status: 'in-use',
    priority: 'medium',
    volume: 0.02,
    retrievalTime: 1,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10), // 10 days ago
    lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
  },
  {
    id: 'item-6',
    name: 'Expired Food Packets',
    description: 'Food packets past their use-by date',
    category: 'food',
    location: 'waste-container',
    status: 'expired',
    priority: 'low',
    expiryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
    volume: 0.04,
    retrievalTime: 2,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 200), // 200 days ago
  },
  {
    id: 'item-7',
    name: 'Used Experiment Materials',
    description: 'Completed scientific experiment waste',
    category: 'scientific',
    location: 'waste-container',
    status: 'waste',
    priority: 'low',
    volume: 0.08,
    retrievalTime: 4,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90), // 90 days ago
  },
  {
    id: 'item-8',
    name: 'Oxygen Canisters',
    description: 'Emergency oxygen supply',
    category: 'equipment',
    location: 'module-b',
    status: 'available',
    priority: 'critical',
    volume: 0.15,
    retrievalTime: 2,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
  },
  {
    id: 'item-9',
    name: 'Water Purification Tablets',
    description: 'Emergency water treatment',
    category: 'equipment',
    location: 'module-a',
    status: 'available',
    priority: 'high',
    expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 300), // 300 days from now
    volume: 0.01,
    retrievalTime: 1,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20), // 20 days ago
  },
  {
    id: 'item-10',
    name: 'Antibiotics',
    description: 'Broad spectrum antibiotics for infections',
    category: 'medicine',
    location: 'module-c',
    status: 'available',
    priority: 'critical',
    expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 120), // 120 days from now
    volume: 0.01,
    retrievalTime: 6,
    dateAdded: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30), // 30 days ago
  },
];

// Create mock cargo containers
export const mockContainers: CargoContainer[] = [
  {
    id: 'container-1',
    name: 'Medical Storage',
    location: 'module-a',
    capacity: 1.0,
    usedCapacity: 0.04,
    items: ['item-1', 'item-9'],
  },
  {
    id: 'container-2',
    name: 'Food Storage',
    location: 'module-b',
    capacity: 2.0,
    usedCapacity: 0.2,
    items: ['item-2', 'item-8'],
  },
  {
    id: 'container-3',
    name: 'Equipment Storage',
    location: 'storage-bay',
    capacity: 5.0,
    usedCapacity: 0.1,
    items: ['item-3'],
  },
  {
    id: 'container-4',
    name: 'Science Lab Storage',
    location: 'module-c',
    capacity: 3.0,
    usedCapacity: 0.21,
    items: ['item-4', 'item-10'],
  },
  {
    id: 'container-5',
    name: 'Personal Storage',
    location: 'module-a',
    capacity: 0.5,
    usedCapacity: 0.02,
    items: ['item-5'],
  },
  {
    id: 'container-6',
    name: 'Waste Collection',
    location: 'waste-container',
    capacity: 3.0,
    usedCapacity: 0.12,
    items: ['item-6', 'item-7'],
  },
];

// Create mock log entries
export const mockLogs: LogEntry[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    actionType: 'retrieve',
    itemId: 'item-4',
    userId: 'astronaut-1',
    description: 'Retrieved plant experiment for data collection',
    locationFrom: 'module-c',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
    actionType: 'retrieve',
    itemId: 'item-5',
    userId: 'astronaut-2',
    description: 'Retrieved personal hygiene kit',
    locationFrom: 'module-a',
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    actionType: 'move',
    itemId: 'item-6',
    userId: 'astronaut-3',
    description: 'Moved expired food to waste container',
    locationFrom: 'module-b',
    locationTo: 'waste-container',
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    actionType: 'add',
    itemId: 'item-8',
    userId: 'astronaut-1',
    description: 'Added new oxygen canisters to storage',
    locationTo: 'module-b',
  },
  {
    id: 'log-5',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
    actionType: 'rearrange',
    userId: 'astronaut-2',
    description: 'Rearranged module-a storage for efficiency',
    locationFrom: 'module-a',
    locationTo: 'module-a',
  },
];

// Create mock recommendations
export const mockRecommendations: CargoRecommendation[] = [
  {
    type: 'placement',
    items: ['new-oxygen-tanks'],
    containers: ['container-3'],
    description: 'Place new oxygen tanks in Equipment Storage',
    reason: 'Optimal location based on item type and available space',
    priority: 'high',
  },
  {
    type: 'retrieval',
    items: ['item-6', 'item-7'],
    description: 'Retrieve expired items for disposal before next resupply',
    reason: 'Items are expired and need to be disposed of',
    priority: 'medium',
  },
  {
    type: 'rearrangement',
    items: ['item-2', 'item-3'],
    containers: ['container-2', 'container-3'],
    description: 'Move rarely used equipment to storage bay to free up module-b space',
    reason: 'Optimize accessibility to frequently needed items',
    priority: 'low',
  },
  {
    type: 'waste',
    items: ['item-6', 'item-7'],
    containers: ['container-6'],
    description: 'Schedule waste container for next disposal opportunity',
    reason: 'Waste container is at 40% capacity',
    priority: 'medium',
  },
  {
    type: 'return',
    items: ['item-6', 'item-7'],
    containers: ['container-6'],
    description: 'Prepare waste container for return on next resupply mission',
    reason: 'Optimize return cargo space',
    priority: 'medium',
  },
];
