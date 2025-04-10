
import React, { useState, useEffect } from 'react';
import { useCargo } from '@/context/CargoContext';
import { CargoItem } from '@/types/cargo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getStatusColor, getLocationLabel, formatDaysRemaining } from '@/utils/cargoUtils';
import { Search as SearchIcon, Timer, AlertTriangle, Calendar } from "lucide-react";
import { toast } from "@/components/ui/sonner";

const Search: React.FC = () => {
  const { searchItems, getExpiringItems } = useCargo();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<CargoItem[]>([]);
  const [expiringItems, setExpiringItems] = useState<CargoItem[]>([]);

  // Search for items when the search term changes
  useEffect(() => {
    if (searchTerm.trim() !== '') {
      const foundItems = searchItems(searchTerm);
      setResults(foundItems);
    } else {
      setResults([]);
    }
  }, [searchTerm, searchItems]);

  // Get expiring items on component mount
  useEffect(() => {
    setExpiringItems(getExpiringItems(30));
  }, [getExpiringItems]);

  // Handle search submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim() !== '') {
      const foundItems = searchItems(searchTerm);
      setResults(foundItems);
      
      if (foundItems.length === 0) {
        toast.info("No items found matching your search.");
      } else {
        toast.success(`Found ${foundItems.length} matching items.`);
      }
    }
  };

  // Format retrieval time
  const formatRetrievalTime = (minutes: number): string => {
    if (minutes < 1) {
      return `${Math.round(minutes * 60)} seconds`;
    } else if (minutes === 1) {
      return '1 minute';
    } else {
      return `${minutes} minutes`;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="space-container">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center">
            <SearchIcon className="mr-2 h-5 w-5 text-space-accent" />
            Quick Item Retrieval
          </CardTitle>
          <CardDescription>
            Find the fastest way to retrieve items
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search for items..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button 
                type="submit" 
                className="bg-space-accent text-primary hover:bg-space-accent/90"
              >
                Search
              </Button>
            </div>
          </form>

          {results.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Search Results (Sorted by retrieval time)</h3>
              
              <div className="space-y-3">
                {results.map((item) => (
                  <div 
                    key={item.id} 
                    className="p-4 rounded-lg border border-border bg-space-blue/20 space-glow"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium flex items-center">
                          <span className={`status-indicator ${getStatusColor(item.status)} mr-2`}></span>
                          {item.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                      <div className="flex items-center text-sm text-space-accent">
                        <Timer className="h-4 w-4 mr-1" />
                        {formatRetrievalTime(item.retrievalTime)}
                      </div>
                    </div>
                    
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <div className="bg-space-blue/30 px-2 py-1 rounded">
                        Location: {getLocationLabel(item.location)}
                      </div>
                      <div className="bg-space-blue/30 px-2 py-1 rounded capitalize">
                        Category: {item.category}
                      </div>
                      {item.expiryDate && (
                        <div className={`px-2 py-1 rounded ${
                          new Date() > item.expiryDate 
                            ? 'bg-destructive/20' 
                            : new Date(item.expiryDate.getTime() - 30 * 24 * 60 * 60 * 1000) < new Date() 
                              ? 'bg-space-warning/20' 
                              : 'bg-space-blue/30'
                        }`}>
                          {formatDaysRemaining(item.expiryDate)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {searchTerm.trim() === '' && (
            <div className="space-y-4">
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-space-warning mr-2" />
                <h3 className="text-lg font-medium">Items Expiring Soon</h3>
              </div>
              
              {expiringItems.length > 0 ? (
                <div className="space-y-3">
                  {expiringItems.map((item) => (
                    <div 
                      key={item.id} 
                      className="p-4 rounded-lg border border-border bg-space-blue/20"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                        <div className="flex items-center text-sm text-space-warning">
                          <Calendar className="h-4 w-4 mr-1" />
                          {item.expiryDate && formatDaysRemaining(item.expiryDate)}
                        </div>
                      </div>
                      
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <div className="bg-space-blue/30 px-2 py-1 rounded">
                          Location: {getLocationLabel(item.location)}
                        </div>
                        <div className="bg-space-blue/30 px-2 py-1 rounded">
                          Retrieval: {formatRetrievalTime(item.retrievalTime)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="mx-auto h-10 w-10 mb-2 opacity-50" />
                  <p>No items expiring in the next 30 days.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Search;
