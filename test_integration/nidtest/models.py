# pyrefly: ignore [missing-import]
from django.db import models
# pyrefly: ignore [missing-import]
from django.utils import timezone


class FakeUser(models.Model):
	fin = models.CharField(max_length=12, unique=True)
	full_name = models.CharField(max_length=255)
	gender = models.CharField(max_length=10)
	dob = models.DateField()
	nationality = models.CharField(max_length=50)
	address = models.CharField(max_length=255)
	phone = models.CharField(max_length=20)

	def __str__(self):
		return f"{self.full_name} - {self.fin}"


class OTP(models.Model):
	fin = models.CharField(max_length=12)
	code = models.CharField(max_length=6)
	created_at = models.DateTimeField(auto_now_add=True)

	def is_expired(self):
		return (timezone.now() - self.created_at).total_seconds() > 300
