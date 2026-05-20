import React from 'react';
import { usePresentationHistory, usePresentationStatusColor, usePresentationStatusLabel } from '../presentations.hook';
import type { PresentationHistoryItem } from '../presentations.types';

interface PresentationHistoryListProps {
    page?: number;
    pageSize?: number;
    onPresentationClick?: (presentation: PresentationHistoryItem) => void;
}

export const PresentationHistoryList: React.FC<PresentationHistoryListProps> = ({
    page = 1,
    pageSize = 50,
    onPresentationClick,
}) => {
    const { data, isLoading, error } = usePresentationHistory(page, pageSize);

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800">Failed to load presentation history</p>
            </div>
        );
    }

    const presentations = data?.presentations || [];

    if (presentations.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="text-gray-400 mb-2">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <p className="text-gray-600">No presentations yet</p>
                <p className="text-sm text-gray-500">Your shared credentials will appear here</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {presentations.map((presentation) => (
                <PresentationHistoryItem
                    key={presentation.id}
                    presentation={presentation}
                    onClick={() => onPresentationClick?.(presentation)}
                />
            ))}
        </div>
    );
};

interface PresentationHistoryItemProps {
    presentation: PresentationHistoryItem;
    onClick?: () => void;
}

const PresentationHistoryItem: React.FC<PresentationHistoryItemProps> = ({ presentation, onClick }) => {
    const statusColor = usePresentationStatusColor(presentation.status);
    const statusLabel = usePresentationStatusLabel(presentation.status);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'verified':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                );
            case 'pending':
                return (
                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            case 'failed':
            case 'expired':
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                );
            default:
                return null;
        }
    };

    return (
        <div
            onClick={onClick}
            className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
        >
            <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                    <div style={{ color: statusColor }} className="mt-1">
                        {getStatusIcon(presentation.status)}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                            {presentation.credential_type || 'Credential Presentation'}
                        </h3>
                        <div className="mt-1 flex items-center gap-2 flex-wrap">
                            <span
                                style={{ backgroundColor: statusColor + '20', color: statusColor }}
                                className="px-2 py-1 rounded text-xs font-semibold"
                            >
                                {statusLabel.toUpperCase()}
                            </span>
                            {presentation.verifier_org_name && (
                                <span className="text-sm text-gray-600">
                                    • {presentation.verifier_org_name}
                                </span>
                            )}
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                            <p>
                                {new Date(presentation.created_at).toLocaleDateString()}
                                {presentation.disclosed_claims_count ? ` • ${presentation.disclosed_claims_count} fields shared` : ''}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
