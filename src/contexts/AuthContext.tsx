import React, { createContext, useContext, useEffect, useState } from 'react';
import { activityService } from '../services/activityService';
import { holderService, HolderAuthState, HolderProfileResponse } from '../services/holder';

interface AuthContextType {
  authState: HolderAuthState;
  login: (fin: string, pin: string) => Promise<HolderProfileResponse>;
  signup: (fin: string, pin: string) => Promise<HolderProfileResponse>;
  logout: () => Promise<void>;
  syncProfile: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<HolderAuthState>({
    isAuthenticated: false,
    profile: null,
    accessToken: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAuthState = async () => {
      try {
        console.log('Loading holder auth state...');
        const state = await holderService.getAuthState();
        console.log('Auth state loaded:', state.isAuthenticated);
        setAuthState(state);
      } catch (error) {
        console.error('Failed to load auth state:', error);
        setAuthState({
          isAuthenticated: false,
          profile: null,
          accessToken: null,
        });
      } finally {
        setIsLoading(false);
      }
    };

    void loadAuthState();
  }, []);

  const login = async (fin: string, pin: string): Promise<HolderProfileResponse> => {
    console.log('AuthContext: login (Verify PIN) called for', fin);
    try {
      const response = await holderService.login(fin, pin);
      const newState = await holderService.getAuthState();
      setAuthState(newState);
      
      await activityService.recordActivity(
        'login',
        'Logged in',
        `User ${fin} logged in (PIN verified)`,
      );
      
      return response;
    } catch (error) {
      console.error('AuthContext: login error', error);
      throw error;
    }
  };

  const signup = async (fin: string, pin: string): Promise<HolderProfileResponse> => {
    console.log('AuthContext: signup (Register) called for', fin);
    try {
      const response = await holderService.register(fin, pin);
      const newState = await holderService.getAuthState();
      setAuthState(newState);
      return response;
    } catch (error) {
      console.error('AuthContext: signup error', error);
      throw error;
    }
  };

  const syncProfile = async (): Promise<void> => {
    try {
      await holderService.syncProfile();
      const newState = await holderService.getAuthState();
      setAuthState(newState);
    } catch (error) {
      console.error('AuthContext: sync error', error);
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    console.log('AuthContext: logout called');
    try {
      const fin = authState.profile?.fin || 'User';
      await activityService.recordActivity(
        'logout',
        'Logged out',
        `User ${fin} logged out`,
      );
      
      await holderService.logout();
      setAuthState({
        isAuthenticated: false,
        profile: null,
        accessToken: null,
      });
    } catch (error) {
      console.error('AuthContext: logout error', error);
    }
  };

  return (
    <AuthContext.Provider value={{ authState, login, signup, logout, syncProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
