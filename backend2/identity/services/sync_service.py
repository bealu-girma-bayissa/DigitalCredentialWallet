"""
Sync service for offline-first mobile app
Handles data synchronization, conflict resolution, and delta updates
"""
from __future__ import annotations
import hashlib
from datetime import datetime
from django.utils import timezone

from ..models import User
from ..serializers import HolderIdentitySerializer


class SyncService:
    """Service for mobile app data synchronization"""
    
    def sync_data(self, sync_token, last_sync_timestamp, offline_actions):
        """
        Sync endpoint for offline-first mobile app
        - Validates sync token
        - Processes offline actions (batch operations)
        - Returns delta updates since last sync
        - Handles conflict resolution
        """
        # Validate sync token
        token_hash = hashlib.sha256(sync_token.encode()).hexdigest()
        try:
            user = User.objects.get(sync_token=token_hash, role='holder')
        except User.DoesNotExist:
            raise ValueError("Invalid sync token")
        
        # Process offline actions
        processed_actions = []
        conflicts = []
        
        for action in offline_actions:
            try:
                result = self._process_offline_action(user, action)
                processed_actions.append(result)
            except Exception as e:
                conflicts.append({
                    'action': action,
                    'error': str(e)
                })
        
        # Calculate delta updates
        updates = self._calculate_delta_updates(user, last_sync_timestamp)
        
        # Update last sync time
        user.last_sync_at = timezone.now()
        user.save()
        
        return {
            'processed_actions': processed_actions,
            'conflicts': conflicts,
            'updates': updates,
            'sync_timestamp': timezone.now().isoformat(),
            'new_sync_token': sync_token  # Can rotate token here if needed
        }
    
    def _process_offline_action(self, user, action):
        """
        Process a single offline action
        Actions: credential_request, profile_update, etc.
        """
        action_type = action.get('type')
        
        if action_type == 'profile_update':
            # Update profile fields
            identity = user.identity
            for field, value in action.get('data', {}).items():
                if hasattr(identity, field):
                    setattr(identity, field, value)
            identity.save()
            return {'status': 'success', 'action_id': action.get('id')}
        
        elif action_type == 'credential_request':
            # Handle credential request
            # This would integrate with credentials module
            return {'status': 'pending', 'action_id': action.get('id')}
        
        else:
            raise ValueError(f"Unknown action type: {action_type}")
    
    def _calculate_delta_updates(self, user, last_sync_timestamp):
        """
        Calculate what changed since last sync
        Returns: profile updates and other changes
        
        Note: Credential updates are handled by the credentials module
        """
        if last_sync_timestamp:
            since = datetime.fromisoformat(last_sync_timestamp)
        else:
            since = user.created_at
        
        updates = {
            'profile_updated': False,
            'profile_data': None
        }
        
        # Check if profile was updated
        if hasattr(user, 'identity') and user.identity.updated_at > since:
            updates['profile_updated'] = True
            updates['profile_data'] = HolderIdentitySerializer(user.identity).data
        else:
            updates['profile_data'] = {
                'national_id': user.national_id,
                'phone_number': user.phone_number,
                'national_id_verified': user.national_id_verified,
                'full_name': getattr(getattr(user, 'identity', None), 'full_name', None),
            }
        
        # Credential updates should be fetched from credentials module
        # The mobile app should call the credentials API separately
        
        return updates
