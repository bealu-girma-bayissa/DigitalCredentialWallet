import random
from django.utils import timezone
from ..models import FakeUser, OTP

class NIDService:
    @staticmethod
    def check_fin(fin):
        """Find user by FIN and generate OTP."""
        try:
            user = FakeUser.objects.get(fin=fin)
            code = str(random.randint(100000, 999999))
            OTP.objects.create(fin=fin, code=code)
            return {
                "status": "otp_sent",
                "phone": user.phone,
                "masked_phone": f"*******{user.phone[-4:]}",
                "otp_for_testing": code,
                "message": "OTP sent successfully"
            }
        except FakeUser.DoesNotExist:
            return None

    @staticmethod
    def verify_otp(fin, otp_entered):
        """Verify the latest OTP for a given FIN."""
        try:
            otp_obj = OTP.objects.filter(fin=fin).latest("created_at")
            if otp_obj.is_expired():
                return False, "OTP expired"
            if otp_obj.code == otp_entered:
                return True, "Verified"
            return False, "Invalid OTP"
        except OTP.DoesNotExist:
            return False, "No OTP found"

    @staticmethod
    def get_profile(fin):
        """Retrieve profile data for a validated FIN."""
        try:
            return FakeUser.objects.get(fin=fin)
        except FakeUser.DoesNotExist:
            return None
