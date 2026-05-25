from django.contrib import admin

from .models import User, HolderIdentity, Wallet, DID, DIDKey, OTPCode, DeviceRegistration


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("email", "username", "national_id", "role", "is_active", "created_at")
    list_filter = ("role", "is_active", "national_id_verified")
    search_fields = ("email", "username", "national_id")
    readonly_fields = ("created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(HolderIdentity)
class HolderIdentityAdmin(admin.ModelAdmin):
    list_display = ("full_name", "fayda_sub", "gender", "created_at")
    search_fields = ("full_name", "fayda_sub")
    readonly_fields = ("created_at", "updated_at")


@admin.register(Wallet)
class WalletAdmin(admin.ModelAdmin):
    list_display = ("wallet_name", "user", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("wallet_name", "user__email")


@admin.register(DID)
class DIDAdmin(admin.ModelAdmin):
    list_display = ("did", "wallet", "method", "is_primary", "created_at")
    list_filter = ("method", "is_primary")
    search_fields = ("did",)


@admin.register(DIDKey)
class DIDKeyAdmin(admin.ModelAdmin):
    list_display = ("key_id", "did", "algorithm", "is_active", "created_at")
    list_filter = ("algorithm", "is_active")


@admin.register(OTPCode)
class OTPCodeAdmin(admin.ModelAdmin):
    list_display = ("national_id", "code", "verified", "expires_at", "created_at")
    list_filter = ("verified",)
    search_fields = ("national_id",)


@admin.register(DeviceRegistration)
class DeviceRegistrationAdmin(admin.ModelAdmin):
    list_display = ("device_id", "user", "device_name", "is_active", "last_used_at")
    list_filter = ("is_active",)
