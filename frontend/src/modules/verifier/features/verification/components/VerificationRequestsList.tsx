import React from 'react';
import { useVerificationRequests, useVerificationStatusColor, useVerificationStatusLabel } from '../verification.hook';
import type { VerificationRequestItem } from '../verification.types';

interface VerificationRequestsListProps {
    page?: number;
    pageSize?: number;
    onRequestClick?: (request: VerificationRequestItem) => void;
}

export const VerificationRequestsList: React.FC<VerificationRequestsListProps> = ({
    page = 1,
    pageSize = 50,
    onRequestClick,
}) => {
    const { data, isLoading, error } = useVerificationRequests(page, pageSize);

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
                <p className="text-red-800">Failed to load verification requests</p>
            </div>
        );
    }

    const requests = data?.requests || [];

    if (requests.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="text-gray-400 mb-2">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <p className="text-gray-600">No verification requests yet</p>
                <p className="text-sm text-gray-500">Create a new verification request to get started</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {requests.map((request) => (
                <VerificationRequestItem
                    key={request.id}
                    request={request}
                    onClick={() => onRequestClick?.(request)}
                />
            ))}
        </div>
    );
};

interface VerificationRequestItemProps {
    request: VerificationRequestItem;
    onClick?: () => void;
}

const VerificationRequestItem: React.FC<VerificationRequestItemProps> = ({ request, onClick }) => {
    const statusColor = useVerificationStatusColor(request.status);
    const statusLabel = useVerificationStatusLabel(request.status);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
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
            className="p-4 border border-[#E2DDD4] rounded-xl hover:border-[#D4A953]/40 hover:shadow-md transition-all cursor-pointer bg-white"
        >
            <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                    <div style={{ color: statusColor }} className="mt-1">
                        {getStatusIcon(request.status)}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold text-[#1A2820]">
                            {request.purpose || 'Verification Request'}
                        </h3>
                        <div className="mt-1 flex items-center gap-2 flex-wrap">
                            <span
                                style={{ backgroundColor: statusColor + '20', color: statusColor }}
                                className="px-2 py-1 rounded text-xs font-semibold"
                            >
                                {statusLabel.toUpperCase()}
                            </span>
                            {request.verifier_org_name && (
                                <span className="text-sm text-gray-600">
                                    • {request.verifier_org_name}
                                </span>
                            )}
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                            <p>
                                Created: {new Date(request.created_at).toLocaleDateString()}
                                {request.expires_at && ` • Expires: ${new Date(request.expires_at).toLocaleDateString()}`}
                            </p>
                            {request.required_claims && request.required_claims.length > 0 && (
                                <p className="mt-1">
                                    Required claims: {request.required_claims.join(', ')}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
