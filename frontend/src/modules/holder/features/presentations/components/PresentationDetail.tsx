import React from 'react';
import { usePresentation, useVerificationResult, usePresentationStatusColor, usePresentationStatusLabel } from '../presentations.hook';

interface PresentationDetailProps {
    presentationId: string;
    onClose?: () => void;
}

export const PresentationDetail: React.FC<PresentationDetailProps> = ({ presentationId, onClose }) => {
    const { data: presentation, isLoading: isLoadingPresentation } = usePresentation(presentationId);
    const { data: verificationResult, isLoading: isLoadingResult } = useVerificationResult(presentationId);

    if (isLoadingPresentation) {
        return (
            <div className="space-y-4">
                <div className="h-32 bg-gray-200 rounded-lg animate-pulse" />
                <div className="h-24 bg-gray-200 rounded-lg animate-pulse" />
            </div>
        );
    }

    if (!presentation) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800">Presentation not found</p>
            </div>
        );
    }

    const statusColor = usePresentationStatusColor(presentation.status);
    const statusLabel = usePresentationStatusLabel(presentation.status);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        {presentation.credential_type || 'Credential Presentation'}
                    </h2>
                    <p className="text-gray-600 mt-1">ID: {presentationId}</p>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Status Card */}
            <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <p
                            style={{ color: statusColor }}
                            className="text-lg font-semibold mt-1"
                        >
                            {statusLabel}
                        </p>
                    </div>
                    <div
                        style={{ backgroundColor: statusColor + '20', color: statusColor }}
                        className="px-4 py-2 rounded-lg font-semibold"
                    >
                        {statusLabel.toUpperCase()}
                    </div>
                </div>
            </div>

            {/* Presentation Info */}
            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border border-gray-200 rounded-lg">
                    <p className="text-sm text-gray-600">Created</p>
                    <p className="font-semibold text-gray-900 mt-1">
                        {new Date(presentation.created_at).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {new Date(presentation.created_at).toLocaleTimeString()}
                    </p>
                </div>

                {presentation.verifier_org_name && (
                    <div className="p-4 border border-gray-200 rounded-lg">
                        <p className="text-sm text-gray-600">Verifier</p>
                        <p className="font-semibold text-gray-900 mt-1">
                            {presentation.verifier_org_name}
                        </p>
                    </div>
                )}
            </div>

            {/* Disclosed Claims */}
            {presentation.disclosed_claims && (
                <div className="p-4 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Disclosed Claims</h3>
                    <div className="space-y-2">
                        {Object.entries(presentation.disclosed_claims).map(([key, value]) => (
                            <div key={key} className="flex justify-between items-start">
                                <span className="text-gray-600">{key}</span>
                                <span className="font-semibold text-gray-900">
                                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Verification Result */}
            {!isLoadingResult && verificationResult && (
                <div className="p-4 border border-gray-200 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">Verification Result</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Signature Valid</span>
                            <div className="flex items-center gap-2">
                                {verificationResult.is_valid ? (
                                    <>
                                        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="font-semibold text-green-600">Yes</span>
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                        </svg>
                                        <span className="font-semibold text-red-600">No</span>
                                    </>
                                )}
                            </div>
                        </div>

                        {verificationResult.verified_at && (
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Verified At</span>
                                <span className="font-semibold text-gray-900">
                                    {new Date(verificationResult.verified_at).toLocaleDateString()}
                                </span>
                            </div>
                        )}

                        {verificationResult.error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded">
                                <p className="text-red-800 text-sm">{verificationResult.error}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
