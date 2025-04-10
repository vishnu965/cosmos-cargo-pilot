import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CargoItem, CargoContainer, LogEntry, CargoRecommendation } from '../types/cargo';
import { mockCargoItems, mockContainers, mockLogs, mockRecommendations } from '../data/mockData';
import { findQuickestRetrievalItems, findExpiringItems, generatePlacementRecommendations, generateWasteRecommendations, generateReturnPlan } from '../utils/cargoUtils';
import { toast } from "sonner";
import { CargoLocation } from '@/types/cargo';

interface CargoContextType {
  items: CargoItem[];
  containers: CargoContainer[];
  logs: LogEntry[];
  recommendations: CargoRecommendation[];
  searchItems: (term: string) => CargoItem[];
  addItem: (item: Omit<CargoItem, 'id' | 'dateAdded'>) => void;
  updateItem: (id: string, updates: Partial<CargoItem>) => void;
  moveItem: (id: string, newLocation: string, userId: string) => void;
  disposeItem: (id: string, userId: string) => void;
  getItem: (id: string) => CargoItem | undefined;
  getContainer: (id: string) => CargoContainer | undefined;
  getRecommendations: () => CargoRecommendation[];
  getExpiringItems: (days: number) => CargoItem[];
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
}

const CargoContext = createContext<CargoContextType | undefined>(undefined);

