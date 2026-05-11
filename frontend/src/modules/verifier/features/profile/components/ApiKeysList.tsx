import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { VerifierApiKey } from '../verifier-profile.api';
import { useCreateApiKey, useRevokeApiKey } from '../verifier-profile.hook';
import { Key, Plus, Trash2, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface ApiKeysListProps {
  keys: VerifierApiKey[];
  isLoading?: boolean;
}

export function ApiKeysList({ keys, isLoading }: ApiKeysListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const createApiKey = useCreateApiKey();
  const revokeApiKey = useRevokeApiKey();

  const handleCreateKey = async () => {
    if (!keyName.trim()) {
      toast.error('Please enter a key name');
      return;
    }

    await createApiKey.mutateAsync(keyName);
    setKeyName('');
    setIsOpen(false);
  };

  const handleCopyKey = (key: string, id: string) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    toast.success('Key copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRevokeKey = async (id: string) => {
    if (confirm('Are you sure you want to revoke this API key?')) {
      await revokeApiKey.mutateAsync(id);
    }
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
        <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Key className="w-5 h-5 text-violet-600" />
          API Keys
        </CardTitle>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Create Key
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New API Key</DialogTitle>
              <DialogDescription>
                Give your API key a descriptive name to identify it later
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="key-name">Key Name</Label>
                <Input
                  id="key-name"
                  placeholder="e.g., Production API Key"
                  value={keyName}
                  onChange={(e) => setKeyName(e.target.value)}
                  className="mt-2"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateKey}
                  disabled={createApiKey.isPending}
                >
                  {createApiKey.isPending ? 'Creating...' : 'Create'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <p className="text-center text-slate-500 py-8">Loading API keys...</p>
        ) : keys.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No API keys yet</p>
        ) : (
          <div className="space-y-3">
            {keys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between p-4 border-2 border-slate-200 rounded-lg hover:border-slate-300 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800">{key.name}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <code className="text-xs bg-slate-100 px-2 py-1 rounded font-mono text-slate-600">
                      {key.key}
                    </code>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCopyKey(key.key, key.id)}
                      className="h-6 w-6 p-0"
                    >
                      {copiedId === key.id ? (
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Created: {new Date(key.created_at).toLocaleDateString()}
                    {key.last_used_at && (
                      <>
                        {' • Last used: '}
                        {new Date(key.last_used_at).toLocaleDateString()}
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  <Badge
                    className={
                      key.is_active
                        ? 'bg-emerald-100 text-emerald-700 border-0'
                        : 'bg-slate-100 text-slate-700 border-0'
                    }
                  >
                    {key.is_active ? 'Active' : 'Revoked'}
                  </Badge>
                  {key.is_active && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRevokeKey(key.id)}
                      disabled={revokeApiKey.isPending}
                      className="text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
