import React, { useState } from 'react';
import { usePresentationHistory, usePresentationStats } from '../presentations.hook';
import { PresentationHistoryList } from '../components/PresentationHistoryList';
import { PresentationDetail } from '../components/PresentationDetail';
import type { PresentationHistoryItem } from '../presentations.types';

export const PresentationsPage: React.FC = () => {
    const [selectedPresentationId, setSelectedPresentationId] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const { data, isLoading } = usePresentationHistory(page, 50);
    const stats = usePresentationStats(data?.presentations || []);

    const handlePresentationClick = (presentation: PresentationHistoryItem) => {
        setSelectedPresentationId(presentation.id);
    };

    const handleCloseDetail = () => {
        setSelectedPresentationId(null);
    };

    if (selectedPresentationId) {
        return (
            <div className="max-w-4xl mx-auto">
                <button
                    onClick={handleCloseDetail}
                    className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Presentations
                </button>
                <PresentationDetail presentationId={selectedPresentationId} onClose={handleCloseDetail} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Presentations</h1>
                <p className="text-gray-600 mt-2">History of your shared credentials</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatCard label="Total" value={stats.total} />
                <StatCard label="Verified" value={stats.verified} color="green" />
                <StatCard label="Pending" value={stats.pending} color="amber" />
                <StatCard label="Failed" value={stats.failed} color="red" />
                <StatCard label="Expired" value={stats.expired} color="gray" />
            </div>

            {/* Presentations List */}
            <div className="bg-white rounded-lg shadow">
                <div className="p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Presentation History</h2>
                    <PresentationHistoryList
                        page={page}
                        pageSize={50}
                        onPresentationClick={handlePresentationClick}
                    />
                </div>

                {/* Pagination */}
                {data && data.hasMore && (
                    <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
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