export const CargoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CargoItem[]>(mockCargoItems);
  const [containers, setContainers] = useState<CargoContainer[]>(mockContainers);
  const [logs, setLogs] = useState<LogEntry[]>(mockLogs);
  const [recommendations, setRecommendations] = useState<CargoRecommendation[]>(mockRecommendations);

  // Generate a unique ID
  const generateId = (prefix: string): string => {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  };

  // Search for items
  const searchItems = (term: string): CargoItem[] => {
    if (!term.trim()) return [];
    return findQuickestRetrievalItems(items, term);
  };

  // Add a new item
  const addItem = (item: Omit<CargoItem, 'id' | 'dateAdded'>): void => {
    const newItem: CargoItem = {
      ...item,
      id: generateId('item'),
      dateAdded: new Date(),
    };

    setItems([...items, newItem]);

    // Find appropriate container and update it
    const containerToUpdate = containers.find(
      (container) => container.location === newItem.location
    );

    if (containerToUpdate) {
      updateContainer(containerToUpdate.id, {
        usedCapacity: containerToUpdate.usedCapacity + newItem.volume,
        items: [...containerToUpdate.items, newItem.id],
      });
    }

    addLog({
      actionType: 'add',
      itemId: newItem.id,
      userId: 'current-user', // In real app, we'd get this from auth
      description: `Added ${newItem.name} to ${newItem.location}`,
      locationTo: newItem.location,
    });

    toast.success("New cargo item added");
    
    // Update recommendations based on new item
    updateRecommendations();
  };

  // Update an existing item
  const updateItem = (id: string, updates: Partial<CargoItem>): void => {
    const itemIndex = items.findIndex((item) => item.id === id);
    if (itemIndex === -1) return;

    const oldItem = items[itemIndex];
    const updatedItem = { ...oldItem, ...updates };
    
    const newItems = [...items];
    newItems[itemIndex] = updatedItem;
    setItems(newItems);

    // If volume changed, update container
    if (updates.volume !== undefined && updates.volume !== oldItem.volume) {
      const containerToUpdate = containers.find(
        (container) => container.items.includes(id)
      );

      if (containerToUpdate) {
        const volumeDifference = updates.volume - oldItem.volume;
        updateContainer(containerToUpdate.id, {
          usedCapacity: containerToUpdate.usedCapacity + volumeDifference,
        });
      }
    }

    // If location changed, update containers
    if (updates.location !== undefined && updates.location !== oldItem.location) {
      moveItem(id, updates.location, 'current-user');
    }

    // Update recommendations
    updateRecommendations();
  };

  // Update a container
  const updateContainer = (id: string, updates: Partial<CargoContainer>): void => {
    const containerIndex = containers.findIndex((container) => container.id === id);
    if (containerIndex === -1) return;

    const newContainers = [...containers];
    newContainers[containerIndex] = { ...newContainers[containerIndex], ...updates };
    setContainers(newContainers);
  };

  // Move an item to a new location
  const moveItem = (id: string, newLocation: string, userId: string): void => {
    const item = items.find((item) => item.id === id);
    if (!item) return;

    // Find the old container
    const oldContainer = containers.find(
      (container) => container.items.includes(id)
    );

    // Find the new container
    const newContainer = containers.find(
      (container) => container.location === newLocation
    );

    if (!newContainer) return;

    // Update the item
    updateItem(id, { 
      location: newLocation as CargoLocation, 
      lastAccessed: new Date() 
    });

    // Update the old container
    if (oldContainer) {
      updateContainer(oldContainer.id, {
        usedCapacity: oldContainer.usedCapacity - item.volume,
        items: oldContainer.items.filter((itemId) => itemId !== id),
      });
    }

    // Update the new container
    updateContainer(newContainer.id, {
      usedCapacity: newContainer.usedCapacity + item.volume,
      items: [...newContainer.items, id],
    });

    // Add log entry
    addLog({
      actionType: 'move',
      itemId: id,
      userId,
      description: `Moved ${item.name} from ${item.location} to ${newLocation}`,
      locationFrom: item.location,
      locationTo: newLocation,
    });

    toast.success(`Moved ${item.name} to ${newLocation}`);

    // Update recommendations
    updateRecommendations();
  };

  // Dispose of an item (mark as waste)
  const disposeItem = (id: string, userId: string): void => {
    const item = items.find((item) => item.id === id);
    if (!item) return;

    // Find the waste container
    const wasteContainer = containers.find(
      (container) => container.location === 'waste-container'
    );

    if (!wasteContainer) return;

    // Find current container
    const currentContainer = containers.find(
      (container) => container.items.includes(id)
    );

    // Update the item
    updateItem(id, { 
      status: 'waste', 
      location: 'waste-container' as CargoLocation, 
      lastAccessed: new Date() 
    });

    // Update containers
    if (currentContainer && currentContainer.id !== wasteContainer.id) {
      updateContainer(currentContainer.id, {
        usedCapacity: currentContainer.usedCapacity - item.volume,
        items: currentContainer.items.filter((itemId) => itemId !== id),
      });

      updateContainer(wasteContainer.id, {
        usedCapacity: wasteContainer.usedCapacity + item.volume,
        items: [...wasteContainer.items, id],
      });
    }

    // Add log entry
    addLog({
      actionType: 'dispose',
      itemId: id,
      userId,
      description: `Marked ${item.name} as waste and moved to waste container`,
      locationFrom: item.location,
      locationTo: 'waste-container',
    });

    toast.success(`Marked ${item.name} as waste`);

    // Update recommendations
    updateRecommendations();
  };

  // Get a specific item
  const getItem = (id: string): CargoItem | undefined => {
    return items.find((item) => item.id === id);
  };

  // Get a specific container
  const getContainer = (id: string): CargoContainer | undefined => {
    return containers.find((container) => container.id === id);
  };

  // Get recommendations
  const getRecommendations = (): CargoRecommendation[] => {
    return recommendations;
  };

  // Get items that will expire soon
  const getExpiringItems = (days: number): CargoItem[] => {
    return findExpiringItems(items, days);
  };

  // Add a log entry
  const addLog = (log: Omit<LogEntry, 'id' | 'timestamp'>): void => {
    const newLog: LogEntry = {
      ...log,
      id: generateId('log'),
      timestamp: new Date(),
    };

    setLogs([newLog, ...logs]);
  };

  // Update recommendations based on current state
  const updateRecommendations = (): void => {
    const newRecommendations: CargoRecommendation[] = [];

    // Add waste recommendations if there are waste items
    const wasteRecommendation = generateWasteRecommendations(items, containers);
    if (wasteRecommendation) {
      newRecommendations.push(wasteRecommendation);
    }

    // Add return plan recommendation
    const returnPlanRecommendation = generateReturnPlan(items, containers);
    if (returnPlanRecommendation) {
      newRecommendations.push(returnPlanRecommendation);
    }

    // Check for expiring items and add recommendations
    const expiringItems = findExpiringItems(items, 30);
    if (expiringItems.length > 0) {
      newRecommendations.push({
        type: 'retrieval',
        items: expiringItems.map(item => item.id),
        description: `Check ${expiringItems.length} items expiring within 30 days`,
        reason: 'Items are approaching expiry date',
        priority: 'medium',
      });
    }

    setRecommendations(newRecommendations);
  };

  // Initial setup
  useEffect(() => {
    updateRecommendations();
  }, []);

  const value: CargoContextType = {
    items,
    containers,
    logs,
    recommendations,
    searchItems,
    addItem,
    updateItem,
    moveItem,
    disposeItem,
    getItem,
    getContainer,
    getRecommendations,
    getExpiringItems,
    addLog,
  };

  return <CargoContext.Provider value={value}>{children}</CargoContext.Provider>;
};

export const useCargo = (): CargoContextType => {
  const context = useContext(CargoContext);
  if (context === undefined) {
    throw new Error('useCargo must be used within a CargoProvider');
  }
  return context;
};
