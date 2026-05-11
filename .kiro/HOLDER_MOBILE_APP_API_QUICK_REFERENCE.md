# Holder Mobile App API Quick Reference

**For**: Mobile app developers integrating credential management features  
**Updated**: May 11, 2026

---

## Quick Start

All new methods are available through the `credentialService` singleton:

```typescript
import { credentialService } from '@/src/services/credentials';

// Use any of the new methods
const stats = await credentialService.getHolderCredentialStats();
```

---

## Available Methods

### 1. Get Credential Statistics
```typescript
const stats = await credentialService.getHolderCredentialStats();

// Returns:
{
  total_credentials: number;
  active: number;
  revoked: number;
  expired: number;
  by_issuer: Record<string, number>;
  by_template: Record<string, number>;
}
```

**Use Case**: Display credential summary on dashboard or home screen

---

### 2. Get Verification Activity for a Credential
```typescript
const activity = await credentialService.getCredentialVerificationActivity(credentialId);

// Returns:
{
  credential_id: string;
  total_verifications: number;
  last_verified_at: string | null;
  verifications_by_method: Record<string, number>;  // { url: 3, qr: 2 }
  verifications_by_status: Record<string, number>;  // { active: 5 }
  daily_statistics: Record<string, number>;         // { "2026-05-10": 2 }
}
```

**Use Case**: Show verification history in credential detail screen

---

### 3. Get Verification Summary for All Credentials
```typescript
const summary = await credentialService.getHolderVerificationSummary();

// Returns:
{
  total_verifications: number;
  verifications_by_method: Record<string, number>;
  credentials_count: number;
}
```

**Use Case**: Display overall verification statistics in activity screen

---

### 4. Download Credential as PDF
```typescript
const download = await credentialService.downloadCredential(credentialId);

// Returns:
{
  credential_id: string;
  credential_uuid: string;
  pdf_url: string;
  template_name: string;
  issued_at: string;
  expires_at: string | null;
  download_url: string;
}
```

**Use Case**: Provide PDF download link in credential detail screen

---

### 5. List Credentials with Filters
```typescript
const result = await credentialService.listHolderCredentialsWithFilters({
  status: 'active',           // Optional: 'active' | 'revoked' | 'expired'
  template_id: 'uuid',        // Optional: filter by template
  start_date: '2026-01-01',   // Optional: ISO date string
  end_date: '2026-12-31'      // Optional: ISO date string
});

// Returns:
{
  count: number;
  results: Array<{
    id: string;
    credential_uuid: string;
    status: string;
    issued_at: string;
    expires_at: string | null;
    template_name: string;
    template_type: string;
    issuer_name: string;
    issuer_logo_url: string | null;
    verification_count: number;
  }>;
}
```

**Use Case**: Advanced filtering in credentials list screen

---

### 6. Get Detailed Credential Information
```typescript
const detail = await credentialService.getHolderCredentialDetailWithMetadata(credentialId);

// Returns:
{
  id: string;
  credential_uuid: string;
  status: string;
  issued_at: string;
  expires_at: string | null;
  template_name: string;
  template_type: string;
  title: string;
  body_text: string;
  issuer_info: {
    organization_id: string;
    organization_name: string;
    issuer_id: string | null;
    logo_url: string | null;
    seal_url: string | null;
    brand_color: string;
  };
  field_values: Record<string, any>;
  verification_url: string | null;
  verification_count: number;
  pdf_url: string | null;
  qr_code: string | null;
}
```

**Use Case**: Display full credential details with all metadata

---

## Integration Examples

### Example 1: Update Credentials Screen with Stats
```typescript
// In useCredentials hook
const [stats, setStats] = useState(null);

useEffect(() => {
  const loadStats = async () => {
    const data = await credentialService.getHolderCredentialStats();
    setStats(data);
  };
  loadStats();
}, []);

// In render
<Text>Total: {stats?.total_credentials}</Text>
<Text>Active: {stats?.active}</Text>
<Text>Revoked: {stats?.revoked}</Text>
```

