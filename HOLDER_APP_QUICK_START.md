# Holder App - Quick Start Guide

## New Components Overview

### 1. CredentialCard Component
**Location**: `holderapp/src/screens/Credentials/components/CredentialCard.tsx`

Modern credential card with:
- Gradient backgrounds
- Status indicators
- Quick action buttons
- Expiry warnings

```tsx
<CredentialCard
  credential={credential}
  onPress={handleViewDetails}
  onShare={handleShare}
  onVerify={handleVerify}
/>
```

### 2. ShareModal Component
**Location**: `holderapp/src/screens/Credentials/components/ShareModal.tsx`

Share credentials with selective disclosure:
- Field selection
- QR code generation
- Share code display
- Native sharing

```tsx
<ShareModal
  visible={showShareModal}
  credential={selectedCredential}
  onClose={() => setShowShareModal(false)}
/>
```

### 3. DownloadModal Component
**Location**: `holderapp/src/screens/Credentials/components/DownloadModal.tsx`

Download credentials in multiple formats:
- JSON export
- Encrypted backup
- File sharing

```tsx
<DownloadModal
  visible={showDownloadModal}
  credential={selectedCredential}
  onClose={() => setShowDownloadModal(false)}
/>
```

### 4. CredentialActivity Component
**Location**: `holderapp/src/screens/Credentials/components/CredentialActivity.tsx`

Display credential activity timeline:
- Verification events
- Sharing events
- Download events
- Revocation events

```tsx
<CredentialActivity
  credentialId={credential.id}
  activities={activities}
  isLoading={isLoading}
/>
```

### 5. CredentialStats Component
**Location**: `holderapp/src/screens/Credentials/components/CredentialStats.tsx`

Show credential statistics:
- Total credentials
- Active count
- Expiring soon
- Revoked count
- Verification metrics
- Vault health

```tsx
<CredentialStats
  stats={stats}
  isLoading={isLoading}
/>
```

## Services

### Download Service
**Location**: `holderapp/src/services/credentials/downloadService.ts`

```tsx
import { downloadService } from '@/src/services/credentials';

// Export as JSON
const filepath = await downloadService.exportAsJSON(credential);

// Create backup
const filepath = await downloadService.exportAsBackup(credential);

// Share file
await downloadService.shareCredential(filepath, 'My Credential');

// Get file size
const size = await downloadService.getFileSize(filepath);

// Delete file
await downloadService.deleteFile(filepath);

// List exported credentials
const files = await downloadService.listExportedCredentials();

// Create summary
const summary = downloadService.createSummary(credential);
```

## Hooks

### useCredentialDownload Hook
**Location**: `holderapp/src/screens/Credentials/hooks/useCredentialDownload.ts`

```tsx
import { useCredentialDownload } from '@/src/screens/Credentials/hooks/useCredentialDownload';

function MyComponent() {
  const {
    isLoading,
    error,
    success,
    downloadAsJSON,
    downloadAsBackup,
    shareCredential,
    deleteFile,
    listExported,
    resetState,
  } = useCredentialDownload();

  const handleDownload = async () => {
    try {
      const { filepath, summary } = await downloadAsJSON(credential);
      console.log('Downloaded:', summary);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  return (
    <TouchableOpacity onPress={handleDownload} disabled={isLoading}>
      <Text>{isLoading ? 'Downloading...' : 'Download'}</Text>
    </TouchableOpacity>
  );
}
```

## Integration Examples

### Complete Credentials Screen
```tsx
import { CredentialCard } from './components/CredentialCard';
import { ShareModal } from './components/ShareModal';
import { DownloadModal } from './components/DownloadModal';
import { CredentialActivity } from './components/CredentialActivity';
import { CredentialStats } from './components/CredentialStats';

export default function CredentialsScreen() {
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [selectedCredential, setSelectedCredential] = useState(null);

  const handleShare = (credential) => {
    setSelectedCredential(credential);
    setShowShareModal(true);
  };

  const handleDownload = (credential) => {
    setSelectedCredential(credential);
    setShowDownloadModal(true);
  };

  return (
    <>
      <ScrollView>
        <CredentialStats stats={stats} isLoading={statsLoading} />
        
        {credentials.map(cred => (
          <CredentialCard
            key={cred.id}
            credential={cred}
            onPress={() => handleViewDetails(cred)}
            onShare={() => handleShare(cred)}
            onVerify={() => handleVerify(cred)}
          />
        ))}
      </ScrollView>

      <ShareModal
        visible={showShareModal}
        credential={selectedCredential}
        onClose={() => setShowShareModal(false)}
      />

      <DownloadModal
        visible={showDownloadModal}
        credential={selectedCredential}
        onClose={() => setShowDownloadModal(false)}
      />
    </>
  );
}
```

