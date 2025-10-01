import { useState, useEffect } from 'react';

const useSubscriptionPopup = () => {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Check if popup was already shown or dismissed
    const popupShown = localStorage.getItem('subscription_popup_shown');
    const subscriptionDate = localStorage.getItem('subscription_date');
    const dismissedDate = localStorage.getItem('subscription_dismissed');

    // Don't show if already subscribed or recently dismissed
    if (popupShown) {
      return;
    }

    // Show popup after 5 seconds
    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const closePopup = () => {
    setShowPopup(false);
  };

  return {
    showPopup,
    closePopup
  };
};

export default useSubscriptionPopup;
