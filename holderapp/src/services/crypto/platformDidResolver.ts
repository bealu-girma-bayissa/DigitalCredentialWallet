/**
 * Platform-backed DID resolver for did-jwt verification.
 *
 * Resolves:
 * - did:key locally (holder keys generated on device or server)
 * - Issuer did:web / registry DIDs via backend /api/dids/{did}/resolve/
 */
import { Resolver } from 'did-resolver';
import { getApiConfig } from '../api/config';
import { generateDidDocument, isValidDidKey } from './didKey';

async function resolveFromPlatformApi(did: string): Promise<object | null> {
  try {
    const { baseUrl } = getApiConfig();
    const response = await fetch(
      `${baseUrl}/dids/${encodeURIComponent(did)}/resolve/`,
      { headers: { Accept: 'application/json' } }
    );
    if (!response.ok) {
      return null;
    }
    const payload = await response.json();
    return payload?.didDocument ?? payload ?? null;
  } catch (error) {
    console.warn('[PlatformDidResolver] API resolve failed:', error);
    return null;
  }
}

let cachedResolver: Resolver | null = null;

/**
 * Shared resolver instance for JWT verification in the holder app.
 */
export function getPlatformDidResolver(): Resolver {
  if (cachedResolver) {
    return cachedResolver;
  }

  cachedResolver = new Resolver({
    key: async (did: string) => {
      if (isValidDidKey(did)) {
        const didDocument = generateDidDocument(did);
        if (didDocument) {
          return {
            didDocument,
            didDocumentMetadata: {},
            didResolutionMetadata: { contentType: 'application/did+json' },
          };
        }
      }

      const remote = await resolveFromPlatformApi(did);
      if (remote) {
        return {
          didDocument: remote,
          didDocumentMetadata: {},
          didResolutionMetadata: { contentType: 'application/did+json' },
        };
      }

      return {
        didDocument: null,
        didDocumentMetadata: {},
        didResolutionMetadata: { error: 'notFound' },
      };
    },
    web: async (did: string) => {
      const remote = await resolveFromPlatformApi(did);
      if (remote) {
        return {
          didDocument: remote,
          didDocumentMetadata: {},
          didResolutionMetadata: { contentType: 'application/did+json' },
        };
      }

      return {
        didDocument: null,
        didDocumentMetadata: {},
        didResolutionMetadata: { error: 'notFound' },
      };
    },
  });

  return cachedResolver;
}
