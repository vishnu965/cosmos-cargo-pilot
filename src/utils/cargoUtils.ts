
import { CargoItem, CargoContainer, CargoRecommendation, CargoLocation, CargoPriority, CargoStatus } from '../types/cargo';

// Calculate space utilization for a container
export const calculateUtilization = (container: CargoContainer): number => {
  return (container.usedCapacity / container.capacity) * 100;
};

// Find the most suitable container for a new item
export const findOptimalContainer = (
  item: CargoItem,
  containers: CargoContainer[]
): CargoContainer | undefined => {
  // Filter containers that have enough space
  const validContainers = containers.filter(
    (container) => container.capacity - container.usedCapacity >= item.volume
  );

  if (validContainers.length === 0) return undefined;

  // Sort by location match (prefer same module as related items), then by available space
  const sortedContainers = validContainers.sort((a, b) => {
    // Priority 1: Match item category with container purpose (if possible)
    const aMatchesCategory = a.name.toLowerCase().includes(item.category.toLowerCase());
    const bMatchesCategory = b.name.toLowerCase().includes(item.category.toLowerCase());
    
    if (aMatchesCategory && !bMatchesCategory) return -1;
    if (!aMatchesCategory && bMatchesCategory) return 1;
    
    // Priority 2: Prefer containers with more items of the same category
    const aRelatedItems = 0; // This would need actual items data to calculate
    const bRelatedItems = 0; // This would need actual items data to calculate
    
    if (aRelatedItems !== bRelatedItems) {
      return bRelatedItems - aRelatedItems; // Higher count first
    }
    
    // Priority 3: Prefer containers with more available space
    const aAvailableSpace = a.capacity - a.usedCapacity;
    const bAvailableSpace = b.capacity - b.usedCapacity;
    
    return bAvailableSpace - aAvailableSpace; // More space first
  });

  return sortedContainers[0];
};

// Generate recommendations for cargo placement
export const generatePlacementRecommendations = (
  item: CargoItem,
  containers: CargoContainer[]
): CargoRecommendation | undefined => {
  const optimalContainer = findOptimalContainer(item, containers);
  
  if (!optimalContainer) {
    return generateRearrangementRecommendations(item, containers);
  }
  
  return {
    type: 'placement',
    items: [item.id],
    containers: [optimalContainer.id],
    description: `Place ${item.name} in ${optimalContainer.name}`,
    reason: `Optimal location based on item category and available space`,
    priority: item.priority,
  };
};

// Generate recommendations for rearrangement when space is limited
export const generateRearrangementRecommendations = (
  newItem: CargoItem,
  containers: CargoContainer[],
  items: CargoItem[] = []
): CargoRecommendation | undefined => {
  // This is a simplified version - a real implementation would be more complex
  // looking at actual items and optimizing based on retrieval time, priority, etc.
  
  // Find containers with low priority items that could be moved
  const candidateContainers = containers.filter(container => {
    return container.location !== 'waste-container' && 
           calculateUtilization(container) > 70; // Containers that are getting full
  });
  
  if (candidateContainers.length === 0) return undefined;
  
  // In a real implementation, we would analyze which items to move where
  // For now, we'll just suggest a general rearrangement
  return {
    type: 'rearrangement',
    items: [], // We don't have specific items to suggest moving in this mock
    containers: candidateContainers.map(c => c.id),
    description: `Rearrange items in ${candidateContainers.map(c => c.name).join(', ')} to make space for ${newItem.name}`,
    reason: 'Current storage configuration doesn't have enough space in optimal locations',
    priority: newItem.priority,
  };
};

// Find items that can be retrieved quickly
export const findQuickestRetrievalItems = (
  items: CargoItem[],
  searchTerm: string
): CargoItem[] => {
  // Filter items that match the search term
  const matchingItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort by retrieval time (quickest first)
  return matchingItems.sort((a, b) => a.retrievalTime - b.retrievalTime);
};

