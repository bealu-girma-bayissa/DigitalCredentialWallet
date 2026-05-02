"""
URL configuration for audit app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('logs/', views.AuditLogListView.as_view(), name='audit-log-list'),
    path('logs/users/<uuid:user_id>/', views.AuditLogUserView.as_view(), name='audit-log-user'),
    path('logs/credentials/<uuid:credential_id>/', views.AuditLogCredentialView.as_view(), name='audit-log-credential'),
    path('logs/<uuid:pk>/', views.AuditLogDetailView.as_view(), name='audit-log-detail'),
]
