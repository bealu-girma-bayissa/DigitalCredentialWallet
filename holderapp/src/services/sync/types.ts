/**
 * Results of a synchronization pass.
 * Used for UI feedback (e.g., "Updated 2 credentials, 1 request issued")
 */
export interface SyncResults {
    credentialsUpdated: number;
    requestsIssued: number;
    revokedFound: number;
    errors: string[];
    timestamp: string;
}

/**
 * Sync options for controlling the behavior of the synchronization process.
 */
export interface SyncOptions {
    forceRefresh?: boolean;
    includeRequests?: boolean;
    includeRevocations?: boolean;
}

/**
 * Interface definition for individual sync logic modules.
 */
export interface ISyncModule<T = any> {
    /**
     * Executes the specific sync logic.
     * @param options The sync configuration.
     * @returns A promise resolving to the number of items successfully synced.
     */
    sync(options: SyncOptions): Promise<number>;
    
    /**
     * Returns errors encountered during the last sync pass.
     */
    getErrors(): string[];
}
