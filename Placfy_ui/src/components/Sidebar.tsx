import React from 'react';
import { LogOut, User, ChevronRight, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { PlacfyLogo } from './PlacfyLogo';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  subItems?: SidebarItem[];
}

interface SidebarProps {
  items: SidebarItem[];
  currentView: string;
  setCurrentView: (view: string) => void;
  userProfile: any;
  onLogout: () => void;
  recruitmentSubPage?: string;
  setRecruitmentSubPage?: (subPage: string) => void;
  hrSubPage?: string;
  setHrSubPage?: (subPage: string) => void;
}

export function Sidebar({ items, currentView, setCurrentView, userProfile, onLogout, recruitmentSubPage, setRecruitmentSubPage, hrSubPage, setHrSubPage }: SidebarProps) {
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'recruiter':
        return 'bg-blue-100 text-blue-800';
      case 'hr':
        return 'bg-green-100 text-green-800';
      case 'both':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'recruiter':
        return 'Recruiter';
      case 'hr':
        return 'HR Manager';
      case 'both':
        return 'HR + Recruiter';
      default:
        return role;
    }
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <PlacfyLogo size="md" />
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-gray-100 text-gray-600">
              {userProfile.firstName?.[0]}{userProfile.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-gray-900 truncate">
              {userProfile.firstName} {userProfile.lastName}
            </div>
            <div className="text-sm text-gray-500 truncate">
              {userProfile.company}
            </div>
          </div>
        </div>
        <div className="mt-2">
          <Badge className={`text-xs ${getRoleColor(userProfile.role)}`} variant="secondary">
            {getRoleLabel(userProfile.role)}
          </Badge>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          const hasSubItems = (item.id === 'recruiter' || item.id === 'hr') && item.subItems;
          
          return (
            <div key={item.id}>
              <button
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className="font-medium">{item.label}</span>
                {hasSubItems && isActive ? (
                  <ChevronDown className="h-4 w-4 ml-auto text-blue-600" />
                ) : isActive && !hasSubItems ? (
                  <ChevronRight className="h-4 w-4 ml-auto text-blue-600" />
                ) : null}
              </button>
              
              {/* Sub-menus for recruiter and HR */}
              {hasSubItems && isActive && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.subItems?.map((subItem) => {
                    const SubIcon = subItem.icon;
                    const isRecruiter = item.id === 'recruiter';
                    const isSubActive = isRecruiter
                      ? recruitmentSubPage === subItem.id
                      : hrSubPage === subItem.id;
                    
                    return (
                      <button
                        key={subItem.id}
                        onClick={() => {
                          if (isRecruiter) {
                            setRecruitmentSubPage && setRecruitmentSubPage(subItem.id);
                          } else {
                            setHrSubPage && setHrSubPage(subItem.id);
                          }
                        }}
                        className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded-md text-left transition-colors text-sm ${
                          isSubActive
                            ? 'bg-blue-100 text-blue-700'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                        }`}
                      >
                        <SubIcon className={`h-4 w-4 ${isSubActive ? 'text-blue-600' : 'text-gray-400'}`} />
                        <span>{subItem.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200">
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full justify-start text-gray-700 hover:text-red-600 hover:border-red-200"
        >
          <LogOut className="h-4 w-4 mr-3" />
          Sign Out
        </Button>
      </div>

      {/* Footer */}
      <div className="p-4 text-center">
        <div className="text-xs text-gray-500">
          PLACFY HR Management v1.0
        </div>
        <div className="text-xs text-gray-400 mt-1">
          Powered by AI
        </div>
      </div>
    </div>
  );
}