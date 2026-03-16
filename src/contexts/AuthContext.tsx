import React, { createContext, useContext, useEffect, useState } from 'react';
import { activityService } from '../services/activityService';
import { authService, AuthState, ProfilePhotoUpload, User } from '../services/authService';

interface AuthContextType {
  authState: AuthState;
  login: (email: string, password: string) => Promise<User>;
  signup: (
    fullName: string,
    email: string,
    password: string,
    phone?: string,
    profilePhoto?: ProfilePhotoUpload
  ) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (user: User) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAuthState = async () => {
      try {
        console.log('Loading auth state...');
        const state = await authService.getAuthState();
        console.log('Auth state loaded:', state.isAuthenticated);
        setAuthState(state);
      } catch (error) {
        console.error('Failed to load auth state:', error);
        setAuthState({
          isAuthenticated: false,
          user: null,
          token: null,
        });
      } finally {
        setIsLoading(false);
      }
    };

    void loadAuthState();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    console.log('AuthContext: login called for', email);
    try {
      const user = await authService.login(email, password);
      console.log('AuthContext: authService.login successful', user);
      const newState = await authService.getAuthState();
      console.log('AuthContext: new auth state', newState);
      setAuthState(newState);
      
      // Record login activity
      await activityService.recordActivity(
        'login',
        'Logged in',
        `User ${email} logged in successfully`,
      );
      
      return user;
    } catch (error) {
      console.error('AuthContext: login error', error);
      throw error;
    }
  };

  const signup = async (
    fullName: string,
    email: string,
    password: string,
    phone?: string,
    profilePhoto?: ProfilePhotoUpload
  ): Promise<User> => {
    const user = await authService.signup(fullName, email, password, phone, profilePhoto);
    const newState = await authService.getAuthState();
    setAuthState(newState);
    return user;
  };

  const logout = async (): Promise<void> => {
    console.log('AuthContext: logout called');
    try {
      // Record logout activity before clearing auth state
      const currentUser = authState.user?.email || 'User';
      await activityService.recordActivity(
        'logout',
        'Logged out',
        `User ${currentUser} logged out`,
      );
      
      await authService.logout();
      setAuthState({
        isAuthenticated: false,
        user: null,
        token: null,
      });
    } catch (error) {
      console.error('AuthContext: logout error', error);
      setAuthState({
        isAuthenticated: false,
        user: null,
        token: null,
      });
    }
  };

  const updateProfile = async (user: User): Promise<void> => {
    try {
      await authService.updateUserProfile(user);
      setAuthState(prev => ({
        ...prev,
        user,
      }));
    } catch (error) {
      console.error('AuthContext: updateProfile error', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ authState, login, signup, logout, updateProfile, isLoading }}>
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
