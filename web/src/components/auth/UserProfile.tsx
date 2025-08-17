'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, User, Settings } from 'lucide-react';

export const UserProfile = () => {
  const { user, logout, loading } = useAuth();

  if (!user) return null;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Welcome back!
        </CardTitle>
        <CardDescription>You are successfully signed in</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="text-sm font-medium">Email</div>
          <div className="text-sm text-muted-foreground">{user.email}</div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium">User ID</div>
          <div className="text-sm text-muted-foreground font-mono">
            {user.uid}
          </div>
        </div>

        {user.displayName && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Display Name</div>
            <div className="text-sm text-muted-foreground">
              {user.displayName}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <Button asChild className="w-full">
            <a href="/devices">
              <Settings className="mr-2 h-4 w-4" />
              Manage Devices
            </a>
          </Button>

          <Button
            onClick={logout}
            disabled={loading}
            className="w-full"
            variant="outline"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {loading ? 'Signing out...' : 'Sign Out'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
