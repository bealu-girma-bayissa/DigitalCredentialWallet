import React, { useState } from 'react';
import { useIssuances, useRevocations, useIssuanceStats, useCreateIssuance, useRevokeCredential, useIssuanceStatusColor, useIssuanceStatusLabel } from '../issuance.hook';
import type { CreateIssuanceForm } from '../issuance.types';

export const IssuancePortalPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'issue' | 'issued' | 'revoked'>('issued');
    const [page, setPage] = useState(1);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const { data: issuancesData } = useIssuances(page, 50);
    const { data: revocationsData } = useRevocations(page, 50);
    const stats = useIssuanceStats(issuancesData?.issuances || [], revocationsData?.revocations || []);

    const createIssuance = useCreateIssuance();
    const revokeCredential = useRevokeCredential();

    const handleCreateSuccess = () => {
        setSuccessMessage('Credential issued successfully');
        setActiveTab('issued');
        setTimeout(() => setSuccessMessage(null), 3000);
    };

    const handleError = (error: Error) => {
        setErrorMessage(error.message);
        setTimeout(() => setErrorMessage(null), 3000);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Issuer Portal</h1>
                <p className="text-gray-600 mt-2">Manage credential issuance and revocation</p>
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Total Issued" value={stats.total_issued} color="green" />
                <StatCard label="Pending" value={stats.pending_issuances} color="amber" />
                <StatCard label="Failed" value={stats.failed_issuances} color="red" />
                <StatCard label="Revoked" value={stats.total_revoked} color="gray" />
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <div className="flex gap-8">
                    <button
                        onClick={() => setActiveTab('issued')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'issued'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Issued Credentials ({stats.total_issued})
                    </button>
                    <button
                        onClick={() => setActiveTab('revoked')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'revoked'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Revoked Credentials ({stats.total_revoked})
                    </button>
                    <button
                        onClick={() => setActiveTab('issue')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'issue'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Issue Credential
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-lg shadow p-6">
                {activeTab === 'issue' && (
                    <IssuanceForm
                        onSuccess={handleCreateSuccess}
                        onError={handleError}
                        isLoading={createIssuance.isPending}
                    />
                )}

                {activeTab === 'issued' && (
                    <IssuedCredentialsList
                        issuances={issuancesData?.issuances || []}
                        page={page}
                        hasMore={issuancesData?.hasMore || false}
                        onPageChange={setPage}
                        onRevoke={(credentialId) => {
                            revokeCredential.mutate({ credential_id: credentialId });
                        }}
                    />
                )}

                {activeTab === 'revoked' && (
                    <RevokedCredentialsList
                        revocations={revocationsData?.revocations || []}
                        page={page}
                        hasMore={revocationsData?.hasMore || false}
                        onPageChange={setPage}
                    />
                )}
            </div>
        </div>
    );
};

interface IssuanceFormProps {
    onSuccess?: () => void;
    onError?: (error: Error) => void;
    isLoading?: boolean;
}

const IssuanceForm: React.FC<IssuanceFormProps> = ({ onSuccess, onError, isLoading }) => {
    const [formData, setFormData] = useState<CreateIssuanceForm>({
        credential_type_id: '',
        holder_did: '',
        claims: {},
    });

    const createIssuance = useCreateIssuance();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.credential_type_id || !formData.holder_did) {
            onError?.(new Error('Please fill in all required fields'));
            return;
        }

        try {
            await createIssuance.mutateAsync(formData);
            onSuccess?.();
            setFormData({ credential_type_id: '', holder_did: '', claims: {} });
        } catch (error) {
            onError?.(error instanceof Error ? error : new Error('Failed to issue credential'));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Credential Type ID
                </label>
                <input
                    type="text"
                    value={formData.credential_type_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, credential_type_id: e.target.value }))}
                    placeholder="e.g., university-degree"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Holder DID
                </label>
                <input
                    type="text"
                    value={formData.holder_did}
                    onChange={(e) => setFormData(prev => ({ ...prev, holder_did: e.target.value }))}
                    placeholder="e.g., did:key:holder123"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <button
                type="submit"
                disabled={isLoading || createIssuance.isPending}
                className="w-full px-4 py-2 bg-blue-600 text-gray-900 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
                {isLoading || createIssuance.isPending ? 'Issuing...' : 'Issue Credential'}
            </button>
        </form>
    );
};

interface IssuedCredentialsListProps {
    issuances: any[];
    page: number;
    hasMore: boolean;
    onPageChange: (page: number) => void;
    onRevoke: (credentialId: string) => void;
}

const IssuedCredentialsList: React.FC<IssuedCredentialsListProps> = ({
    issuances,
    page,
    hasMore,
    onPageChange,
    onRevoke,
}) => {
    if (issuances.length === 0) {
        return <p className="text-center text-gray-600 py-8">No issued credentials yet</p>;
    }

    return (
        <div>
            <div className="space-y-3">
                {issuances.map((issuance) => (
                    <IssuedCredentialItem
                        key={issuance.id}
                        issuance={issuance}
                        onRevoke={() => onRevoke(issuance.id)}
                    />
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

interface IssuedCredentialItemProps {
    issuance: any;
    onRevoke: () => void;
}

const IssuedCredentialItem: React.FC<IssuedCredentialItemProps> = ({ issuance, onRevoke }) => {
    const statusColor = useIssuanceStatusColor(issuance.status);
    const statusLabel = useIssuanceStatusLabel(issuance.status);

    return (
        <div className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="font-semibold text-gray-900">
                        {issuance.credential_type_name || 'Credential'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                        Holder: {issuance.holder_did}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        Issued: {new Date(issuance.created_at).toLocaleString()}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        style={{ backgroundColor: statusColor + '20', color: statusColor }}
                        className="px-3 py-1 rounded text-sm font-semibold"
                    >
                        {statusLabel}
                    </span>
                    {issuance.status === 'issued' && (
                        <button
                            onClick={onRevoke}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-semibold hover:bg-red-200"
                        >
                            Revoke
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

interface RevokedCredentialsListProps {
    revocations: any[];
    page: number;
    hasMore: boolean;
    onPageChange: (page: number) => void;
}

const RevokedCredentialsList: React.FC<RevokedCredentialsListProps> = ({
    revocations,
    page,
    hasMore,
    onPageChange,
}) => {
    if (revocations.length === 0) {
        return <p className="text-center text-gray-600 py-8">No revoked credentials yet</p>;
    }

    return (
        <div>
            <div className="space-y-3">
                {revocations.map((revocation) => (
                    <div key={revocation.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="font-semibold text-gray-900">
                                    Credential {revocation.credential_id.substring(0, 8)}...
                                </h3>
                                {revocation.reason && (
                                    <p className="text-sm text-gray-600 mt-1">
                                        Reason: {revocation.reason}
                                    </p>
                                )}
                                <p className="text-xs text-gray-500 mt-1">
                                    Revoked: {new Date(revocation.revoked_at).toLocaleString()}
                                </p>
                            </div>
                            <span className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-semibold">
                                Revoked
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
