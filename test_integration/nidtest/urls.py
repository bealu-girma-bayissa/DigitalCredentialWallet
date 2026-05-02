from django.urls import path

from . import views

urlpatterns = [
    path("check-fin/", views.check_fin, name="check_fin"),
    path("verify-otp/", views.verify_otp, name="verify_otp"),
    path("get-profile/", views.get_profile, name="get_profile"),
]
