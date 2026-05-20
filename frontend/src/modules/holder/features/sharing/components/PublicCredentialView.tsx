/**
 * Public credential view page (no authentication required)
 * Displays shared credential with verification status
 */

import React, { useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Grid,
  Alert,
  CircularProgress,
  Button,
  Divider,
} from '@mui/material';
import { CheckCircle, Error, Schedule } from '@mui/icons-material';
import { useSharing } from '../sharing.hook';

interface PublicCredentialViewProps {
  shareToken: string;
}

export const PublicCredentialView: React.FC<PublicCredentialViewProps> = ({ shareToken }) => {
  const { getSharedCredential, verifySharedCredential, loading, error, sharedCredential, verification } = useSharing();

  useEffect(() => {
    const loadCredential = async () => {
      try {
        await getSharedCredential(shareToken);
        await verifySharedCredential(shareToken);
      } catch (err) {
        // Error is handled by the hook
      }
    };

    loadCredential();
  }, [shareToken, getSharedCredential, verifySharedCredential]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !sharedCredential) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">
          {error || 'Credential not found or no longer shared'}
        </Alert>
      </Container>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle sx={{ color: 'success.main' }} />;
      case 'revoked':
        return <Error sx={{ color: 'error.main' }} />;
      case 'expired':
        return <Schedule sx={{ color: 'warning.main' }} />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string): 'success' | 'error' | 'warning' | 'default' => {
    switch (status) {
      case 'active':
        return 'success';
      case 'revoked':
        return 'error';
      case 'expired':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            {getStatusIcon(sharedCredential.status)}
            <Typography variant="h4">
              {sharedCredential.metadata?.title || sharedCredential.type}
            </Typography>
            <Chip
              label={sharedCredential.status.toUpperCase()}
              color={getStatusColor(sharedCredential.status)}
              size="small"
            />
          </Box>
          {sharedCredential.metadata?.description && (
            <Typography variant="body2" color="textSecondary">
              {sharedCredential.metadata.description}
            </Typography>
          )}
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Verification Status */}
        {verification && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Verification Status
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {verification.is_valid ? (
                        <CheckCircle sx={{ color: 'success.main' }} />
                      ) : (
                        <Error sx={{ color: 'error.main' }} />
                      )}
                      <Typography>
                        {verification.is_valid ? 'Valid Credential' : 'Invalid Credential'}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {verification.issuer_accredited ? (
                        <CheckCircle sx={{ color: 'success.main' }} />
                      ) : (
                        <Error sx={{ color: 'error.main' }} />
                      )}
                      <Typography>
                        {verification.issuer_accredited ? 'Issuer Accredited' : 'Issuer Not Accredited'}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {verification.not_revoked ? (
                        <CheckCircle sx={{ color: 'success.main' }} />
                      ) : (
                        <Error sx={{ color: 'error.main' }} />
                      )}
                      <Typography>
                        {verification.not_revoked ? 'Not Revoked' : 'Revoked'}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {verification.not_expired ? (
                        <CheckCircle sx={{ color: 'success.main' }} />
                      ) : (
                        <Error sx={{ color: 'error.main' }} />
                      )}
                      <Typography>
                        {verification.not_expired ? 'Not Expired' : 'Expired'}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        <Divider sx={{ mb: 3 }} />

        {/* Credential Details */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom>
            Credential Details
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">
                Issuer
              </Typography>
              <Typography variant="body2">
                {sharedCredential.issuer.name}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">
                Issued Date
              </Typography>
              <Typography variant="body2">
                {new Date(sharedCredential.issued_at).toLocaleDateString()}
              </Typography>
            </Grid>
            {sharedCredential.expires_at && (
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Expiration Date
                </Typography>
                <Typography variant="body2">
                  {new Date(sharedCredential.expires_at).toLocaleDateString()}
                </Typography>
              </Grid>
            )}
          </Grid>
        </Box>

        {/* Claims */}
        {Object.keys(sharedCredential.claims).length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Claims
            </Typography>
            <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
              {Object.entries(sharedCredential.claims).map(([key, value]) => (
                <Box key={key} sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" color="textSecondary">
                    {key}
                  </Typography>
                  <Typography variant="body2">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </Typography>
                </Box>
              ))}
            </Paper>
          </Box>
        )}

        {/* QR Code */}
        {sharedCredential.qr_code && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              QR Code
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <img
                src={sharedCredential.qr_code}
                alt="Credential QR Code"
                style={{ width: 200, height: 200 }}
              />
            </Box>
          </Box>
        )}

        {/* Footer */}
        <Divider sx={{ mb: 3 }} />
        <Typography variant="caption" color="textSecondary">
          Verified on {new Date(verification?.verification_timestamp || Date.now()).toLocaleString()}
        </Typography>
      </Paper>
    </Container>
  );
};
