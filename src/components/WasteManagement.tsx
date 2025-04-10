
import React, { useEffect, useState } from 'react';
import { useCargo } from '@/context/CargoContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { getLocationLabel, formatDate } from '@/utils/cargoUtils';
import { CargoItem, CargoContainer } from '@/types/cargo';
import { Trash2, ArrowDownToLine, PackageCheck } from "lucide-react";
import { toast } from "@/components/ui/sonner";

const WasteManagement: React.FC = () => {
  const { items, containers, disposeItem } = useCargo();
  const [wasteItems, setWasteItems] = useState<CargoItem[]>([]);
  const [wasteContainer, setWasteContainer] = useState<CargoContainer | null>(null);
  const [utilizationPercentage, setUtilizationPercentage] = useState(0);

  // Get waste items and container on component mount and when items/containers change
  useEffect(() => {
    const filteredWasteItems = items.filter(
      (item) => item.status === 'waste' || item.status === 'expired'
    );
    setWasteItems(filteredWasteItems);

    const foundWasteContainer = containers.find(
      (container) => container.location === 'waste-container'
    );
    
    if (foundWasteContainer) {
      setWasteContainer(foundWasteContainer);
      setUtilizationPercentage(
        (foundWasteContainer.usedCapacity / foundWasteContainer.capacity) * 100
      );
    }
  }, [items, containers]);

  // Handle disposing an item
  const handleDisposeItem = (id: string) => {
    disposeItem(id, 'current-user');
    toast.success("Item marked as waste");
  };

  // Handle scheduling waste undock
  const handleScheduleUndock = () => {
    toast.success("Waste undock scheduled for next resupply mission");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-container">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center">
              <Trash2 className="mr-2 h-5 w-5 text-space-accent" />
              Waste Container Status
            </CardTitle>
            <CardDescription>
              Current waste storage utilization
            </CardDescription>
          </CardHeader>
          <CardContent>
            {wasteContainer ? (
              <div className="space-y-6">
                <div className="text-center py-4">
                  <div className="text-3xl font-bold">
                    {Math.round(utilizationPercentage)}%
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Waste Container Capacity Used
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Progress 
                    value={utilizationPercentage} 
                    className={`h-3 ${
                      utilizationPercentage > 75 
                        ? 'bg-destructive/25' 
                        : utilizationPercentage > 50 
                          ? 'bg-space-warning/25' 
                          : 'bg-muted'
                    }`} 
                  />
                  
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-space-blue/30 p-3 rounded-lg text-center">
                    <div className="text-lg font-medium">
                      {wasteItems.length}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Waste Items
                    </div>
                  </div>
                  
                  <div className="bg-space-blue/30 p-3 rounded-lg text-center">
                    <div className="text-lg font-medium">
                      {wasteContainer.usedCapacity.toFixed(2)} m³
                    </div>
                    <div className="text-xs text-muted-foreground">
                      of {wasteContainer.capacity.toFixed(2)} m³
                    </div>
                  </div>
                </div>
                
                <Button 
                  className="w-full bg-space-accent text-primary hover:bg-space-accent/90"
                  onClick={handleScheduleUndock}
                >
                  <ArrowDownToLine className="h-4 w-4 mr-2" />
                  Schedule Waste Undock
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Trash2 className="mx-auto h-10 w-10 mb-2 opacity-50" />
                <p>No waste container available.</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="space-container">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center">
              <PackageCheck className="mr-2 h-5 w-5 text-space-accent" />
              Expiring Items
            </CardTitle>
            <CardDescription>
              Items approaching expiry that should be checked
            </CardDescription>
          </CardHeader>
          <CardContent>
            {items.filter(item => 
              item.expiryDate && 
              new Date() < item.expiryDate && 
              new Date(item.expiryDate.getTime() - 30 * 24 * 60 * 60 * 1000) < new Date() &&
              item.status !== 'waste' &&
              item.status !== 'expired'
            ).length > 0 ? (
              <div className="space-y-4">
                {items
                  .filter(item => 
                    item.expiryDate && 
                    new Date() < item.expiryDate && 
                    new Date(item.expiryDate.getTime() - 30 * 24 * 60 * 60 * 1000) < new Date() &&
                    item.status !== 'waste' &&
                    item.status !== 'expired'
                  )
                  .sort((a, b) => {
                    if (a.expiryDate && b.expiryDate) {
                      return a.expiryDate.getTime() - b.expiryDate.getTime();
                    }
                    return 0;
                  })
                  .map(item => (
                    <div 
                      key={item.id} 
                      className="p-3 rounded-lg border border-border bg-space-blue/20 flex justify-between items-center"
                    >
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Expires: {item.expiryDate && formatDate(item.expiryDate)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Location: {getLocationLabel(item.location)}
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-destructive border-destructive/20 hover:bg-destructive/10"
                        onClick={() => handleDisposeItem(item.id)}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Dispose
                      </Button>
                    </div>
                  ))
                }
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <PackageCheck className="mx-auto h-10 w-10 mb-2 opacity-50" />
                <p>No items expiring soon.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Card className="space-container">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center">
            <Trash2 className="mr-2 h-5 w-5 text-space-accent" />
            Waste Inventory
          </CardTitle>
          <CardDescription>
            Current waste and expired items
          </CardDescription>
        </CardHeader>
        <CardContent>
          {wasteItems.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Volume</TableHead>
                    <TableHead>Date Added</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {wasteItems.map(item => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.description}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{item.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={item.status === 'waste' ? 'destructive' : 'default'}
                          className="capitalize"
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{item.volume.toFixed(2)} m³</TableCell>
                      <TableCell>{formatDate(item.dateAdded)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Trash2 className="mx-auto h-10 w-10 mb-2 opacity-50" />
              <p>No waste items in inventory.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WasteManagement;
