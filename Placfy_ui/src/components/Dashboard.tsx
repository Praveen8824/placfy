import React, { useState } from 'react';
import { RecruiterDashboard } from './RecruiterDashboard';
import { HRDashboard } from './HRDashboard';
import { CombinedDashboard } from './CombinedDashboard';

interface DashboardProps {
  user: any;
  profile: any;
  onLogout: () => void;
}

export function Dashboard({ user, profile, onLogout }: DashboardProps) {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderDashboard = () => {
    switch (profile.role) {
      case 'recruiter':
        return (
          <RecruiterDashboard
            user={user}
            profile={profile}
            currentView={currentView}
            setCurrentView={setCurrentView}
            onLogout={onLogout}
          />
        );
      case 'hr':
        return (
          <HRDashboard
            user={user}
            profile={profile}
            currentView={currentView}
            setCurrentView={setCurrentView}
            onLogout={onLogout}
          />
        );
      case 'both':
        return (
          <CombinedDashboard
            user={user}
            profile={profile}
            currentView={currentView}
            setCurrentView={setCurrentView}
            onLogout={onLogout}
          />
        );
      default:
        return <div>Unknown role</div>;
    }
  };

  return renderDashboard();
}