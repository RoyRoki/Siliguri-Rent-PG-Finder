import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import HelpWidget from '../ui/HelpWidget';
import WishlistSidebar from '../ui/WishlistSidebar';
import PropertyComparison from '../ui/PropertyComparison';
import OnboardingTour from '../ui/OnboardingTour';
import { useWishlist } from '../../contexts/WishlistContext';

const Layout = () => {
  const [showWishlist, setShowWishlist] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const { wishlistItems, compareList } = useWishlist();

  return (
    <div className="min-h-screen flex flex-col">
      <Header onToggleWishlist={() => setShowWishlist(true)} />
      
      <main className="flex-1">
        <Outlet />
      </main>
      
      <Footer />
      
      {/* Global UI Components */}
      <HelpWidget />
      
      <WishlistSidebar 
        isOpen={showWishlist}
        onClose={() => setShowWishlist(false)}
        onOpenComparison={() => setShowComparison(true)}
      />
      
      <PropertyComparison
        isOpen={showComparison}
        onClose={() => setShowComparison(false)}
        properties={compareList}
      />
      
      <OnboardingTour />
    </div>
  );
};

export default Layout;