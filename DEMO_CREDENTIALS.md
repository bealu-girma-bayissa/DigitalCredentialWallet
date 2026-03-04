# Demo Login Credentials

## How to Test the App

### Step 1: First Time Users - Sign Up
1. Open the app - you will see the **Login Screen**
2. Click "Sign Up" at the bottom
3. Fill in the signup form:
   - Full Name: `John Doe`
   - Email: `john@example.com`
   - Password: `password123` (minimum 6 characters)
4. Click "Create Account"
5. You'll see a success message and be redirected to Login

### Step 2: Login
1. On the Login screen, enter:
   - Email: `john@example.com`
   - Password: `password123`
2. Click "Login"
3. You will now access the wallet with all features

### Step 3: Access Wallet Features
After login, you can:
- View Home dashboard
- See your credentials (5 demo credentials will be shown)
- Explore features
- Manage settings
- Logout

## Demo Credentials Available After Login

Once logged in, your wallet will have these mock credentials:

1. **Government ID**
   - Issuer: Government Authority
   - Status: Active
   - ID Number: GOV123456

2. **Driver License**
   - Issuer: Government Authority
   - Status: Active
   - License Number: DL789012

3. **Employment Proof**
   - Issuer: Acme Inc
   - Status: Active
   - Position: Software Engineer

4. **University Degree**
   - Issuer: University
   - Status: Active
   - Degree: Bachelor of Science in Computer Science

5. **Bank Account Verification**
   - Issuer: Bank
   - Status: Active
   - Account: ****1234

## Security Features

- ✅ Login required before accessing any wallet features
- ✅ All screens protected by authentication
- ✅ Secure storage for user data
- ✅ Logout clears all session data
- ✅ Password must be at least 6 characters

## Testing Different Scenarios

### Test 1: Try to access without login
- App automatically shows Login screen
- Cannot access Home, Credentials, Explore, or Settings without login

### Test 2: Create multiple accounts
- You can create different accounts with different emails
- Each account is stored separately
- Login with the correct email/password combination

### Test 3: Logout and Login again
1. Go to Settings tab
2. Click "Logout"
3. Confirm logout
4. You'll be redirected to Login screen
5. Login again with your credentials

## Notes

- This is a **DEMO** version using mock data
- All data is stored locally on your device
- No real backend connection (for demo purposes)
- Credentials are pre-populated for demonstration
- When you connect to real backend, replace mock services with API calls
