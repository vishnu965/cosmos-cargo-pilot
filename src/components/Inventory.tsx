
import React, { useState, useEffect } from 'react';
import { useCargo } from '@/context/CargoContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatDate, formatDaysRemaining, getStatusColor, getPriorityColor, getLocationLabel } from '@/utils/cargoUtils';
import { CargoItem, CargoLocation, CargoStatus, CargoPriority, CargoCategory, Dimensions } from '@/types/cargo';
import { Search, Filter, Plus, Package, Trash2, RotateCcw, Ruler } from "lucide-react";

const Inventory: React.FC = () => {
  const { items, searchItems, addItem, moveItem, disposeItem } = useCargo();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CargoStatus | 'all'>('all');
  const [locationFilter, setLocationFilter] = useState<CargoLocation | 'all'>('all');
  const [newItemDialogOpen, setNewItemDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState<Partial<CargoItem>>({
    name: '',
    description: '',
    category: 'equipment',
    location: 'module-a',
    status: 'available',
    priority: 'medium',
    volume: 0.1,
    retrievalTime: 2,
    dimensions: {
      length: 0.1,
      width: 0.1,
      height: 0.1
    }
  });

  // Calculate volume from dimensions when they change
  useEffect(() => {
    if (newItem.dimensions) {
      const { length, width, height } = newItem.dimensions;
      const calculatedVolume = length * width * height;
      setNewItem(prev => ({ ...prev, volume: Number(calculatedVolume.toFixed(2)) }));
    }
  }, [newItem.dimensions]);

  // Update a dimension and recalculate volume
  const updateDimension = (dimension: keyof Dimensions, value: number) => {
    setNewItem(prev => ({
      ...prev,
      dimensions: {
        ...(prev.dimensions || { length: 0.1, width: 0.1, height: 0.1 }),
        [dimension]: value
      }
    }));
  };

  // Filter and search items
  const filteredItems = items.filter(item => {
    // Apply status filter
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }
    
    // Apply location filter
    if (locationFilter !== 'all' && item.location !== locationFilter) {
      return false;
    }
    
    // Apply search term
    if (searchTerm.trim() !== '') {
      return (
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return true;
  });

  // Handle adding a new item
  const handleAddItem = () => {
    if (!newItem.name || !newItem.description) {
      return;
    }
    
    addItem(newItem as Omit<CargoItem, 'id' | 'dateAdded'>);
    setNewItem({
      name: '',
      description: '',
      category: 'equipment',
      location: 'module-a',
      status: 'available',
      priority: 'medium',
      volume: 0.1,
      retrievalTime: 2,
      dimensions: {
        length: 0.1,
        width: 0.1,
        height: 0.1
      }
    });
    setNewItemDialogOpen(false);
  };

  // Handle moving an item to waste
  const handleDisposeItem = (id: string) => {
    disposeItem(id, 'current-user');
  };

  return (
    <div className="space-y-6">
      <Card className="space-container">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-xl font-bold flex items-center">
                <Package className="mr-2 h-5 w-5 text-space-accent" />
                Cargo Inventory
              </CardTitle>
              <CardDescription>Manage and locate all cargo items</CardDescription>
            </div>
            <div className="flex space-x-2">
              <Dialog open={newItemDialogOpen} onOpenChange={setNewItemDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-space-accent text-primary hover:bg-space-accent/90">
                    <Plus className="h-4 w-4 mr-1" /> Add Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="space-container">
                  <DialogHeader>
                    <DialogTitle>Add New Cargo Item</DialogTitle>
                    <DialogDescription>Enter details for the new item</DialogDescription>
                  </DialogHeader>
                  
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="name" className="text-right text-sm">Name</label>
                      <Input
                        id="name"
                        className="col-span-3"
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="description" className="text-right text-sm">Description</label>
                      <Input
                        id="description"
                        className="col-span-3"
                        value={newItem.description}
                        onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="category" className="text-right text-sm">Category</label>
                      <Select
                        value={newItem.category}
                        onValueChange={(value) => setNewItem({ ...newItem, category: value as CargoCategory })}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="food">Food</SelectItem>
                          <SelectItem value="equipment">Equipment</SelectItem>
                          <SelectItem value="medicine">Medicine</SelectItem>
                          <SelectItem value="scientific">Scientific</SelectItem>
                          <SelectItem value="personal">Personal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="location" className="text-right text-sm">Location</label>
                      <Select
                        value={newItem.location}
                        onValueChange={(value) => setNewItem({ ...newItem, location: value as CargoLocation })}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="module-a">Module A</SelectItem>
                          <SelectItem value="module-b">Module B</SelectItem>
                          <SelectItem value="module-c">Module C</SelectItem>
                          <SelectItem value="storage-bay">Storage Bay</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="priority" className="text-right text-sm">Priority</label>
                      <Select
                        value={newItem.priority}
                        onValueChange={(value) => setNewItem({ ...newItem, priority: value as CargoPriority })}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="critical">Critical</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="border rounded-lg p-4 mb-2">
                      <div className="flex items-center mb-3">
                        <Ruler className="h-4 w-4 mr-2" />
                        <h3 className="text-sm font-medium">Dimensions (meters)</h3>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label htmlFor="length" className="text-xs text-muted-foreground">Length</label>
                          <Input
                            id="length"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={newItem.dimensions?.length}
                            onChange={(e) => updateDimension('length', parseFloat(e.target.value))}
                          />
                        </div>
                        
                        <div>
                          <label htmlFor="width" className="text-xs text-muted-foreground">Width</label>
                          <Input
                            id="width"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={newItem.dimensions?.width}
                            onChange={(e) => updateDimension('width', parseFloat(e.target.value))}
                          />
                        </div>
                        
                        <div>
                          <label htmlFor="height" className="text-xs text-muted-foreground">Height</label>
                          <Input
                            id="height"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={newItem.dimensions?.height}
                            onChange={(e) => updateDimension('height', parseFloat(e.target.value))}
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="volume" className="text-right text-sm">Volume (m³)</label>
                      <Input
                        id="volume"
                        type="number"
                        step="0.01"
                        min="0.01"
                        className="col-span-3"
                        value={newItem.volume}
                        readOnly
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="retrievalTime" className="text-right text-sm">Retrieval Time (min)</label>
                      <Input
                        id="retrievalTime"
                        type="number"
                        step="0.5"
                        min="0.5"
                        className="col-span-3"
                        value={newItem.retrievalTime}
                        onChange={(e) => setNewItem({ ...newItem, retrievalTime: parseFloat(e.target.value) })}
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <label htmlFor="expiryDate" className="text-right text-sm">Expiry Date</label>
                      <Input
                        id="expiryDate"
                        type="date"
                        className="col-span-3"
                        onChange={(e) => {
                          const date = e.target.value ? new Date(e.target.value) : undefined;
                          setNewItem({ ...newItem, expiryDate: date });
                        }}
                      />
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setNewItemDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button className="bg-space-accent text-primary hover:bg-space-accent/90" onClick={handleAddItem}>
                      Add Item
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search cargo..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as CargoStatus | 'all')}>
                <SelectTrigger className="w-[130px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="in-use">In Use</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="waste">Waste</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={locationFilter} onValueChange={(value) => setLocationFilter(value as CargoLocation | 'all')}>
                <SelectTrigger className="w-[130px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="module-a">Module A</SelectItem>
                  <SelectItem value="module-b">Module B</SelectItem>
                  <SelectItem value="module-c">Module C</SelectItem>
                  <SelectItem value="storage-bay">Storage Bay</SelectItem>
                  <SelectItem value="waste-container">Waste Container</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Volume</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                          {item.expiryDate && (
                            <div className={`text-xs mt-1 ${
                              new Date() > item.expiryDate 
                                ? 'text-destructive' 
                                : new Date(item.expiryDate.getTime() - 30 * 24 * 60 * 60 * 1000) < new Date() 
                                  ? 'text-space-warning' 
                                  : 'text-muted-foreground'
                            }`}>
                              {formatDaysRemaining(item.expiryDate)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{item.category}</Badge>
                      </TableCell>
                      <TableCell>{getLocationLabel(item.location)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`status-indicator ${getStatusColor(item.status)} ${item.status === 'in-use' ? 'pulsing' : ''}`}></span>
                          <span className="capitalize">{item.status}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`capitalize ${getPriorityColor(item.priority)}`}>
                          {item.priority}
                        </span>
                      </TableCell>
                      <TableCell>
                        {item.volume.toFixed(2)} m³
                        {item.dimensions && (
                          <div className="text-xs text-muted-foreground">
                            {item.dimensions.length.toFixed(2)} × {item.dimensions.width.toFixed(2)} × {item.dimensions.height.toFixed(2)} m
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {item.status !== 'waste' && item.status !== 'expired' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Mark as waste"
                              onClick={() => handleDisposeItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                          {item.status !== 'waste' && item.status !== 'expired' && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" title="Move item">
                                  <RotateCcw className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="space-container">
                                <DialogHeader>
                                  <DialogTitle>Move Item</DialogTitle>
                                  <DialogDescription>
                                    Choose a new location for {item.name}
                                  </DialogDescription>
                                </DialogHeader>
                                
                                <div className="py-4">
                                  <Select
                                    defaultValue={item.location}
                                    onValueChange={(value: CargoLocation) => moveItem(item.id, value, 'current-user')}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select location" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="module-a">Module A</SelectItem>
                                      <SelectItem value="module-b">Module B</SelectItem>
                                      <SelectItem value="module-c">Module C</SelectItem>
                                      <SelectItem value="storage-bay">Storage Bay</SelectItem>
                                      <SelectItem value="waste-container">Waste Container</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                      No items found matching your criteria.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Inventory;
