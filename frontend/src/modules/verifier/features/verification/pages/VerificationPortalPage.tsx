import React, { useState } from 'react';
import { useVerificationRequests, useVerificationResults, useVerificationStats } from '../verification.hook';
import { VerificationRequestForm } from '../components/VerificationRequestForm';
import { VerificationRequestsList } from '../components/VerificationRequestsList';
import type { VerificationRequestItem } from '../verification.types';

export const VerificationPortalPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'create' | 'requests' | 'results'>('requests');
    const [page, setPage] = useState(1);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const { data: requestsData } = useVerificationRequests(page, 50);
    const { data: resultsData } = useVerificationResults(page, 50);
    const stats = useVerificationStats(requestsData?.requests || [], resultsData?.results || []);

    const handleCreateSuccess = () => {
        setSuccessMessage('Verification request created successfully');
        setActiveTab('requests');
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
                <h1 className="text-3xl font-bold text-gray-900">Verification Portal</h1>
                <p className="text-gray-600 mt-2">Create and manage verification requests</p>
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
                <StatCard label="Total Requests" value={stats.total_requests} />
                <StatCard label="Pending" value={stats.pending_requests} color="amber" />
                <StatCard label="Completed" value={stats.completed_requests} color="green" />
                <StatCard label="Successful" value={stats.successful_verifications} color="green" />
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <div className="flex gap-8">
                    <button
                        onClick={() => setActiveTab('requests')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'requests'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Verification Requests ({stats.total_requests})
                    </button>
                    <button
                        onClick={() => setActiveTab('results')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'results'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Verification Results ({stats.total_verifications})
                    </button>
                    <button
                        onClick={() => setActiveTab('create')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${
                            activeTab === 'create'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        Create Request
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-lg shadow p-6">
                {activeTab === 'create' && (
                    <div className="max-w-2xl">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Create Verification Request</h2>
                        <VerificationRequestForm
                            onSuccess={handleCreateSuccess}
                            onError={handleError}
                        />
                    </div>
                )}

                {activeTab === 'requests' && (
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Verification Requests</h2>
                        <VerificationRequestsList page={page} pageSize={50} />

                        {/* Pagination */}
                        {requestsData && requestsData.hasMore && (
                            <div className="mt-6 flex justify-between items-center border-t pt-4">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <span className="text-gray-600">Page {page}</span>
                                <button
                                    onClick={() => setPage(p => p + 1)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'results' && (
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Verification Results</h2>
                        <VerificationResultsList results={resultsData?.results || []} />

                        {/* Pagination */}
                        {resultsData && resultsData.hasMore && (
                            <div className="mt-6 flex justify-between items-center border-t pt-4">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <span className="text-gray-600">Page {page}</span>
                                <button
                                    onClick={() => setPage(p => p + 1)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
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

interface VerificationResultsListProps {
    results: any[];
}

const VerificationResultsList: React.FC<VerificationResultsListProps> = ({ results }) => {
    if (results.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600">No verification results yet</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {results.map((result) => (
                <div key={result.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="font-semibold text-gray-900">
                                {result.credential_type || 'Credential Verification'}
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Holder: {result.holder_did || 'Unknown'}
                            </p>
                        </div>
                        <div className={`px-3 py-1 rounded text-sm font-semibold ${
                            result.is_valid
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                        }`}>
                            {result.is_valid ? 'Valid' : 'Invalid'}
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        Verified: {new Date(result.verified_at).toLocaleString()}
                    </p>
                    {result.error && (
                        <p className="text-sm text-red-600 mt-2">{result.error}</p>
                    )}
                </div>
            ))}
        </div>
    );
};
