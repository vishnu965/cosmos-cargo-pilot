
import React from 'react';
import Navigation from './Navigation';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-space-dark text-foreground">
      <Navigation />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 md:py-8 max-w-6xl">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
