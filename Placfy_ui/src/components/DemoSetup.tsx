import React, { useState } from 'react';
import { toast } from 'sonner@2.0.3';
import { User, Mail, Lock, Zap } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface DemoSetupProps {
  onDemoCreated: () => void;
}

export function DemoSetup({ onDemoCreated }: DemoSetupProps) {
  const [loading, setLoading] = useState(false);

  const createDemoUser = async () => {
    setLoading(true);
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fd26a29c/demo/create-user`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Demo user created! You can now login with the provided credentials.');
        onDemoCreated();
      } else {
        toast.error(result.error || 'Failed to create demo user');
      }
    } catch (error) {
      console.error('Demo creation error:', error);
      toast.error('Failed to create demo user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 max-w-md mx-auto">
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Zap className="h-6 w-6 text-blue-600" />
          </div>
          <CardTitle className="text-lg text-blue-900">Try Demo Mode</CardTitle>
          <CardDescription className="text-blue-700">
            Get instant access with a pre-configured demo account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex items-center space-x-2 text-blue-800">
              <Mail className="h-4 w-4" />
              <span>Email: demo@placify.ai</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-800">
              <Lock className="h-4 w-4" />
              <span>Password: demo123</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-800">
              <User className="h-4 w-4" />
              <span>Role: HR + Recruiter (Full Access)</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs">Pre-activated</Badge>
            <Badge variant="secondary" className="text-xs">All Features</Badge>
            <Badge variant="secondary" className="text-xs">Sample Data</Badge>
          </div>
          
          <Button 
            onClick={createDemoUser}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {loading ? 'Creating Demo User...' : 'Create Demo Account'}
          </Button>
          
          <p className="text-xs text-blue-600 text-center">
            This will create a demo user account that you can use to explore all features
          </p>
        </CardContent>
      </Card>
    </div>
  );
}