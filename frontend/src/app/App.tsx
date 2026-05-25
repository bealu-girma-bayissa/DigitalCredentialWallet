import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/core/routing/ProtectedRoute';
import { Loader } from '@/shared/components/Loader';
import { authStore } from '@/core/auth/authStore';
import { useAuth } from '@/app/providers/AuthProvider';
import { getRedirectPath } from '@/core/routing/redirection';
import { AuditLogModal } from '@/modules/admin/components/AuditLogModal';

// Lazy Loaded Pages
const HomePage = lazy(() => import('@/pages/HomePage'));
const VerifyPage = lazy(() => import('@/pages/VerifyPage'));
const UnauthorizedPage = lazy(() => import('@/pages/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
const SupportPage = lazy(() => import('@/pages/SupportPage').then(m => ({ default: m.SupportPage })));

/**
 * RoleBasedHome — If the user is already authenticated, redirect them
 * straight to their role-specific portal. Otherwise render the public landing page.
 */
function RoleBasedHome() {
  const { user, isAuthenticated } = useAuth();
  if (isAuthenticated && user?.role) {
    return <Navigate to={getRedirectPath(user.role)} replace />;
  }
  return <HomePage />;
}

// Admin Pages
const AdminDashboard = lazy(() => import('@/pages/admin/DashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminOrganizations = lazy(() => import('@/pages/admin/OrganizationsPage').then(m => ({ default: m.AdminOrganizationsPage })));
const OrganizationReview = lazy(() => import('@/pages/admin/organizations/OrganizationReviewPage').then(m => ({ default: m.OrganizationReviewPage })));
const OrganizationDetails = lazy(() => import('@/pages/admin/organizations/OrganizationDetailsPage').then(m => ({ default: m.OrganizationDetailsPage })));
const OrganizationMembers = lazy(() => import('@/pages/admin/organizations/OrganizationMembersPage').then(m => ({ default: m.OrganizationMembersPage })));
const AdminUsers = lazy(() => import('@/pages/admin/UsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminAuditLogs = lazy(() => import('@/pages/admin/AuditLogsPage').then(m => ({ default: m.AdminAuditLogsPage })));
const AdminReports = lazy(() => import('@/pages/admin/ReportsPage').then(m => ({ default: m.AdminReportsPage })));
const AdminSettings = lazy(() => import('@/pages/admin/SettingsPage').then(m => ({ default: m.AdminSettingsPage })));
const AdminSendNotification = lazy(() => import('@/pages/admin/SendNotificationPage').then(m => ({ default: m.default })));
// Org sub-pages for DIDs and Trust Registry (embedded under organizations)
const OrgDIDsPage = lazy(() => import('@/pages/admin/organizations/OrgDIDsPage').then(m => ({ default: m.OrgDIDsPage })));
const OrgTrustRegistryPage = lazy(() => import('@/pages/admin/organizations/OrgTrustRegistryPage').then(m => ({ default: m.OrgTrustRegistryPage })));

// Issuer Pages
const IssuerLanding = lazy(() => import('@/pages/auth/IssuerLandingPage').then(m => ({ default: m.IssuerLandingPage })));
const IssuerRegistration = lazy(() => import('@/pages/auth/IssuerRegistrationPage').then(m => ({ default: m.IssuerRegistrationPage })));

// Verifier Pages - Landing & Registration
const VerifierLanding = lazy(() => import('@/pages/auth/VerifierLandingPage').then(m => ({ default: m.VerifierLandingPage })));
const VerifierRegistration = lazy(() => import('@/pages/auth/VerifierRegistrationPage').then(m => ({ default: m.VerifierRegistrationPage })));
const RegistrationStatus = lazy(() => import('@/pages/auth/RegistrationStatusPage').then(m => ({ default: m.RegistrationStatusPage })));
const IssuerDashboard = lazy(() => import('@/pages/issuer/DashboardPage').then(m => ({ default: m.IssuerDashboardPage })));
const IssuerCredentials = lazy(() => import('@/pages/issuer/CredentialsPage').then(m => ({ default: m.IssuerCredentialsPage })));
const IssuerCredentialTypes = lazy(() => import('@/pages/issuer/CredentialTypesPage').then(m => ({ default: m.IssuerCredentialTypesPage })));
const IssuerTemplates = lazy(() => import('@/pages/issuer/TemplatesPage').then(m => ({ default: m.IssuerTemplatesPage })));
const IssuerIssuance = lazy(() => import('@/pages/issuer/IssuancePage').then(m => ({ default: m.IssuerIssuancePage })));
const IssuerRequests = lazy(() => import('@/pages/issuer/RequestsPage').then(m => ({ default: m.IssuerRequestsPage })));
const IssuerSettings = lazy(() => import('@/pages/issuer/IssuerSettingsPage').then(m => ({ default: m.IssuerSettingsPage })));
const IssuerNotifications = lazy(() => import('@/pages/issuer/NotificationsPage').then(m => ({ default: m.IssuerNotificationsPage })));

// Verifier Pages - Portal
const VerifierDashboard = lazy(() => import('@/pages/verifier/DashboardPage').then(m => ({ default: m.VerifierDashboardPage })));
const VerifyCredential = lazy(() => import('@/pages/verifier/VerifyCredentialPage').then(m => ({ default: m.VerifyCredentialPage })));
const VerifierHistory = lazy(() => import('@/pages/verifier/HistoryPage').then(m => ({ default: m.VerifierHistoryPage })));
const VerifierHistoryDetail = lazy(() => import('@/pages/verifier/HistoryDetailPage').then(m => ({ default: m.VerifierHistoryDetailPage })));
const VerifierSettings = lazy(() => import('@/pages/verifier/SettingsPage').then(m => ({ default: m.VerifierSettingsPage })));
const VerifierAnalytics = lazy(() => import('@/pages/verifier/AnalyticsPage').then(m => ({ default: m.VerifierAnalyticsPage })));
const VerifierNotifications = lazy(() => import('@/pages/verifier/NotificationsPage').then(m => ({ default: m.VerifierNotificationsPage })));
const VerifierRequests = lazy(() => import('@/pages/verifier/RequestsPage').then(m => ({ default: m.VerifierRequestsPage })));

// Holder Pages
const HolderDashboard = lazy(() => import('@/pages/holder/DashboardPage').then(m => ({ default: m.DashboardPage })));
const HolderCredentials = lazy(() => import('@/pages/holder/CredentialsPage').then(m => ({ default: m.CredentialsPage })));
const HolderCredentialDetail = lazy(() => import('@/pages/holder/CredentialDetailPage').then(m => ({ default: m.CredentialDetailPage })));
const HolderVerificationHistory = lazy(() => import('@/pages/holder/VerificationHistoryPage').then(m => ({ default: m.VerificationHistoryPage })));
const HolderSettings = lazy(() => import('@/pages/holder/SettingsPage').then(m => ({ default: m.SettingsPage })));
const HolderNotifications = lazy(() => import('@/pages/holder/NotificationsPage').then(m => ({ default: m.NotificationsPage })));
const HolderShareLink = lazy(() => import('@/pages/holder/ShareLinkPage').then(m => ({ default: m.ShareLinkPage })));
const HolderRequestCredential = lazy(() => import('@/pages/holder/RequestCredentialPage').then(m => ({ default: m.RequestCredentialPage })));

// Public Pages
const PublicVerify = lazy(() => import('@/pages/PublicVerifyPage').then(m => ({ default: m.PublicVerifyPage })));

// Layouts
const PortalLayout = lazy(() => import('@/shared/layouts/PortalLayout').then(m => ({ default: m.PortalLayout })));
const AdminLayout = lazy(() => import('@/modules/admin/layout/AdminLayout').then(m => ({ default: m.AdminLayout })));
const IssuerLayout = lazy(() => import('@/modules/issuer/layout/IssuerLayout').then(m => ({ default: m.IssuerLayout })));
const VerifierLayout = lazy(() => import('@/modules/verifier/layout/VerifierLayout').then(m => ({ default: m.VerifierLayout })));
const HolderLayout = lazy(() => import('@/modules/holder/layout/HolderLayout').then(m => ({ default: m.HolderLayout })));

const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      <Suspense fallback={<Loader fullScreen />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<RoleBasedHome />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/login" element={<Navigate to="/?openLogin=true" replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/holder/share/:requestId" element={<HolderShareLink />} />
          <Route path="/verify/p/:presentationId" element={<PublicVerify />} />
          
          {/* Auth Pages */}
          <Route path="/auth/issuer-landing" element={<IssuerLanding />} />
          <Route path="/auth/issuer-register" element={<IssuerRegistration />} />
          <Route path="/auth/verifier-landing" element={<VerifierLanding />} />
          <Route path="/auth/verifier-register" element={<VerifierRegistration />} />
          <Route path="/auth/registration-status/:organizationId" element={<RegistrationStatus />} />

          {/* Admin Portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="organizations" element={<AdminOrganizations />} />
            <Route path="organizations/:id/review" element={<OrganizationReview />} />
            <Route path="organizations/:id/details" element={<OrganizationDetails />} />
            <Route path="organizations/:id/members" element={<OrganizationMembers />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="audit" element={<AdminAuditLogs />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="send-notification" element={<AdminSendNotification />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="organizations/:id/dids" element={<OrgDIDsPage />} />
            <Route path="organizations/:id/trust-registry" element={<OrgTrustRegistryPage />} />
          </Route>

          {/* Issuer Portal */}
          <Route
            path="/issuer"
            element={
              <ProtectedRoute requiredRoles={['issuer']}>
                <IssuerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<IssuerDashboard />} />
            <Route path="credentials" element={<IssuerCredentials />} />
            <Route path="credential-types" element={<IssuerCredentialTypes />} />
            <Route path="templates" element={<IssuerTemplates />} />
            <Route path="issue" element={<IssuerIssuance />} />
            <Route path="requests" element={<IssuerRequests />} />
            <Route path="notifications" element={<IssuerNotifications />} />
            <Route path="settings" element={<IssuerSettings />} />
            <Route path="support" element={<SupportPage />} />
          </Route>

          {/* Verifier Portal */}
          <Route
            path="/verifier"
            element={
              <ProtectedRoute requiredRoles={['verifier']}>
                <VerifierLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<VerifierDashboard />} />
            <Route path="verify" element={<VerifyCredential />} />
            <Route path="requests" element={<VerifierRequests />} />
            <Route path="history" element={<VerifierHistory />} />
            <Route path="history/:resultId" element={<VerifierHistoryDetail />} />
            <Route path="analytics" element={<VerifierAnalytics />} />
            <Route path="notifications" element={<VerifierNotifications />} />
            <Route path="settings" element={<VerifierSettings />} />
            <Route path="support" element={<SupportPage />} />
          </Route>

          {/* Holder Portal */}
          <Route
            path="/holder"
            element={
              <ProtectedRoute requiredRoles={['holder']}>
                <HolderLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<HolderDashboard />} />
            <Route path="credentials" element={<HolderCredentials />} />
            <Route path="request-credential" element={<HolderRequestCredential />} />
            <Route path="credentials/:credentialId" element={<HolderCredentialDetail />} />
            <Route path="verification-history" element={<HolderVerificationHistory />} />
            <Route path="notifications" element={<HolderNotifications />} />
            <Route path="settings" element={<HolderSettings />} />
            <Route path="support" element={<SupportPage />} />
          </Route>

          {/* Catch All */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
