
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Package, 
  Search as SearchIcon, 
  Trash2, 
  ScrollText,
  Menu,
  X,
  RocketIcon
} from 'lucide-react';

interface NavItemProps {
  icon: React.ReactNode;
  title: string;
  path: string;
  isActive: boolean;
  onClick?: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ 
  icon, 
  title, 
  path, 
  isActive,
  onClick 
}) => {
  return (
    <Link 
      to={path} 
      className="w-full"
      onClick={onClick}
    >
      <Button
        variant="ghost"
        className={cn(
          "w-full justify-start gap-2",
          isActive 
            ? "bg-space-accent/10 text-space-accent hover:bg-space-accent/20 hover:text-space-accent" 
            : "hover:bg-space-blue/20"
        )}
      >
        {icon}
        <span>{title}</span>
      </Button>
    </Link>
  );
};

const Navigation: React.FC = () => {
  const location = useLocation();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  
  const navItems = [
    {
      icon: <LayoutDashboard size={18} />,
      title: 'Dashboard',
      path: '/',
    },
    {
      icon: <Package size={18} />,
      title: 'Inventory',
      path: '/inventory',
    },
    {
      icon: <SearchIcon size={18} />,
      title: 'Search & Retrieve',
      path: '/search',
    },
    {
      icon: <Trash2 size={18} />,
      title: 'Waste Management',
      path: '/waste',
    },
    {
      icon: <ScrollText size={18} />,
      title: 'Activity Log',
      path: '/logs',
    },
  ];
  
  const toggleMobileNav = () => {
    setIsMobileNavOpen(!isMobileNavOpen);
  };
  
  const closeMobileNav = () => {
    setIsMobileNavOpen(false);
  };

  return (
    <>
      {/* Desktop Navigation */}
      <aside className="hidden md:flex flex-col h-screen sticky top-0 w-64 p-4 bg-space-blue border-r border-space-blue/50">
        <div className="mb-8 px-2">
          <div className="flex items-center gap-2 py-2">
            <RocketIcon className="h-6 w-6 text-space-accent" />
            <div className="font-bold text-xl text-space-accent">Cosmos Cargo</div>
          </div>
          <div className="text-xs text-muted-foreground pl-8 mt-1">Storage Advisor</div>
        </div>
        
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavItem
              key={item.path}
              icon={item.icon}
              title={item.title}
              path={item.path}
              isActive={location.pathname === item.path}
            />
          ))}
        </nav>
        
        <div className="mt-auto p-4 rounded-lg bg-space-blue/70 border border-space-blue animate-pulse-glow">
          <div className="text-xs text-muted-foreground mb-1">Station Status</div>
          <div className="font-medium text-sm">ISS - Alpha Ring</div>
          <div className="flex items-center mt-2">
            <div className="status-indicator bg-space-success pulsing mr-2"></div>
            <span className="text-xs">All systems nominal</span>
          </div>
        </div>
      </aside>
      
      {/* Mobile Navigation Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-space-blue/50 bg-space-blue sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <RocketIcon className="h-5 w-5 text-space-accent" />
          <div className="font-bold text-space-accent">Cosmos Cargo</div>
        </div>
        
        <Button variant="ghost" size="icon" onClick={toggleMobileNav}>
          {isMobileNavOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>
      
      {/* Mobile Navigation Menu */}
      {isMobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-background/80 backdrop-blur-sm animate-in fade-in">
          <div className="fixed inset-y-0 right-0 w-3/4 max-w-xs bg-space-blue p-4 shadow-lg animate-in slide-in-right">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <RocketIcon className="h-5 w-5 text-space-accent" />
                <div className="font-bold text-space-accent">Cosmos Cargo</div>
              </div>
              
              <Button variant="ghost" size="icon" onClick={toggleMobileNav}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavItem
                  key={item.path}
                  icon={item.icon}
                  title={item.title}
                  path={item.path}
                  isActive={location.pathname === item.path}
                  onClick={closeMobileNav}
                />
              ))}
            </nav>
            
            <div className="mt-6 p-4 rounded-lg bg-space-blue/70 border border-space-blue animate-pulse-glow">
              <div className="text-xs text-muted-foreground mb-1">Station Status</div>
              <div className="font-medium text-sm">ISS - Alpha Ring</div>
              <div className="flex items-center mt-2">
                <div className="status-indicator bg-space-success pulsing mr-2"></div>
                <span className="text-xs">All systems nominal</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navigation;