### Example 2: Display Verification Activity
```typescript
// In CredentialDetail screen
const [activity, setActivity] = useState(null);

useEffect(() => {
  const loadActivity = async () => {
    const data = await credentialService.getCredentialVerificationActivity(credentialId);
    setActivity(data);
  };
  loadActivity();
}, [credentialId]);

// In render
<Text>Verified {activity?.total_verifications} times</Text>
<Text>Last verified: {activity?.last_verified_at}</Text>
```

### Example 3: Advanced Filtering
```typescript
// In Credentials screen
const [filtered, setFiltered] = useState([]);

const handleFilter = async (status, startDate, endDate) => {
  const result = await credentialService.listHolderCredentialsWithFilters({
    status,
    start_date: startDate,
    end_date: endDate
  });
  setFiltered(result?.results || []);
};
```

### Example 4: Download Credential
```typescript
// In CredentialDetail screen
const handleDownload = async () => {
  const download = await credentialService.downloadCredential(credentialId);
  if (download?.pdf_url) {
    // Open PDF URL or download file
    Linking.openURL(download.pdf_url);
  }
};
```

---

## Error Handling

All methods return `null` on error. Handle gracefully:

```typescript
const stats = await credentialService.getHolderCredentialStats();

if (!stats) {
  // Show error message or use cached data
  console.warn('Failed to load statistics');
  return <ErrorState />;
}

// Use stats
```

---

## Offline Support

All methods support offline-first architecture:
- Methods check for authentication token before making requests
- Return `null` if offline (no token available)
- Existing screens should handle `null` gracefully

```typescript
const stats = await credentialService.getHolderCredentialStats();
// If offline: stats will be null
// If online: stats will contain data
```

---

## National ID Integration

Holder credentials include national ID information:

```typescript
// Get prefilled data from national ID
const prefilledData = await credentialService.getPrefilledData();
// Returns: { 'Full Name': '...', 'Date of Birth': '...', ... }

// Credential detail includes holder identity
const detail = await credentialService.getHolderCredentialDetailWithMetadata(credentialId);
// detail.field_values includes national ID fields
```

---

## Performance Tips

1. **Cache Results**: Store stats and details in state to avoid repeated API calls
2. **Pagination**: Use filters to limit result sets
3. **Lazy Load**: Load verification activity only when credential detail is opened
4. **Background Sync**: Use `credentialService.syncAllFromCloud()` for background updates

---

## Common Patterns

### Pattern 1: Load and Display Stats
```typescript
const [stats, setStats] = useState(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const load = async () => {
    setLoading(true);
    const data = await credentialService.getHolderCredentialStats();
    setStats(data);
    setLoading(false);
  };
  load();
}, []);

if (loading) return <Skeleton />;
if (!stats) return <Error />;
return <StatsDisplay stats={stats} />;
```

### Pattern 2: Filter and Display
```typescript
const [credentials, setCredentials] = useState([]);
const [filter, setFilter] = useState('all');

const handleFilterChange = async (newFilter) => {
  setFilter(newFilter);
  const result = await credentialService.listHolderCredentialsWithFilters({
    status: newFilter === 'all' ? undefined : newFilter
  });
  setCredentials(result?.results || []);
};
```

### Pattern 3: Refresh on Focus
```typescript
useFocusEffect(
  useCallback(() => {
    const refresh = async () => {
      const data = await credentialService.getHolderCredentialStats();
      setStats(data);
    };
    refresh();
  }, [])
);
```

---

## Troubleshooting

**Q: Methods return null**  
A: Check if user is authenticated. Methods require valid token.

**Q: Data is stale**  
A: Call `credentialService.syncAllFromCloud()` to refresh from server.

**Q: Offline mode not working**  
A: Use `credentialService.getStoredCredentials()` for offline access.

**Q: Verification count is 0**  
A: Credential may not have been verified yet. Check `last_verified_at`.

---

## Related Documentation

- Backend API Reference: `.kiro/BACKEND_API_REFERENCE.md`
- Verification System: `.kiro/CREDENTIAL_VERIFICATION_IMPLEMENTATION.md`
- Phase 2 Complete: `.kiro/PHASE_2_COMPLETE_SUMMARY.md`

