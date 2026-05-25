import React, { useState } from 'react';
import { useCreateVerificationRequest } from '../verification.hook';
import type { CreateVerificationRequestForm } from '../verification.types';
import type { VerificationRequest } from '../verification.api';

interface VerificationRequestFormProps {
    onSuccess?: (request: VerificationRequest) => void;
    onError?: (error: Error) => void;
}

const COMMON_CLAIMS = [
    'full_name',
    'date_of_birth',
    'email',
    'phone_number',
    'address',
    'national_id',
    'passport_number',
    'driver_license_number',
];

export const VerificationRequestForm: React.FC<VerificationRequestFormProps> = ({ onSuccess, onError }) => {
    const [formData, setFormData] = useState<CreateVerificationRequestForm>({
        required_claims: [],
        purpose: '',
        expires_in_minutes: 60,
    });

    const [selectedClaims, setSelectedClaims] = useState<Set<string>>(new Set());
    const createRequest = useCreateVerificationRequest();

    const handleClaimToggle = (claim: string) => {
        const newSelected = new Set(selectedClaims);
        if (newSelected.has(claim)) {
            newSelected.delete(claim);
        } else {
            newSelected.add(claim);
        }
        setSelectedClaims(newSelected);
        setFormData(prev => ({
            ...prev,
            required_claims: Array.from(newSelected),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.required_claims.length === 0) {
            onError?.(new Error('Please select at least one claim'));
            return;
        }

        if (!formData.purpose.trim()) {
            onError?.(new Error('Please enter a purpose'));
            return;
        }

        try {
            const created = await createRequest.mutateAsync({
                required_claims: formData.required_claims,
                purpose: formData.purpose,
                expires_in_minutes: formData.expires_in_minutes,
            });
            onSuccess?.(created);
            setFormData({ required_claims: [], purpose: '', expires_in_minutes: 60 });
            setSelectedClaims(new Set());
        } catch (error) {
            onError?.(error instanceof Error ? error : new Error('Failed to create verification request'));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Purpose */}
            <div>
                <label className="block text-sm font-bold text-[#1A2820] mb-2">
                    Purpose of Verification
                </label>
                <textarea
                    value={formData.purpose}
                    onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                    placeholder="e.g., KYC verification, Account opening, etc."
                    className="w-full px-4 py-2 border border-[#E2DDD4] rounded-lg focus:ring-2 focus:ring-[#D4A953]/50 focus:border-[#D4A953] bg-[#FAFAF7]"
                    rows={3}
                />
            </div>

            {/* Required Claims */}
            <div>
                <label className="block text-sm font-bold text-[#1A2820] mb-3">
                    Required Claims
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {COMMON_CLAIMS.map(claim => (
                        <label key={claim} className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedClaims.has(claim)}
                                onChange={() => handleClaimToggle(claim)}
                                className="w-4 h-4 text-[#D4A953] border-[#E2DDD4] rounded focus:ring-2 focus:ring-[#D4A953]/50"
                            />
                            <span className="text-sm text-[#1A2820] capitalize">
                                {claim.replace(/_/g, ' ')}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Expiration */}
            <div>
                <label className="block text-sm font-bold text-[#1A2820] mb-2">
                    Expires In (minutes)
                </label>
                <select
                    value={formData.expires_in_minutes}
                    onChange={(e) => setFormData(prev => ({ ...prev, expires_in_minutes: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-[#E2DDD4] rounded-lg focus:ring-2 focus:ring-[#D4A953]/50 focus:border-[#D4A953] bg-[#FAFAF7]"
                >
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={240}>4 hours</option>
                    <option value={1440}>1 day</option>
                </select>
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                disabled={createRequest.isPending}
                className="w-full px-4 py-3 bg-[#D4A953] text-[#1A2820] rounded-xl hover:bg-[#C49A45] disabled:opacity-50 disabled:cursor-not-allowed font-bold"
            >
                {createRequest.isPending ? 'Creating...' : 'Create Verification Request'}
            </button>
        </form>
    );
};
