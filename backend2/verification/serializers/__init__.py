from .request import VerificationRequestSerializer
from .presentation import PresentationSerializer, PresentationCreateSerializer
from .result import (
    VerificationResultFullSerializer,
    VerificationResultLimitedSerializer,
    VerificationCreateSerializer,
)

# Aliases for backward compatibility
VerificationResultSerializer = VerificationResultFullSerializer
VerificationResultSummarySerializer = VerificationResultLimitedSerializer

__all__ = [
    "VerificationRequestSerializer",
    "PresentationSerializer",
    "PresentationCreateSerializer",
    "VerificationResultSerializer",
    "VerificationResultFullSerializer",
    "VerificationResultLimitedSerializer",
    "VerificationCreateSerializer",
    "VerificationResultSummarySerializer",
]
