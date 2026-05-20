import React, { useState } from 'react';
import {
    useOrganizations,
    useAccreditations,
    useAuthorizations,
    useManagementStats,
    useApproveAccreditation,
    useRejectAccreditation,
    useApproveAuthorization,
    useRejectAuthorization,
} from '../management.hook';

export const AdminPortalPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'organizations' | 'accreditations' | 'authorizations'>('organizations');
    const [page, setPage] = useState(1);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const { data: orgsData } = useOrganizations(page, 50);
    const { data: accredData } = useAccreditations(page, 50);
    const { data: authData } = useAuthorizations(page, 50);
    const stats = useManagementStats(orgsData?.organizations || [], accredData?.accreditations || [], authData?.authorizations || []);

    const approveAccred = useApproveAccreditation();
    const rejectAccred = useRejectAccreditation();
    const approveAuth = useApproveAuthorization();
    const rejectAuth = useRejectAuthorization();

    const handleApproveAccreditation = async (id: string) => {
        try {
            await approveAccred.mutateAsync(id);
            setSuccessMessage('Accreditation approved');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Failed to approve');
            setTimeout(() => setErrorMessage(null), 3000);
        }
    };

    const handleRejectAccreditation = async (id: string) => {
        try {
            await rejectAccred.mutateAsync({ accreditationId: id });
            setSuccessMessage('Accreditation rejected');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Failed to reject');
            setTimeout(() => setErrorMessage(null), 3000);
        }
    };

    const handleApproveAuthorization = async (id: string) => {
        try {
            await approveAuth.mutateAsync(id);
            setSuccessMessage('Authorization approved');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Failed to approve');
            setTimeout(() => setErrorMessage(null), 3000);
        }
    };

    const handleRejectAuthorization = async (id: string) => {
        try {
            await rejectAuth.mutateAsync({ authorizationId: id });
            setSuccessMessage('Authorization rejected');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Failed to reject');
            setTimeout(() => setErrorMessage(null), 3000);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Portal</h1>
                <p className="text-gray-600 mt-2">Manage trust registry and system configuration</p>
            </div>

            {/* Messages */}
            {successMessage && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-800">{successMessage}</p>
                </div>
            )}
            {errorMessage && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800">{errorMessage}</p>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <StatCard label="Organizations" value={stats.total_organizations} />
                <StatCard label="Active" value={stats.active_organizations} color="green" />
                <StatCard label="Pending Accred." value={stats.pending_accreditations} color="amber" />
                <StatCard label="Approved Accred." value={stats.approved_accreditations} color="green" />
                <StatCard label="Pending Auth." value={stats.pending_authorizations} color="amber" />
                <StatCard label="Approved Auth." value={stats.approved_authorizations} color="green" />
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <div className="flex gap-8">
                    <button
                        onClick={() => setActiveTab('organizations')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'organizations'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Organizations ({stats.total_organizations})
                    </button>
                    <button
                        onClick={() => setActiveTab('accreditations')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'accreditations'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Accreditations ({stats.pending_accreditations})
                    </button>
                    <button
                        onClick={() => setActiveTab('authorizations')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'authorizations'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Authorizations ({stats.pending_authorizations})
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-lg shadow p-6">
                {activeTab === 'organizations' && (
                    <OrganizationsList
                        organizations={orgsData?.organizations || []}
                        page={page}
                        hasMore={orgsData?.hasMore || false}
                        onPageChange={setPage}
                    />
                )}

                {activeTab === 'accreditations' && (
                    <AccreditationsList
                        accreditations={accredData?.accreditations || []}
                        page={page}
                        hasMore={accredData?.hasMore || false}
                        onPageChange={setPage}
                        onApprove={handleApproveAccreditation}
                        onReject={handleRejectAccreditation}
                    />
                )}

                {activeTab === 'authorizations' && (
                    <AuthorizationsList
                        authorizations={authData?.authorizations || []}
                        page={page}
                        hasMore={authData?.hasMore || false}
                        onPageChange={setPage}
                        onApprove={handleApproveAuthorization}
                        onReject={handleRejectAuthorization}
                    />
                )}
            </div>
        </div>
    );
};

interface OrganizationsListProps {
    organizations: any[];
    page: number;
    hasMore: boolean;
    onPageChange: (page: number) => void;
}

const OrganizationsList: React.FC<OrganizationsListProps> = ({ organizations, page, hasMore, onPageChange }) => {
    if (organizations.length === 0) {
        return <p className="text-center text-gray-600 py-8">No organizations</p>;
    }

    return (
        <div>
            <div className="space-y-3">
                {organizations.map((org) => (
                    <div key={org.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="font-semibold text-gray-900">{org.name}</h3>
                                <p className="text-sm text-gray-600 mt-1">{org.organization_type}</p>
                                {org.organization_did && (
                                    <p className="text-xs text-gray-500 mt-1">{org.organization_did}</p>
                                )}
                            </div>
                            <span className={`px-3 py-1 rounded text-sm font-semibold ${
                                org.is_active
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {org.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {hasMore && (
                <div className="mt-6 flex justify-between items-center border-t pt-4">
                    <button
                        onClick={() => onPageChange(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="text-gray-600">Page {page}</span>
                    <button
                        onClick={() => onPageChange(page + 1)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

interface AccreditationsListProps {
    accreditations: any[];
    page: number;
    hasMore: boolean;
    onPageChange: (page: number) => void;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}

const AccreditationsList: React.FC<AccreditationsListProps> = ({
    accreditations,
    page,
    hasMore,
    onPageChange,
    onApprove,
    onReject,
}) => {
    if (accreditations.length === 0) {
        return <p className="text-center text-gray-600 py-8">No pending accreditations</p>;
    }

    return (
        <div>
            <div className="space-y-3">
                {accreditations.map((accred) => (
                    <div key={accred.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="font-semibold text-gray-900">{accred.organization_name}</h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Requested: {new Date(accred.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`px-3 py-1 rounded text-sm font-semibold ${
                                    accred.status === 'pending'
                                        ? 'bg-amber-100 text-amber-800'
                                        : accred.status === 'approved'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                }`}>
                                    {accred.status.toUpperCase()}
                                </span>
                                {accred.status === 'pending' && (
                                    <>
                                        <button
                                            onClick={() => onApprove(accred.id)}
                                            className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm font-semibold hover:bg-green-200"
                                        >
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => onReject(accred.id)}
                                            className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-semibold hover:bg-red-200"
                                        >
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {hasMore && (
                <div className="mt-6 flex justify-between items-center border-t pt-4">
                    <button
                        onClick={() => onPageChange(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="text-gray-600">Page {page}</span>
                    <button
                        onClick={() => onPageChange(page + 1)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

interface AuthorizationsListProps {
    authorizations: any[];
    page: number;
    hasMore: boolean;
    onPageChange: (page: number) => void;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
}

const AuthorizationsList: React.FC<AuthorizationsListProps> = ({
    authorizations,
    page,
    hasMore,
    onPageChange,
    onApprove,
    onReject,
}) => {
    if (authorizations.length === 0) {
        return <p className="text-center text-gray-600 py-8">No pending authorizations</p>;
    }

    return (
        <div>
            <div className="space-y-3">
                {authorizations.map((auth) => (
                    <div key={auth.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="font-semibold text-gray-900">
                                    {auth.credential_type_name || 'Credential Type'}
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Requested: {new Date(auth.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`px-3 py-1 rounded text-sm font-semibold ${
                                    auth.status === 'pending'
                                        ? 'bg-amber-100 text-amber-800'
                                        : auth.status === 'approved'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                }`}>
                                    {auth.status.toUpperCase()}
                                </span>
                                {auth.status === 'pending' && (
                                    <>
                                        <button
                                            onClick={() => onApprove(auth.id)}
                                            className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm font-semibold hover:bg-green-200"
                                        >
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => onReject(auth.id)}
                                            className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-semibold hover:bg-red-200"
                                        >
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {hasMore && (
                <div className="mt-6 flex justify-between items-center border-t pt-4">
                    <button
                        onClick={() => onPageChange(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <span className="text-gray-600">Page {page}</span>
                    <button
                        onClick={() => onPageChange(page + 1)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

interface StatCardProps {
    label: string;
    value: number;
    color?: 'green' | 'amber' | 'red' | 'gray' | 'blue';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, color = 'blue' }) => {
    const colorClasses: Record<string, string> = {
        green: 'bg-green-50 text-green-700',
        amber: 'bg-amber-50 text-amber-700',
        red: 'bg-red-50 text-red-700',
        gray: 'bg-gray-50 text-gray-700',
        blue: 'bg-blue-50 text-blue-700',
    };

    return (
        <div className={`p-4 rounded-lg ${colorClasses[color]}`}>
            <p className="text-sm font-medium opacity-75">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
    );
};