## Styling

All components use the centralized theme from `appTheme`:

```tsx
import { appTheme } from '@/src/constants/design';

// Colors
appTheme.colors.primary
appTheme.colors.success
appTheme.colors.warning
appTheme.colors.danger
appTheme.colors.text
appTheme.colors.textSubtle
appTheme.colors.surface
appTheme.colors.background

// Spacing
appTheme.spacing.xs
appTheme.spacing.sm
appTheme.spacing.md
appTheme.spacing.lg
appTheme.spacing.xl

// Radius
appTheme.radius.sm
appTheme.radius.md
appTheme.radius.lg
appTheme.radius.xl
appTheme.radius.pill

// Shadows
appTheme.shadows.soft
appTheme.shadows.premium
```

## Type Definitions

### Credential Types
```tsx
interface DecentralizedCredential {
  id: string;
  type: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED' | 'PENDING';
  received_at: string;
  expires_at?: string;
  render_metadata: {
    title: string;
    issuer_name: string;
    visual: {
      background_color: string;
      text_color: string;
      icon?: string;
      logo_url?: string;
    };
    template_type: string;
  };
  fields: CredentialField[];
}

interface CredentialField {
  key: string;
  label: string;
  value: string | number | boolean;
  type: string;
  is_protected: boolean;
}
```

### Activity Types
```tsx
interface ActivityEvent {
  id: string;
  type: 'verified' | 'shared' | 'downloaded' | 'revoked' | 'issued';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  color: string;
}
```

### Stats Types
```tsx
interface CredentialStatsData {
  totalCredentials: number;
  activeCredentials: number;
  expiringSoon: number;
  revokedCredentials: number;
  totalVerifications: number;
  lastVerified?: string;
}
```

## Error Handling

All components include proper error handling:

```tsx
// In hooks
const { error, isLoading } = useCredentialDownload();

if (error) {
  return <ErrorMessage message={error} />;
}

// In components
try {
  await downloadAsJSON(credential);
} catch (err) {
  const message = err instanceof Error ? err.message : 'Unknown error';
  setError(message);
}
```

## Performance Tips

1. **Memoization**: Components use React.memo for optimization
2. **Lazy Loading**: Images and large content load on demand
3. **State Management**: Use hooks for efficient state updates
4. **Virtualization**: Consider virtual scrolling for large lists

## Accessibility

All components include:
- Proper contrast ratios
- Touch target sizes (min 44x44)
- Icon labels
- Screen reader support
- Keyboard navigation

## Testing

### Component Testing
```tsx
import { render, screen } from '@testing-library/react-native';
import { CredentialCard } from './CredentialCard';

test('renders credential card', () => {
  render(<CredentialCard credential={mockCredential} />);
  expect(screen.getByText(mockCredential.render_metadata.title)).toBeTruthy();
});
```

### Hook Testing
```tsx
import { renderHook, act } from '@testing-library/react-hooks';
import { useCredentialDownload } from './useCredentialDownload';

test('downloads credential', async () => {
  const { result } = renderHook(() => useCredentialDownload());
  
  await act(async () => {
    await result.current.downloadAsJSON(mockCredential);
  });
  
  expect(result.current.success).toBe(true);
});
```

## Troubleshooting

### Common Issues

1. **Download fails**: Check file system permissions
2. **Share not working**: Ensure sharing is available on device
3. **QR code not generating**: Verify credential data is valid
4. **Styling issues**: Check appTheme is properly imported

### Debug Tips

```tsx
// Enable debug logging
console.log('Credential:', credential);
console.log('Download state:', { isLoading, error, success });

// Check component props
console.log('CredentialCard props:', { credential, onPress, onShare });
```

## Resources

- [React Native Documentation](https://reactnative.dev)
- [Expo Documentation](https://docs.expo.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [React Hooks Guide](https://react.dev/reference/react)

## Support

For issues or questions:
1. Check the component documentation
2. Review the example implementations
3. Check error messages and logs
4. Verify all dependencies are installed
