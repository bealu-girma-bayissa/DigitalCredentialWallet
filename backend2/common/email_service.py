import logging
from django.conf import settings
from django.core.mail import send_mail as django_send_mail
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string

logger = logging.getLogger(__name__)


class EmailService:
    """
    Centralized email service for sending transactional emails.
    Falls back to logging when email backend is not configured.
    """

    @classmethod
    def is_configured(cls) -> bool:
        backend = getattr(settings, "EMAIL_BACKEND", None)
        if not backend:
            return False
        if "console" in backend or "locmem" in backend:
            return True
        host = getattr(settings, "EMAIL_HOST", None)
        return bool(host)

    @classmethod
    def send(cls, subject: str, message: str, recipient_list: list[str], html_message: str | None = None) -> bool:
        if not cls.is_configured():
            logger.info(
                "Email not configured — logging email to stdout.\n"
                "To: %s\nSubject: %s\nBody: %s",
                recipient_list, subject, message
            )
            return True

        try:
            django_send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=recipient_list,
                html_message=html_message,
                fail_silently=False,
            )
            logger.info("Email sent to %s: %s", recipient_list, subject)
            return True
        except Exception as e:
            logger.error("Failed to send email to %s: %s", recipient_list, e)
            return False

    @classmethod
    def send_password_reset_code(cls, email: str, code: str) -> bool:
        subject = "Password Reset Code"
        message = f"Your password reset code is: {code}\nThis code expires in 10 minutes."
        html_message = None
        try:
            html_message = render_to_string("emails/password_reset.html", {"code": code})
        except Exception:
            pass
        return cls.send(subject, message, [email], html_message)

    @classmethod
    def send_otp_code(cls, phone_number: str, code: str) -> bool:
        logger.info("OTP %s would be sent to %s (SMS gateway not configured)", code, phone_number)
        return True
