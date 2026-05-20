"""
Issuance Statistics Service

Service for tracking and reporting credential issuance statistics.
"""

from __future__ import annotations

from typing import Dict, Any, List
from datetime import datetime, timedelta
# pyrefly: ignore [missing-import]
from django.utils import timezone
# pyrefly: ignore [missing-import]
from django.db.models import Count, Q

from credentials.models import Credential, CredentialTemplate
from organizations.models import Organization


class IssuanceStatsService:
    """Service for credential issuance statistics and monitoring."""
    
    @staticmethod
    def get_organization_stats(organization: Organization) -> Dict[str, Any]:
        """
        Get comprehensive issuance statistics for an organization.
        
        Args:
            organization: Organization instance
            
        Returns:
            Dictionary with statistics
        """
        credentials = Credential.objects.filter(organization=organization)
        
        total_issued = credentials.count()
        active = credentials.filter(status=Credential.Status.ACTIVE).count()
        revoked = credentials.filter(status=Credential.Status.REVOKED).count()
        expired = credentials.filter(status=Credential.Status.EXPIRED).count()
        
        # Stats by template
        by_template = {}
        for template in organization.credential_templates.filter(is_active=True):
            template_creds = credentials.filter(
                render_metadata__template_id=str(template.id)
            )
            by_template[str(template.id)] = {
                'template_name': template.name,
                'total': template_creds.count(),
                'active': template_creds.filter(status=Credential.Status.ACTIVE).count(),
                'revoked': template_creds.filter(status=Credential.Status.REVOKED).count(),
                'expired': template_creds.filter(status=Credential.Status.EXPIRED).count(),
            }
        
        # Stats by date (last 30 days)
        by_date = IssuanceStatsService._get_daily_stats(credentials, days=30)
        
        return {
            'total_issued': total_issued,
            'active': active,
            'revoked': revoked,
            'expired': expired,
            'by_template': by_template,
            'by_date': by_date,
        }
    
    @staticmethod
    def get_template_stats(template: CredentialTemplate) -> Dict[str, Any]:
        """
        Get issuance statistics for a specific template.
        
        Args:
            template: CredentialTemplate instance
            
        Returns:
            Dictionary with statistics
        """
        credentials = Credential.objects.filter(
            organization=template.organization,
            render_metadata__template_id=str(template.id)
        )
        
        total_issued = credentials.count()
        active = credentials.filter(status=Credential.Status.ACTIVE).count()
        revoked = credentials.filter(status=Credential.Status.REVOKED).count()
        expired = credentials.filter(status=Credential.Status.EXPIRED).count()
        
        # Stats by date
        by_date = IssuanceStatsService._get_daily_stats(credentials, days=30)
        
        # Most recent issuances
        recent = credentials.order_by('-issued_at')[:10].values(
            'id', 'holder_did', 'issued_at', 'status'
        )
        
        return {
            'template_id': str(template.id),
            'template_name': template.name,
            'total_issued': total_issued,
            'active': active,
            'revoked': revoked,
            'expired': expired,
            'by_date': by_date,
            'recent_issuances': list(recent),
        }
    
    @staticmethod
    def get_bulk_job_stats(
        organization: Organization,
        start_date: datetime = None,
        end_date: datetime = None,
    ) -> Dict[str, Any]:
        """
        Get statistics for bulk issuance jobs.
        
        Args:
            organization: Organization instance
            start_date: Filter from date
            end_date: Filter to date
            
        Returns:
            Dictionary with bulk job statistics
        """
        credentials = Credential.objects.filter(organization=organization)
        
        if start_date:
            credentials = credentials.filter(issued_at__gte=start_date)
        
        if end_date:
            credentials = credentials.filter(issued_at__lte=end_date)
        
        # Group by date to identify bulk jobs
        daily_stats = credentials.extra(
            select={'date': 'DATE(issued_at)'}
        ).values('date').annotate(count=Count('id')).order_by('-date')
        
        # Identify bulk jobs (more than 10 credentials in a day)
        bulk_jobs = [
            {
                'date': stat['date'].isoformat() if hasattr(stat['date'], 'isoformat') else str(stat['date']),
                'credential_count': stat['count'],
                'is_bulk': stat['count'] > 10,
            }
            for stat in daily_stats
        ]
        
        return {
            'total_jobs': len(bulk_jobs),
            'bulk_jobs': [j for j in bulk_jobs if j['is_bulk']],
            'daily_stats': bulk_jobs,
        }
    
    @staticmethod
    def get_holder_stats(organization: Organization) -> Dict[str, Any]:
        """
        Get statistics about credential holders.
        
        Args:
            organization: Organization instance
            
        Returns:
            Dictionary with holder statistics
        """
        credentials = Credential.objects.filter(organization=organization)
        
        # Unique holders
        unique_holders = credentials.values('holder_did').distinct().count()
        
        # Holders by credential count
        holder_distribution = credentials.values('holder_did').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        
        # Holders with multiple credentials
        multi_cred_holders = credentials.values('holder_did').annotate(
            count=Count('id')
        ).filter(count__gt=1).count()
        
        return {
            'unique_holders': unique_holders,
            'multi_credential_holders': multi_cred_holders,
            'top_holders': list(holder_distribution),
        }
    
    @staticmethod
    def get_revocation_stats(organization: Organization) -> Dict[str, Any]:
        """
        Get revocation statistics.
        
        Args:
            organization: Organization instance
            
        Returns:
            Dictionary with revocation statistics
        """
        credentials = Credential.objects.filter(organization=organization)
        
        total_revoked = credentials.filter(status=Credential.Status.REVOKED).count()
        total_expired = credentials.filter(status=Credential.Status.EXPIRED).count()
        
        # Revocation reasons
        from credentials.models import Revocation
        revocations = Revocation.objects.filter(
            credential__organization=organization
        ).values('reason').annotate(count=Count('id')).order_by('-count')
        
        # Revocation timeline
        revocation_timeline = Revocation.objects.filter(
            credential__organization=organization
        ).extra(
            select={'date': 'DATE(revoked_at)'}
        ).values('date').annotate(count=Count('id')).order_by('-date')[:30]
        
        return {
            'total_revoked': total_revoked,
            'total_expired': total_expired,
            'revocation_reasons': list(revocations),
            'revocation_timeline': [
                {
                    'date': item['date'].isoformat() if hasattr(item['date'], 'isoformat') else str(item['date']),
                    'count': item['count'],
                }
                for item in revocation_timeline
            ],
        }
    
    @staticmethod
    def _get_daily_stats(
        credentials,
        days: int = 30,
    ) -> List[Dict[str, Any]]:
        """
        Get daily issuance statistics.
        
        Args:
            credentials: Credential queryset
            days: Number of days to include
            
        Returns:
            List of daily statistics
        """
        start_date = timezone.now() - timedelta(days=days)
        
        daily_stats = credentials.filter(
            issued_at__gte=start_date
        ).extra(
            select={'date': 'DATE(issued_at)'}
        ).values('date').annotate(
            total=Count('id'),
            active=Count('id', filter=Q(status=Credential.Status.ACTIVE)),
            revoked=Count('id', filter=Q(status=Credential.Status.REVOKED)),
            expired=Count('id', filter=Q(status=Credential.Status.EXPIRED)),
        ).order_by('date')
        
        return [
            {
                'date': stat['date'].isoformat() if hasattr(stat['date'], 'isoformat') else str(stat['date']),
                'total': stat['total'],
                'active': stat['active'],
                'revoked': stat['revoked'],
                'expired': stat['expired'],
            }
            for stat in daily_stats
        ]
    
    @staticmethod
    def get_performance_metrics(organization: Organization) -> Dict[str, Any]:
        """
        Get performance metrics for credential issuance.
        
        Args:
            organization: Organization instance
            
        Returns:
            Dictionary with performance metrics
        """
        credentials = Credential.objects.filter(organization=organization)
        
        # Average credentials per day (last 30 days)
        thirty_days_ago = timezone.now() - timedelta(days=30)
        recent_creds = credentials.filter(issued_at__gte=thirty_days_ago)
        avg_per_day = recent_creds.count() / 30 if recent_creds.exists() else 0
        
        # Peak day
        daily_counts = recent_creds.extra(
            select={'date': 'DATE(issued_at)'}
        ).values('date').annotate(count=Count('id')).order_by('-count')
        
        peak_day = None
        peak_count = 0
        if daily_counts.exists():
            peak = daily_counts.first()
            peak_day = peak['date'].isoformat() if hasattr(peak['date'], 'isoformat') else str(peak['date'])
            peak_count = peak['count']
        
        # Revocation rate
        total = credentials.count()
        revoked = credentials.filter(status=Credential.Status.REVOKED).count()
        revocation_rate = (revoked / total * 100) if total > 0 else 0
        
        # Active rate
        active = credentials.filter(status=Credential.Status.ACTIVE).count()
        active_rate = (active / total * 100) if total > 0 else 0
        
        return {
            'total_issued': total,
            'avg_per_day': round(avg_per_day, 2),
            'peak_day': peak_day,
            'peak_count': peak_count,
            'revocation_rate': round(revocation_rate, 2),
            'active_rate': round(active_rate, 2),
        }
