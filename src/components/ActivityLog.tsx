
import React, { useState } from 'react';
import { useCargo } from '@/context/CargoContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLocationLabel, formatDate } from '@/utils/cargoUtils';
import { LogEntry } from '@/types/cargo';
import { 
  ScrollText, 
  Plus, 
  RotateCcw, 
  Trash2, 
  ArrowDownToLine, 
  PackageCheck
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ActivityLog: React.FC = () => {
  const { logs } = useCargo();
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  // Get action icon based on action type
  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'add':
        return <Plus className="h-4 w-4 text-space-accent" />;
      case 'retrieve':
        return <PackageCheck className="h-4 w-4 text-primary" />;
      case 'move':
        return <RotateCcw className="h-4 w-4 text-space-purple" />;
      case 'dispose':
        return <Trash2 className="h-4 w-4 text-destructive" />;
      case 'rearrange':
        return <ArrowDownToLine className="h-4 w-4 text-space-warning" />;
      default:
        return <ScrollText className="h-4 w-4" />;
    }
  };
  
  // Get action text class based on action type
  const getActionClass = (actionType: string) => {
    switch (actionType) {
      case 'add':
        return 'text-space-accent';
      case 'retrieve':
        return 'text-primary';
      case 'move':
        return 'text-space-purple';
      case 'dispose':
        return 'text-destructive';
      case 'rearrange':
        return 'text-space-warning';
      default:
        return '';
    }
  };
  
  // Filter logs based on action type
  const filteredLogs = typeFilter === 'all' 
    ? logs 
    : logs.filter(log => log.actionType === typeFilter);

  // Group logs by date
  const groupLogsByDate = (logs: LogEntry[]) => {
    const grouped: Record<string, LogEntry[]> = {};
    
    logs.forEach(log => {
      const date = log.timestamp.toDateString();
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(log);
    });
    
    return grouped;
  };
  
  const groupedLogs = groupLogsByDate(filteredLogs);

  return (
    <div className="space-y-6">
      <Card className="space-container">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-xl font-bold flex items-center">
                <ScrollText className="mr-2 h-5 w-5 text-space-accent" />
                Activity Log
              </CardTitle>
              <CardDescription>
                Record of all cargo operations
              </CardDescription>
            </div>
            <div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="add">Add</SelectItem>
                  <SelectItem value="retrieve">Retrieve</SelectItem>
                  <SelectItem value="move">Move</SelectItem>
                  <SelectItem value="dispose">Dispose</SelectItem>
                  <SelectItem value="rearrange">Rearrange</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {Object.entries(groupedLogs).length > 0 ? (
            <div className="space-y-6">
              {Object.entries(groupedLogs).map(([date, dayLogs]) => (
                <div key={date} className="space-y-2">
                  <h3 className="font-medium text-sm text-muted-foreground">
                    {new Date(date).toLocaleDateString(undefined, { 
                      weekday: 'long', 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric' 
                    })}
                  </h3>
                  
                  <div className="space-y-3 relative pl-6 before:absolute before:left-2 before:top-0 before:h-full before:w-px before:bg-border">
                    {dayLogs.map(log => (
                      <div key={log.id} className="relative">
                        <div className="absolute -left-6 top-1 flex h-4 w-4 items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-muted-foreground"></div>
                        </div>
                        
                        <div className="rounded-lg border border-border bg-space-blue/20 p-3">
                          <div className="flex items-center space-x-2 mb-1">
                            <div className="rounded-full bg-space-blue/50 p-1">
                              {getActionIcon(log.actionType)}
                            </div>
                            <span className={`font-medium capitalize ${getActionClass(log.actionType)}`}>
                              {log.actionType}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(log.timestamp)}
                            </span>
                          </div>
                          
                          <p className="text-sm">{log.description}</p>
                          
                          {(log.locationFrom || log.locationTo) && (
                            <div className="mt-2 text-xs text-muted-foreground">
                              {log.locationFrom && log.locationTo ? (
                                <span>
                                  {getLocationLabel(log.locationFrom)} → {getLocationLabel(log.locationTo)}
                                </span>
                              ) : log.locationFrom ? (
                                <span>From: {getLocationLabel(log.locationFrom)}</span>
                              ) : log.locationTo ? (
                                <span>To: {getLocationLabel(log.locationTo)}</span>
                              ) : null}
                            </div>
                          )}
                          
                          <div className="mt-1 text-xs text-muted-foreground">
                            User: {log.userId}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <ScrollText className="mx-auto h-10 w-10 mb-2 opacity-50" />
              <p>No logs found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityLog;