// Identify items that are about to expire
export const findExpiringItems = (
  items: CargoItem[],
  daysThreshold: number = 30
): CargoItem[] => {
  const now = new Date();
  const thresholdDate = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);

  return items
    .filter(
      (item) => 
        item.expiryDate && 
        item.expiryDate > now && 
        item.expiryDate < thresholdDate &&
        item.status !== 'waste' &&
        item.status !== 'expired'
    )
    .sort((a, b) => {
      // This is safe because we filtered for items with expiryDate
      return (a.expiryDate as Date).getTime() - (b.expiryDate as Date).getTime();
    });
};

// Identify waste items that need disposal
export const findWasteItems = (items: CargoItem[]): CargoItem[] => {
  return items.filter(
    (item) => item.status === 'waste' || item.status === 'expired'
  );
};

// Calculate waste container usage
export const calculateWasteContainerStatus = (
  containers: CargoContainer[]
): { container: CargoContainer; utilization: number } | undefined => {
  const wasteContainer = containers.find(
    (container) => container.location === 'waste-container'
  );

  if (!wasteContainer) return undefined;

  return {
    container: wasteContainer,
    utilization: calculateUtilization(wasteContainer),
  };
};

// Generate recommendations for waste disposal
export const generateWasteRecommendations = (
  items: CargoItem[],
  containers: CargoContainer[]
): CargoRecommendation | undefined => {
  const wasteItems = findWasteItems(items);
  if (wasteItems.length === 0) return undefined;

  const wasteContainerStatus = calculateWasteContainerStatus(containers);
  if (!wasteContainerStatus) return undefined;

  const { container, utilization } = wasteContainerStatus;

  return {
    type: 'waste',
    items: wasteItems.map(item => item.id),
    containers: [container.id],
    description: `Move ${wasteItems.length} waste items to waste container`,
    reason: `Waste container is at ${utilization.toFixed(1)}% capacity`,
    priority: utilization > 75 ? 'high' : utilization > 50 ? 'medium' : 'low',
  };
};

// Generate cargo return plan
export const generateReturnPlan = (
  items: CargoItem[],
  containers: CargoContainer[]
): CargoRecommendation | undefined => {
  const wasteItems = findWasteItems(items);
  if (wasteItems.length === 0) return undefined;

  return {
    type: 'return',
    items: wasteItems.map(item => item.id),
    containers: containers
      .filter(container => container.location === 'waste-container')
      .map(container => container.id),
    description: `Prepare ${wasteItems.length} waste items for return on next resupply mission`,
    reason: 'Optimize return cargo space and station cleanliness',
    priority: 'medium',
  };
};

// Format date for display
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

// Format days remaining until expiry
export const formatDaysRemaining = (expiryDate: Date): string => {
  const now = new Date();
  const diffTime = expiryDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return 'Expired';
  } else if (diffDays === 0) {
    return 'Expires today';
  } else if (diffDays === 1) {
    return 'Expires tomorrow';
  } else {
    return `${diffDays} days remaining`;
  }
};

// Get status color based on item status
export const getStatusColor = (status: CargoStatus): string => {
  switch (status) {
    case 'available':
      return 'bg-space-success';
    case 'in-use':
      return 'bg-space-accent';
    case 'expired':
      return 'bg-space-warning';
    case 'waste':
      return 'bg-destructive';
    default:
      return 'bg-muted';
  }
};

// Get priority color based on item priority
export const getPriorityColor = (priority: CargoPriority): string => {
  switch (priority) {
    case 'critical':
      return 'text-destructive';
    case 'high':
      return 'text-space-warning';
    case 'medium':
      return 'text-space-accent';
    case 'low':
      return 'text-muted-foreground';
    default:
      return 'text-muted-foreground';
  }
};

// Get location label
export const getLocationLabel = (location: CargoLocation): string => {
  switch (location) {
    case 'module-a':
      return 'Module A';
    case 'module-b':
      return 'Module B';
    case 'module-c':
      return 'Module C';
    case 'storage-bay':
      return 'Storage Bay';
    case 'waste-container':
      return 'Waste Container';
    default:
      return location;
  }
};
