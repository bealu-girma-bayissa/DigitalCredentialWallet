import { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { credentialService } from '../../../services/credentials';
import type { DecentralizedCredential } from '@/src/types/credential';

const MAX_RECENT_ITEMS = 6;
const QR_SIZE = 62;

const buildOrganizationBundlePayload = (
    organizationId: string,
    holderDid: string,
    organizationCredentials: DecentralizedCredential[]
): string => {
    return JSON.stringify({
        type: 'organization_bundle_v1',
        organization: organizationId,
        holder: holderDid,
        issuedAt: new Date().toISOString(),
        credentialCount: organizationCredentials.length,
        credentials: organizationCredentials.map((credential) => ({
            id: credential.id,
            type: credential.render_metadata.title ?? credential.type,
            status: credential.status,
            issuedAt: credential.received_at,
        })),
    });
};

export function useWallet() {
    const [credentials, setCredentials] = useState<DecentralizedCredential[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [qrByOrganization, setQrByOrganization] = useState<Record<string, string>>({});

    const loadCredentials = useCallback(async () => {
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const data = await credentialService.listCredentials();
            setCredentials(data);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Failed to load credentials.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadCredentials();
    }, [loadCredentials]);

    const recentActivity = useMemo(() => {
        return credentials.slice(0, MAX_RECENT_ITEMS).map((item) => ({
            id: item.id,
            title: item.render_metadata.title ?? item.type,
            date: new Date(item.received_at).toLocaleDateString(),
            status: item.status,
            organization: item.render_metadata.issuer_name,
            organizationId: item.render_metadata.issuer_name,
        }));
    }, [credentials]);

    const holderDid = useMemo(() => {
        return credentials.find((c) => c.holder_did)?.holder_did ?? 'Not available';
    }, [credentials]);

    useEffect(() => {
        const generateQrCodes = async () => {
            const groups = credentials.reduce<Record<string, DecentralizedCredential[]>>((acc, credential) => {
                const key = credential.render_metadata.issuer_name || 'unknown';
                if (!acc[key]) acc[key] = [];
                acc[key].push(credential);
                return acc;
            }, {});

            const results: Record<string, string> = {};
            for (const [organizationId, orgCredentials] of Object.entries(groups)) {
                const holderDidValue = orgCredentials.find((c) => c.holder_did)?.holder_did ?? 'unknown';
                const payload = buildOrganizationBundlePayload(organizationId, holderDidValue, orgCredentials);
                try {
                    results[organizationId] = await QRCode.toDataURL(payload, { width: QR_SIZE, margin: 1 });
                } catch {
                    results[organizationId] = '';
                }
            }
            setQrByOrganization(results);
        };
        generateQrCodes();
    }, [credentials]);

    return {
        credentials, isLoading, errorMessage, recentActivity, qrByOrganization, holderDid, loadCredentials
    };
}
