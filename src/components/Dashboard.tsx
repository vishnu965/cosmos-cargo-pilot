I need to fix the imports in the files that are trying to import `toast` from the wrong location. Looking at the error, I need to modify the imports to use the `toast` function directly from the "sonner" package instead of from our local UI component.

Here's the full code for the affected files:

import React, { useState, useEffect } from 'react';
import { useCargo } from '@/context/CargoContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { CargoItem, CargoContainer, CargoRecommendation } from '@/types/cargo';
import { formatDate, getLocationLabel, formatDaysRemaining } from '@/utils/cargoUtils';
import { 
  Package, 
  BarChart3, 
  AlertTriangle, 
  Trash2, 
  ArrowRight, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  PackageCheck,
  Layers
} from "lucide-react";
import { toast } from "sonner";

const Dashboard: React.FC = () => {
  const { items, containers, recommendations, getExpiringItems, moveItem } = useCargo();
  const [expiringItems, setExpiringItems] = useState<CargoItem[]>([]);
  const [containerUtilization, setContainerUtilization] = useState<{id: string, name: string, percentage: number}[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [wasteItems, setWasteItems] = useState(0);
  const [criticalItems, setCriticalItems] = useState(0);

  // Calculate dashboard metrics on component mount and when data changes
  useEffect(() => {
    // Get expiring items (within 30 days)
    setExpiringItems(getExpiringItems(30));
    
    // Calculate container utilization
    const utilizationData = containers.map(container => ({
      id: container.id,
      name: getLocationLabel(container.location),
      percentage: (container.usedCapacity / container.capacity) * 100
    }));
    setContainerUtilization(utilizationData);
    
    // Count total items
    setTotalItems(items.length);
    
    // Count waste items
    setWasteItems(items.filter(item => item.status === 'waste' || item.status === 'expired').length);
    
    // Count critical items (expiring within 7 days or priority items)
    setCriticalItems(
      items.filter(item => 
        (item.expiryDate && new Date(item.expiryDate.getTime() - 7 * 24 * 60 * 60 * 1000) < new Date()) || 
        item.priority === 'high'
      ).length
    );
  }, [items, containers, getExpiringItems]);

  // Handle recommendation action
  const handleRecommendationAction = (recommendation: CargoRecommendation) => {
    if (recommendation.type === 'move') {
      // For move recommendations, we would typically show a modal to confirm
      // For this example, we'll just show a toast
      toast.info(`Recommendation: ${recommendation.description}`);
    } else if (recommendation.type === 'retrieval') {
      toast.info(`Retrieval recommendation: ${recommendation.description}`);
    } else if (recommendation.type === 'waste') {
      toast.info(`Waste recommendation: ${recommendation.description}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="space-container">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-space-accent" />
              <h3 className="text-sm font-medium">Total Inventory</h3>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">{totalItems}</div>
              <p className="text-xs text-muted-foreground">items in storage</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="space-container">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-space-warning" />
              <h3 className="text-sm font-medium">Critical Items</h3>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">{criticalItems}</div>
              <p className="text-xs text-muted-foreground">need attention</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="space-container">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Trash2 className="h-5 w-5 text-destructive" />
              <h3 className="text-sm font-medium">Waste Items</h3>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">{wasteItems}</div>
              <p className="text-xs text-muted-foreground">ready for disposal</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="space-container">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-space-accent" />
              <h3 className="text-sm font-medium">Expiring Soon</h3>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">{expiringItems.length}</div>
              <p className="text-xs text-muted-foreground">within 30 days</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Main Dashboard Content */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Container Utilization */}
        <Card className="space-container md:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center">
              <Layers className="mr-2 h-5 w-5 text-space-accent" />
              Storage Utilization
            </CardTitle>
            <CardDescription>
              Current capacity usage by container
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {containerUtilization.map((container) => (
                <div key={container.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">{container.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {Math.round(container.percentage)}%
                    </div>
                  </div>
                  <Progress 
                    value={container.percentage} 
                    className={`h-2 ${
                      container.percentage > 90 
                        ? 'bg-destructive/25' 
                        : container.percentage > 75 
                          ? 'bg-space-warning/25' 
                          : 'bg-muted'
                    }`} 
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Recommendations */}
        <Card className="space-container md:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center">
              <BarChart3 className="mr-2 h-5 w-5 text-space-accent" />
              System Recommendations
            </CardTitle>
            <CardDescription>
              Suggested actions to optimize storage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommendations.length > 0 ? (
                recommendations.map((recommendation, index) => (
                  <div 
                    key={index} 
                    className="p-3 rounded-lg border border-border bg-space-blue/20 space-glow"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium flex items-center">
                          {recommendation.type === 'move' && <ArrowRight className="h-4 w-4 mr-1 text-space-accent" />}
                          {recommendation.type === 'retrieval' && <PackageCheck className="h-4 w-4 mr-1 text-space-accent" />}
                          {recommendation.type === 'waste' && <Trash2 className="h-4 w-4 mr-1 text-destructive" />}
                          {recommendation.description}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1">{recommendation.reason}</p>
                      </div>
                      <Badge 
                        variant={
                          recommendation.priority === 'high' 
                            ? 'destructive' 
                            : recommendation.priority === 'medium' 
                              ? 'default' 
                              : 'outline'
                        }
                        className="capitalize"
                      >
                        {recommendation.priority}
                      </Badge>
                    </div>
                    <div className="mt-3">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-xs h-7"
                        onClick={() => handleRecommendationAction(recommendation)}
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Take Action
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="mx-auto h-10 w-10 mb-2 opacity-50" />
                  <p>No recommendations at this time.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Expiring Items */}
      <Card className="space-container">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center">
            <Calendar className="mr-2 h-5 w-5 text-space-accent" />
            Items Expiring Soon
          </CardTitle>
          <CardDescription>
            Items that need attention within 30 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          {expiringItems.length > 0 ? (
            <div className="space-y-4">
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="critical">Critical (7 days)</TabsTrigger>
                  <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="mt-4">
                  <div className="space-y-3">
                    {expiringItems.map((item) => (
                      <div 
                        key={item.id} 
                        className="p-3 rounded-lg border border-border bg-space-blue/20"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">{item.name}</h4>
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          </div>
                          <div className="flex items-center text-xs">
                            <Calendar className="h-3 w-3 mr-1 text-space-warning" />
                            {item.expiryDate && formatDaysRemaining(item.expiryDate)}
                          </div>
                        </div>
                        
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          <div className="bg-space-blue/30 px-2 py-1 rounded">
                            Location: {getLocationLabel(item.location)}
                          </div>
                          <div className="bg-space-blue/30 px-2 py-1 rounded capitalize">
                            Category: {item.category}
                          </div>
                          <div className="bg-space-blue/30 px-2 py-1 rounded">
                            Added: {formatDate(item.dateAdded)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="critical" className="mt-4">
                  <div className="space-y-3">
                    {expiringItems
                      .filter(item => 
                        item.expiryDate && 
                        new Date(item.expiryDate.getTime() - 7 * 24 * 60 * 60 * 1000) < new Date()
                      )
                      .map((item) => (
                        <div 
                          key={item.id} 
                          className="p-3 rounded-lg border border-destructive/30 bg-destructive/10"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium">{item.name}</h4>
                              <p className="text-xs text-muted-foreground">{item.description}</p>
                            </div>
                            <div className="flex items-center text-xs text-destructive">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {item.expiryDate && formatDaysRemaining(item.expiryDate)}
                            </div>
                          </div>
                          
                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            <div className="bg-space-blue/30 px-2 py-1 rounded">
                              Location: {getLocationLabel(item.location)}
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="h-6 text-xs"
                              onClick={() => moveItem(item.id, 'waste-container', 'current-user')}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Mark as Waste
                            </Button>
                          </div>
                        </div>
                      ))}
                    
                    {expiringItems.filter(item => 
                      item.expiryDate && 
                      new Date(item.expiryDate.getTime() - 7 * 24 * 60 * 60 * 1000) < new Date()
                    ).length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <CheckCircle2 className="mx-auto h-10 w-10 mb-2 opacity-50" />
                        <p>No critical expiring items.</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="upcoming" className="mt-4">
                  <div className="space-y-3">
                    {expiringItems
                      .filter(item => 
                        item.expiryDate && 
                        new Date(item.expiryDate.getTime() - 7 * 24 * 60 * 60 * 1000) >= new Date()
                      )
                      .map((item) => (
                        <div 
                          key={item.id} 
                          className="p-3 rounded-lg border border-border bg-space-blue/20"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium">{item.name}</h4>
                              <p className="text-xs text-muted-foreground">{item.description}</p>
                            </div>
                            <div className="flex items-center text-xs text-space-accent">
                              <Calendar className="h-3 w-3 mr-1" />
                              {item.expiryDate && formatDaysRemaining(item.expiryDate)}
                            </div>
                          </div>
                          
                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            <div className="bg-space-blue/30 px-2 py-1 rounded">
                              Location: {getLocationLabel(item.location)}
                            </div>
                            <div className="bg-space-blue/30 px-2 py-1 rounded capitalize">
                              Category: {item.category}
                            </div>
                          </div>
                        </div>
                      ))}
                    
                    {expiringItems.filter(item => 
                      item.expiryDate && 
                      new Date(item.expiryDate.getTime() - 7 * 24 * 60 * 60 * 1000) >= new Date()
                    ).length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <Calendar className="mx-auto h-10 w-10 mb-2 opacity-50" />
                        <p>No upcoming expiring items.</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-10 w-10 mb-2 opacity-50" />
              <p>No items expiring within 30 days.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
