import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useVerificationRequests, useVerificationResults, useVerificationStats } from '../verification.hook';
import { VerificationRequestForm } from '../components/VerificationRequestForm';
import { VerificationRequestsList } from '../components/VerificationRequestsList';
import { RequestQrDialog } from '../components/RequestQrDialog';
import { VerifierPageShell } from '@/modules/verifier/layout/VerifierPageShell';
import type { VerificationRequest } from '../verification.api';
import { cn } from '@/shared/utils/cn';

export const VerificationPortalPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'create' | 'requests' | 'results'>('requests');
    const [page, setPage] = useState(1);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [qrRequest, setQrRequest] = useState<{ id: string; code?: string } | null>(null);

    const { data: requestsData } = useVerificationRequests(page, 50);
    const { data: resultsData } = useVerificationResults(page, 50);
    const stats = useVerificationStats(requestsData?.requests || [], resultsData?.results || []);

    const handleCreateSuccess = (request: VerificationRequest) => {
        setSuccessMessage('Verification request created successfully');
        setQrRequest({ id: request.id });
        setActiveTab('requests');
        setTimeout(() => setSuccessMessage(null), 5000);
    };

    const handleError = (error: Error) => {
        setErrorMessage(error.message);
        setTimeout(() => setErrorMessage(null), 5000);
    };

    const tabClass = (tab: typeof activeTab) =>
        cn(
            'py-3 px-1 border-b-2 font-bold text-sm transition-colors',
            activeTab === tab
                ? 'border-[#D4A953] text-[#1A2820]'
                : 'border-transparent text-[#7A8580] hover:text-[#1A2820]'
        );

    return (
        <VerifierPageShell
            title="Verification Requests"
            description="Create requests for holders to present credentials, track status, and review outcomes."
        >
            {successMessage && (
                <div className="mb-4 p-4 bg-[#1A3A2A]/10 border border-[#1A3A2A]/20 rounded-xl">
                    <p className="text-[#1A3A2A] text-sm font-medium">{successMessage}</p>
                </div>
            )}
            {errorMessage && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-red-800 text-sm">{errorMessage}</p>
                </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <StatCard label="Total Requests" value={stats.total_requests} />
                <StatCard label="Pending" value={stats.pending_requests} variant="amber" />
                <StatCard label="Completed" value={stats.completed_requests} variant="green" />
                <StatCard label="Successful" value={stats.successful_verifications} variant="gold" />
            </div>

            <div className="border-b border-[#E2DDD4] mb-6">
                <div className="flex flex-wrap gap-6">
                    <button type="button" onClick={() => setActiveTab('requests')} className={tabClass('requests')}>
                        Requests ({stats.total_requests})
                    </button>
                    <button type="button" onClick={() => setActiveTab('results')} className={tabClass('results')}>
                        Results ({stats.total_verifications})
                    </button>
                    <button type="button" onClick={() => setActiveTab('create')} className={tabClass('create')}>
                        Create Request
                    </button>
                </div>
            </div>

            <div className="bg-white border border-[#E2DDD4] rounded-2xl shadow-sm p-6">
                {activeTab === 'create' && (
                    <div className="max-w-2xl">
                        <h2 className="text-lg font-bold text-[#1A2820] mb-4">Create verification request</h2>
                        <VerificationRequestForm onSuccess={handleCreateSuccess} onError={handleError} />
                    </div>
                )}

                {activeTab === 'requests' && (
                    <div>
                        <h2 className="text-lg font-bold text-[#1A2820] mb-4">Active requests</h2>
                        <VerificationRequestsList page={page} pageSize={50} />
                        {requestsData && requestsData.hasMore && (
                            <Pagination page={page} onPrev={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => p + 1)} />
                        )}
                    </div>
                )}

                {activeTab === 'results' && (
                    <div>
                        <h2 className="text-lg font-bold text-[#1A2820] mb-4">Verification results</h2>
                        <VerificationResultsList results={resultsData?.results || []} />
                        {resultsData && resultsData.hasMore && (
                            <Pagination page={page} onPrev={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => p + 1)} />
                        )}
                    </div>
                )}
            </div>

            {qrRequest && (
                <RequestQrDialog
                    requestId={qrRequest.id}
                    requestCode={qrRequest.code}
                    onClose={() => setQrRequest(null)}
                />
            )}
        </VerifierPageShell>
    );
};

