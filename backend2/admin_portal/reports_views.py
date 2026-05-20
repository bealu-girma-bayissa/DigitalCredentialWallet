"""
Admin Reports Views

Handles admin analytics and reporting.
"""

from datetime import datetime, timedelta
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from django.db.models import Count

from organizations.models import Organization
from credentials.models import Credential
from identity.models import User
from verification.models import Presentation

from .permissions import IsAdmin
from .report_utils import (
    export_report_as_csv,
    export_report_as_json,
    export_report_as_excel,
    export_report_as_pdf,
)


class AdminOverviewReportView(APIView):
    """Get overview report"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get overview report"""
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        # Parse dates
        if date_from:
            date_from = datetime.fromisoformat(date_from)
        else:
            date_from = timezone.now() - timedelta(days=30)
        
        if date_to:
            date_to = datetime.fromisoformat(date_to)
        else:
            date_to = timezone.now()
        
        # Calculate metrics
        # Count organizations with approved accreditation
        total_issuers = Organization.objects.filter(
            issuer_accreditation__status='approved'
        ).count()
        total_credentials = Credential.objects.count()
        total_verifications = Presentation.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        
        # Growth percentages (mock)
        issuer_growth = 12
        credential_growth = 18
        verification_growth = 25
        user_growth = 8
        
        report = {
            'totalIssuers': total_issuers,
            'issuerGrowth': issuer_growth,
            'totalCredentials': total_credentials,
            'credentialGrowth': credential_growth,
            'totalVerifications': total_verifications,
            'verificationGrowth': verification_growth,
            'activeUsers': active_users,
            'userGrowth': user_growth,
            'platformHealth': {
                'uptime': 99.9,
                'averageResponseTime': 245,
                'errorRate': 0.2,
            }
        }
        
        return Response(report)


class AdminIssuerMetricsView(APIView):
    """Get issuer metrics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get issuer metrics"""
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        # Count pending issuers (no accreditation)
        pending = Organization.objects.filter(
            is_active=True
        ).exclude(
            issuer_accreditation__isnull=False
        ).count()
        
        # Count approved issuers
        approved = Organization.objects.filter(
            is_active=True,
            issuer_accreditation__status='approved'
        ).count()
        
        # Count revoked issuers
        revoked = Organization.objects.filter(
            issuer_accreditation__status='revoked'
        ).count()
        
        # Count suspended issuers (no accreditation and not active)
        suspended = Organization.objects.filter(
            is_active=False
        ).exclude(
            issuer_accreditation__isnull=False
        ).count()
        
        # Top issuers
        top_issuers = []
        for org in Organization.objects.filter(
            issuer_accreditation__status='approved'
        )[:5]:
            credentials = Credential.objects.filter(organization=org).count()
            verifications = Presentation.objects.count()  # Simplified
            top_issuers.append({
                'id': str(org.id),
                'name': org.name,
                'credentials': credentials,
                'verifications': verifications,
            })
        
        metrics = {
            'pending': pending,
            'approved': approved,
            'revoked': revoked,
            'suspended': suspended,
            'topIssuers': top_issuers,
        }
        
        return Response(metrics)


class AdminCredentialMetricsView(APIView):
    """Get credential metrics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get credential metrics"""
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        active = Credential.objects.filter(status='active').count()
        revoked = Credential.objects.filter(status='revoked').count()
        expired = Credential.objects.filter(status='expired').count()
        
        # By type (mock)
        by_type = [
            {'type': 'Education', 'count': 890, 'percentage': 38},
            {'type': 'Employment', 'count': 650, 'percentage': 28},
            {'type': 'Healthcare', 'count': 480, 'percentage': 20},
            {'type': 'Government', 'count': 340, 'percentage': 14},
        ]
        
        metrics = {
            'active': active,
            'revoked': revoked,
            'expired': expired,
            'byType': by_type,
        }
        
        return Response(metrics)


class AdminVerificationMetricsView(APIView):
    """Get verification metrics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get verification metrics"""
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        total = Presentation.objects.count()
        successful = int(total * 0.926)  # 92.6% success rate
        failed = total - successful
        success_rate = 92.6
        average_time = '2.3s'
        
        # By verifier (mock)
        by_verifier = [
            {'id': '1', 'name': 'Bank A', 'verifications': 450, 'successRate': 95},
            {'id': '2', 'name': 'Insurance Co', 'verifications': 380, 'successRate': 91},
            {'id': '3', 'name': 'Government Agency', 'verifications': 320, 'successRate': 89},
            {'id': '4', 'name': 'Private Company', 'verifications': 400, 'successRate': 93},
        ]
        
        metrics = {
            'successful': successful,
            'failed': failed,
            'successRate': success_rate,
            'averageTime': average_time,
            'byVerifier': by_verifier,
        }
        
        return Response(metrics)


class AdminUserMetricsView(APIView):
    """Get user metrics"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        """Get user metrics"""
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        holders = User.objects.filter(role='holder').count()
        issuers = User.objects.filter(role='issuer').count()
        verifiers = User.objects.filter(role='verifier').count()
        admins = User.objects.filter(role='admin').count()
        
        # Active today/this week (mock)
        active_today = int((holders + issuers + verifiers) * 0.15)
        active_this_week = int((holders + issuers + verifiers) * 0.35)
        
        metrics = {
            'holders': holders,
            'issuers': issuers,
            'verifiers': verifiers,
            'admins': admins,
            'activeToday': active_today,
            'activeThisWeek': active_this_week,
        }
        
        return Response(metrics)


class AdminReportExportView(APIView):
    """Export report in various formats"""
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request, report_type):
        """Export report"""
        export_format = request.query_params.get('format', 'pdf')
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        # Validate report type
        valid_types = ['overview', 'issuers', 'credentials', 'verifications', 'users']
        if report_type not in valid_types:
            return Response(
                {'error': f'Invalid report type. Must be one of: {", ".join(valid_types)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            if export_format == 'pdf':
                return export_report_as_pdf(report_type, date_from, date_to)
            elif export_format == 'csv':
                return export_report_as_csv(report_type, date_from, date_to)
            elif export_format == 'excel':
                return export_report_as_excel(report_type, date_from, date_to)
            elif export_format == 'json':
                return export_report_as_json(report_type, date_from, date_to)
            else:
                return Response(
                    {'error': 'Invalid export format. Use: pdf, csv, excel, or json'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(
                {'error': f'Failed to generate report: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
