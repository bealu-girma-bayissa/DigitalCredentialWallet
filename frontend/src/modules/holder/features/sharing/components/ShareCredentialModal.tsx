/**
 * Modal for enabling credential sharing
 */

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  Typography,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material';
import { ContentCopy, QrCode2 } from '@mui/icons-material';
import { useSharing } from '../sharing.hook';

interface ShareCredentialModalProps {
  open: boolean;
  credentialId: string;
  credentialType: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ShareCredentialModal: React.FC<ShareCredentialModalProps> = ({
  open,
  credentialId,
  credentialType,
  onClose,
  onSuccess,
}) => {
  const { enableSharing, loading, error, shareData } = useSharing();
  const [title, setTitle] = useState(credentialType);
  const [description, setDescription] = useState('');
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await enableSharing({
        credential_id: credentialId,
        metadata: {
          title,
          description,
        },
      });
      onSuccess?.();
    } catch (err) {
      // Error is handled by the hook
    }
  };

  const handleCopyLink = () => {
    if (shareData?.share_url) {
      navigator.clipboard.writeText(shareData.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadQR = () => {
    if (shareData?.qr_code) {
      const link = document.createElement('a');
      link.href = shareData.qr_code;
      link.download = `credential-qr-${credentialId}.png`;
      link.click();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Share Credential</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          {!shareData ? (
            <>
              <Typography variant="body2" color="textSecondary">
                Make this credential publicly shareable. Anyone with the link can view and verify it.
              </Typography>

              <TextField
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                fullWidth
                disabled={loading}
              />

              <TextField
                label="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                fullWidth
                multiline
                rows={3}
                disabled={loading}
              />
            </>
          ) : (
            <>
              <Alert severity="success">Credential is now shareable!</Alert>

              <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Share Link
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    value={shareData.share_url}
                    fullWidth
                    size="small"
                    InputProps={{ readOnly: true }}
                  />
                  <Tooltip title={copied ? 'Copied!' : 'Copy link'}>
                    <IconButton size="small" onClick={handleCopyLink}>
                      <ContentCopy fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Paper>

              <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                <Typography variant="subtitle2" gutterBottom>
                  QR Code
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                  <img
                    src={shareData.qr_code}
                    alt="Credential QR Code"
                    style={{ width: 200, height: 200 }}
                  />
                  <Button
                    startIcon={<QrCode2 />}
                    onClick={handleDownloadQR}
                    size="small"
                  >
                    Download QR Code
                  </Button>
                </Box>
              </Paper>

              <Typography variant="caption" color="textSecondary">
                Share the link or QR code with employers, verifiers, or anyone who needs to verify your credential.
              </Typography>
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          {shareData ? 'Close' : 'Cancel'}
        </Button>
        {!shareData && (
          <Button
            onClick={handleShare}
            variant="contained"
            disabled={loading || !title}
          >
            {loading ? <CircularProgress size={24} /> : 'Enable Sharing'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