interface StatCardProps {
    label: string;
    value: number;
    variant?: 'green' | 'amber' | 'gold' | 'default';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, variant = 'default' }) => {
    const styles: Record<string, string> = {
        default: 'bg-white border-[#E2DDD4] text-[#1A2820]',
        green: 'bg-[#1A3A2A]/10 border-[#1A3A2A]/20 text-[#1A3A2A]',
        amber: 'bg-amber-500/10 border-amber-500/20 text-amber-700',
        gold: 'bg-[#D4A953]/10 border-[#D4A953]/30 text-[#1A2820]',
    };
    return (
        <div className={cn('p-4 rounded-xl border', styles[variant])}>
            <p className="text-[10px] font-bold uppercase tracking-wider opacity-80">{label}</p>
            <p className="text-2xl font-extrabold mt-1">{value}</p>
        </div>
    );
};

function Pagination({ page, onPrev, onNext }: { page: number; onPrev: () => void; onNext: () => void }) {
    return (
        <div className="mt-6 flex justify-between items-center border-t border-[#E2DDD4] pt-4">
            <button
                type="button"
                onClick={onPrev}
                disabled={page === 1}
                className="px-4 py-2 border border-[#E2DDD4] rounded-lg text-[#1A2820] hover:bg-[#FAFAF7] disabled:opacity-50 text-sm font-medium"
            >
                Previous
            </button>
            <span className="text-[#7A8580] text-sm">Page {page}</span>
            <button
                type="button"
                onClick={onNext}
                className="px-4 py-2 border border-[#E2DDD4] rounded-lg text-[#1A2820] hover:bg-[#FAFAF7] text-sm font-medium"
            >
                Next
            </button>
        </div>
    );
}

interface VerificationResultsListProps {
    results: Array<{
        id: string;
        credential_type?: string;
        holder_did?: string;
        is_valid: boolean;
        verified_at: string;
        error?: string;
    }>;
}

const VerificationResultsList: React.FC<VerificationResultsListProps> = ({ results }) => {
    if (results.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-[#7A8580]">No verification results yet</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {results.map((result) => (
                <div
                    key={result.id}
                    className="p-4 border border-[#E2DDD4] rounded-xl hover:border-[#D4A953]/40 transition-colors"
                >
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h3 className="font-bold text-[#1A2820]">
                                {result.credential_type || 'Credential verification'}
                            </h3>
                            <p className="text-sm text-[#7A8580] mt-1">Holder: {result.holder_did || 'Unknown'}</p>
                        </div>
                        <span
                            className={cn(
                                'px-3 py-1 rounded-lg text-xs font-bold',
                                result.is_valid
                                    ? 'bg-[#1A3A2A]/10 text-[#1A3A2A]'
                                    : 'bg-red-100 text-red-800'
                            )}
                        >
                            {result.is_valid ? 'Valid' : 'Invalid'}
                        </span>
                    </div>
                    <p className="text-xs text-[#7A8580] mt-2">
                        Verified: {new Date(result.verified_at).toLocaleString()}
                    </p>
                    {result.error && <p className="text-sm text-red-600 mt-2">{result.error}</p>}
                    <Link
                        to={`/verifier/history/${result.id}`}
                        className="inline-block mt-3 text-sm font-bold text-[#D4A953] hover:underline"
                    >
                        View in history →
                    </Link>
                </div>
            ))}
        </div>
    );
};
