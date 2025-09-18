import React, { useState, useEffect } from 'react';
import { Toaster } from 'sonner@2.0.3';
import { AuthPage } from './components/AuthPage';
import { BackendAuthPage } from './components/BackendAuthPage';
import { RecruiterJobsDemo } from './components/RecruiterJobsDemo';
import { PlansPage } from './components/PlansPage';
import { PaymentPage } from './components/PaymentPage';
import { Dashboard } from './components/Dashboard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { supabase } from './utils/supabase/client';
import { projectId } from './utils/supabase/info';

export default function App() {
  const [currentPage, setCurrentPage] = useState('auth');
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const useBackendAuth = (import.meta as any).env?.VITE_USE_BACKEND_AUTH === 'true';

  useEffect(() => {
    if (!useBackendAuth) {
      checkUser();
    } else {
      setLoading(false);
    }
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // Get user profile from backend using the new endpoint
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fd26a29c/auth/user/${session.user.id}`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.user) {
            if (result.user.isActive) {
              // Store session with user data for API calls
              setUser({ ...session.user, access_token: session.access_token });
              setUserProfile(result.user);
              setCurrentPage('dashboard');
            } else {
              setUser({ ...session.user, access_token: session.access_token });
              setCurrentPage('plans');
            }
          } else {
            // User not found in backend, go to auth
            setCurrentPage('auth');
          }
        } else {
          // Error fetching user profile
          setCurrentPage('auth');
        }
      } else {
        setCurrentPage('auth');
      }
    } catch (error) {
      console.error('Error checking user session:', error);
      setCurrentPage('auth');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSuccess = (userData) => {
    setUser(userData);
    setCurrentPage('plans');
  };

  const handleLoginSuccess = (session, profile) => {
    setUser({ ...session.user, access_token: session.access_token });
    setUserProfile(profile);
    if (profile?.isActive) {
      setCurrentPage('dashboard');
    } else {
      setCurrentPage('plans');
    }
  };

  const handleBackendLoginSuccess = (backendUser) => {
    setUser({ id: backendUser._id, email: backendUser.email, token: backendUser.token });
    setUserProfile({ role: backendUser.role, name: backendUser.name, isActive: true });
    setCurrentPage('dashboard');
  };

  const handlePlanSelected = (plan) => {
    setSelectedPlan(plan);
    setCurrentPage('payment');
  };

  const handlePaymentSuccess = () => {
    setCurrentPage('auth');
    setAuthMode('login');
    checkUser();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserProfile(null);
    setCurrentPage('auth');
    setAuthMode('login');
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />
      
      {currentPage === 'auth' && (
        useBackendAuth ? (
          <BackendAuthPage onSuccess={handleBackendLoginSuccess} />
        ) : (
          <AuthPage 
            mode={authMode}
            setMode={setAuthMode}
            onSignupSuccess={handleSignupSuccess}
            onLoginSuccess={handleLoginSuccess}
          />
        )
      )}
      
      {currentPage === 'plans' && (
        <PlansPage 
          user={user}
          onPlanSelected={handlePlanSelected}
        />
      )}
      
      {currentPage === 'payment' && selectedPlan && (
        <PaymentPage 
          user={user}
          plan={selectedPlan}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
      
      {currentPage === 'dashboard' && userProfile && (
        useBackendAuth ? (
          <div>
            <RecruiterJobsDemo token={(user as any)?.token} />
          </div>
        ) : (
          <Dashboard 
            user={user}
            profile={userProfile}
            onLogout={handleLogout}
          />
        )
      )}
    </div>
  );
}