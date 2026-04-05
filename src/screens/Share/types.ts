export interface ShareResult {
    shareLink: string;
    shareCode: string;
    credentialType: string;
    disclosedCount: number;
    status?: string;
    verifierOrgName?: string;
    purpose?: string;
    isHolderInitiated?: boolean;
}
