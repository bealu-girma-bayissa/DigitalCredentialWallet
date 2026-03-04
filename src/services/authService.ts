import { storageService } from './storageService';

export interface User {
  id: string;
  fullName: string;
  email: string;
  walletDid?: string;
  dob?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

class AuthService {
  private readonly AUTH_KEY = 'auth_state';
  private readonly TOKEN_KEY = 'auth_token';

  async getAuthState(): Promise<AuthState> {
    try {
      const token = await storageService.retrieveData<string>(this.TOKEN_KEY);
      const user = await storageService.retrieveData<User>(this.AUTH_KEY);

      return {
        isAuthenticated: !!token && !!user,
        user: user || null,
        token: token || null,
      };
    } catch (error) {
      console.error('getAuthState error:', error);
      return {
        isAuthenticated: false,
        user: null,
        token: null,
      };
    }
  }

  async login(email: string, password: string): Promise<User> {
    try {
      console.log('AuthService: Starting login for', email);
      
      // For demo: Auto-create user if doesn't exist
      const userKey = 'user_' + email;
      console.log('AuthService: Looking for user with key', userKey);
      
      let storedUser = await storageService.retrieveData<User>(userKey);
      console.log('AuthService: Stored user found:', !!storedUser);
      
      if (!storedUser) {
        console.log('AuthService: Creating new user');
        storedUser = {
          id: `user-${Date.now()}`,
          fullName: email.split('@')[0].replace(/[._-]/g, ' '),
          email,
          walletDid: `did:example:holder-${Date.now()}`,
          dob: '1990-01-01',
        };
        
        // Store the new user
        await storageService.storeData(userKey, storedUser);
        console.log('AuthService: New user stored');
      }

      const user: User = storedUser;
      const token = `token-${Date.now()}`;

      console.log('AuthService: Storing auth state');
      await storageService.storeData(this.AUTH_KEY, user);
      await storageService.storeData(this.TOKEN_KEY, token);
      console.log('AuthService: Auth state stored successfully');

      return user;
    } catch (error) {
      console.error('AuthService: Login error:', error);
      throw new Error('Login failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async signup(fullName: string, email: string, password: string, dob?: string): Promise<User> {
    try {
      console.log('AuthService: Starting signup for', email);
      
      const user: User = {
        id: `user-${Date.now()}`,
        fullName,
        email,
        walletDid: `did:example:holder-${Date.now()}`,
        dob: dob || '1990-01-01',
      };

      // Store user locally for login reference
      const userKey = 'user_' + email;
      await storageService.storeData(userKey, user);
      console.log('AuthService: Signup successful');

      return user;
    } catch (error) {
      console.error('AuthService: Signup error:', error);
      throw new Error('Signup failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async logout(): Promise<void> {
    try {
      console.log('AuthService: Logging out');
      await storageService.deleteData(this.AUTH_KEY);
      await storageService.deleteData(this.TOKEN_KEY);
      console.log('AuthService: Logout successful');
    } catch (error) {
      console.error('AuthService: Logout error:', error);
    }
  }

  async getToken(): Promise<string | null> {
    return storageService.retrieveData<string>(this.TOKEN_KEY);
  }

  async getUser(): Promise<User | null> {
    return storageService.retrieveData<User>(this.AUTH_KEY);
  }
}

export const authService = new AuthService();
