
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCargo } from '@/context/CargoContext';
import { calculateUtilization, getStatusColor, getPriorityColor } from '@/utils/cargoUtils';
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Box, PanelTop, Package, RotateCcw, Trash2 } from "lucide-react";

const Dashboard: React.FC = () => {
  const { items, containers, recommendations } = useCargo();

  const totalItems = items.length;
  const availableItems = items.filter(item => item.status === 'available').length;
  const inUseItems = items.filter(item => item.status === 'in-use').length;
  const wasteItems = items.filter(item => item.status === 'waste' || item.status === 'expired').length;

  const moduleA = containers.find(c => c.name === 'Medical Storage' || c.name === 'Personal Storage');
  const moduleB = containers.find(c => c.name === 'Food Storage');
  const moduleC = containers.find(c => c.name === 'Science Lab Storage');
  const storageBay = containers.find(c => c.name === 'Equipment Storage');
  const wasteContainer = containers.find(c => c.name === 'Waste Collection');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4">
        <Card className="flex-1 space-container">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl font-bold flex items-center">
              <Package className="mr-2 h-5 w-5 text-space-accent" />
              Cargo Overview
            </CardTitle>
            <CardDescription>Current inventory status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-space-blue/30 text-center">
                <span className="text-2xl font-bold">{totalItems}</span>
                <span className="text-sm text-muted-foreground">Total Items</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-space-blue/30 text-center">
                <span className="text-2xl font-bold text-space-success">{availableItems}</span>
                <span className="text-sm text-muted-foreground">Available</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-space-blue/30 text-center">
                <span className="text-2xl font-bold text-space-accent">{inUseItems}</span>
                <span className="text-sm text-muted-foreground">In Use</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-space-blue/30 text-center">
                <span className="text-2xl font-bold text-space-warning">{wasteItems}</span>
                <span className="text-sm text-muted-foreground">Waste/Expired</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex-1 space-container">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl font-bold flex items-center">
              <Box className="mr-2 h-5 w-5 text-space-accent" />
              Storage Utilization
            </CardTitle>
            <CardDescription>Current space usage by module</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {moduleA && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Module A</span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(calculateUtilization(moduleA))}%
                  </span>
                </div>
                <Progress value={calculateUtilization(moduleA)} className="h-2" />
              </div>
            )}
            
            {moduleB && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Module B</span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(calculateUtilization(moduleB))}%
                  </span>
                </div>
                <Progress value={calculateUtilization(moduleB)} className="h-2" />
              </div>
            )}
            
            {moduleC && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Module C</span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(calculateUtilization(moduleC))}%
                  </span>
                </div>
                <Progress value={calculateUtilization(moduleC)} className="h-2" />
              </div>
            )}
            
            {storageBay && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Storage Bay</span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(calculateUtilization(storageBay))}%
                  </span>
                </div>
                <Progress value={calculateUtilization(storageBay)} className="h-2" />
              </div>
            )}
            
            {wasteContainer && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Waste Container</span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(calculateUtilization(wasteContainer))}%
                  </span>
                </div>
                <Progress value={calculateUtilization(wasteContainer)} className="h-2" 
                  className={`h-2 ${
                    calculateUtilization(wasteContainer) > 75 
                      ? 'bg-destructive/25' 
                      : calculateUtilization(wasteContainer) > 50 
                        ? 'bg-space-warning/25' 
                        : 'bg-muted'
                  }`}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="space-container">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center">
            <PanelTop className="mr-2 h-5 w-5 text-space-accent" />
            Recommendations
          </CardTitle>
          <CardDescription>System suggestions for optimal cargo management</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="placement">
            <TabsList className="grid grid-cols-4 mb-4">
              <TabsTrigger value="placement">Placement</TabsTrigger>
              <TabsTrigger value="retrieval">Retrieval</TabsTrigger>
              <TabsTrigger value="rearrangement">Rearrangement</TabsTrigger>
              <TabsTrigger value="waste">Waste</TabsTrigger>
            </TabsList>
            
            <TabsContent value="placement" className="space-y-4">
              {recommendations.filter(r => r.type === 'placement').length > 0 ? (
                recommendations.filter(r => r.type === 'placement').map(recommendation => (
                  <div key={recommendation.description} className="border border-border p-4 rounded-lg bg-space-blue/20">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium">{recommendation.description}</h4>
                      <Badge className={getPriorityColor(recommendation.priority)} variant="outline">
                        {recommendation.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{recommendation.reason}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="mx-auto h-10 w-10 mb-2 opacity-50" />
                  <p>No placement recommendations at this time.</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="retrieval" className="space-y-4">
              {recommendations.filter(r => r.type === 'retrieval').length > 0 ? (
                recommendations.filter(r => r.type === 'retrieval').map(recommendation => (
                  <div key={recommendation.description} className="border border-border p-4 rounded-lg bg-space-blue/20">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium">{recommendation.description}</h4>
                      <Badge className={getPriorityColor(recommendation.priority)} variant="outline">
                        {recommendation.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{recommendation.reason}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <RotateCcw className="mx-auto h-10 w-10 mb-2 opacity-50" />
                  <p>No retrieval recommendations at this time.</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="rearrangement" className="space-y-4">
              {recommendations.filter(r => r.type === 'rearrangement').length > 0 ? (
                recommendations.filter(r => r.type === 'rearrangement').map(recommendation => (
                  <div key={recommendation.description} className="border border-border p-4 rounded-lg bg-space-blue/20">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium">{recommendation.description}</h4>
                      <Badge className={getPriorityColor(recommendation.priority)} variant="outline">
                        {recommendation.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{recommendation.reason}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <RotateCcw className="mx-auto h-10 w-10 mb-2 opacity-50" />
                  <p>No rearrangement recommendations at this time.</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="waste" className="space-y-4">
              {recommendations.filter(r => r.type === 'waste' || r.type === 'return').length > 0 ? (
                recommendations.filter(r => r.type === 'waste' || r.type === 'return').map(recommendation => (
                  <div key={recommendation.description} className="border border-border p-4 rounded-lg bg-space-blue/20">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium">{recommendation.description}</h4>
                      <Badge className={getPriorityColor(recommendation.priority)} variant="outline">
                        {recommendation.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{recommendation.reason}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Trash2 className="mx-auto h-10 w-10 mb-2 opacity-50" />
                  <p>No waste management recommendations at this time.</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
