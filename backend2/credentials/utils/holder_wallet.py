"""Resolve holder wallet for credential APIs."""

from __future__ import annotations

from typing import Optional

from identity.models import Wallet


def get_holder_wallet(user, wallet_id: Optional[str] = None) -> Optional[Wallet]:
    """
    Return the holder's active wallet.
    Uses wallet_id query param when provided; otherwise most recently created active wallet.
    """
    qs = user.wallets.filter(is_active=True).order_by('-created_at')
    if wallet_id:
        return qs.filter(id=wallet_id).first()
    return qs.first()
