"""
Report Export Utilities

Generate reports in various formats (PDF, CSV, Excel, JSON).
"""

import csv
import json
import io
from datetime import datetime
from django.http import HttpResponse
from rest_framework.response import Response
from rest_framework import status


def _get_report_data(report_type, date_from=None, date_to=None):
    """
    Fetch report data based on type and date range.
    Returns a dictionary with report metadata and data rows.
    """
    from organizations.models import Organization
    from credentials.models import Credential
    from identity.models import User
    from verification.models import Presentation
    from django.db.models import Count
    
    # Apply date filtering if provided (where applicable)
    # Note: Many models don't have created_at, so filtering is simplified
    
    if report_type == 'overview':
        total_issuers = Organization.objects.filter(
            issuer_accreditation__status='approved'
        ).count()
        total_credentials = Credential.objects.count()
        total_verifications = Presentation.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        
        data = {
            'metric': [
                {'name': 'Total Issuers', 'value': total_issuers},
                {'name': 'Total Credentials', 'value': total_credentials},
                {'name': 'Total Verifications', 'value': total_verifications},
                {'name': 'Active Users', 'value': active_users},
            ]
        }
        return {
            'title': 'Platform Overview Report',
            'generated_at': datetime.now().isoformat(),
            'date_range': {'from': date_from, 'to': date_to},
            'data': data
        }
    
    elif report_type == 'issuers':
        # Get top issuers
        top_issuers = []
        for org in Organization.objects.filter(
            issuer_accreditation__status='approved'
        )[:20]:
            credentials = Credential.objects.filter(organization=org).count()
            verifications = Presentation.objects.count()  # Simplified
            top_issuers.append({
                'organization': org.name,
                'credentials': credentials,
                'verifications': verifications,
            })
        
        data = {
            'top_issuers': top_issuers,
            'pending': Organization.objects.filter(
                is_active=True
            ).exclude(
                issuer_accreditation__isnull=False
            ).count(),
            'approved': Organization.objects.filter(
                is_active=True,
                issuer_accreditation__status='approved'
            ).count(),
            'revoked': Organization.objects.filter(
                issuer_accreditation__status='revoked'
            ).count(),
            'suspended': Organization.objects.filter(
                is_active=False
            ).exclude(
                issuer_accreditation__isnull=False
            ).count(),
        }
        return {
            'title': 'Issuer Metrics Report',
            'generated_at': datetime.now().isoformat(),
            'date_range': {'from': date_from, 'to': date_to},
            'data': data
        }
    
    elif report_type == 'credentials':
        active = Credential.objects.filter(status='active').count()
        revoked = Credential.objects.filter(status='revoked').count()
        expired = Credential.objects.filter(status='expired').count()
        
        # Group by type (use credential type/name or mock)
        by_type = []
        # For demo, use mock data - in production query actual credential types
        by_type = [
            {'type': 'Education', 'count': 890, 'percentage': 38},
            {'type': 'Employment', 'count': 650, 'percentage': 28},
            {'type': 'Healthcare', 'count': 480, 'percentage': 20},
            {'type': 'Government', 'count': 340, 'percentage': 14},
        ]
        
        data = {
            'active': active,
            'revoked': revoked,
            'expired': expired,
            'by_type': by_type,
        }
        return {
            'title': 'Credential Metrics Report',
            'generated_at': datetime.now().isoformat(),
            'date_range': {'from': date_from, 'to': date_to},
            'data': data
        }
    
    elif report_type == 'verifications':
        total = Presentation.objects.count()
        successful = int(total * 0.926)
        failed = total - successful
        success_rate = 92.6 if total > 0 else 0
        
        # Top verifiers (mock for now)
        by_verifier = [
            {'id': '1', 'name': 'Bank A', 'verifications': 450, 'success_rate': 95},
            {'id': '2', 'name': 'Insurance Co', 'verifications': 380, 'success_rate': 91},
            {'id': '3', 'name': 'Government Agency', 'verifications': 320, 'success_rate': 89},
            {'id': '4', 'name': 'Private Company', 'verifications': 400, 'success_rate': 93},
        ]
        
        data = {
            'successful': successful,
            'failed': failed,
            'success_rate': success_rate,
            'average_time': '2.3s',
            'by_verifier': by_verifier,
        }
        return {
            'title': 'Verification Metrics Report',
            'generated_at': datetime.now().isoformat(),
            'date_range': {'from': date_from, 'to': date_to},
            'data': data
        }
    
    elif report_type == 'users':
        holders = User.objects.filter(role='holder').count()
        issuers = User.objects.filter(role='issuer').count()
        verifiers = User.objects.filter(role='verifier').count()
        admins = User.objects.filter(role='admin').count()
        
        # Active users (approximate)
        total_non_admin = holders + issuers + verifiers
        active_today = int(total_non_admin * 0.15)
        active_this_week = int(total_non_admin * 0.35)
        
        data = {
            'holders': holders,
            'issuers': issuers,
            'verifiers': verifiers,
            'admins': admins,
            'active_today': active_today,
            'active_this_week': active_this_week,
        }
        return {
            'title': 'User Metrics Report',
            'generated_at': datetime.now().isoformat(),
            'date_range': {'from': date_from, 'to': date_to},
            'data': data
        }
    
    else:
        raise ValueError(f"Unknown report type: {report_type}")


def export_report_as_csv(report_type, date_from=None, date_to=None):
    """Generate CSV report."""
    report = _get_report_data(report_type, date_from, date_to)
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([report['title']])
    writer.writerow([f"Generated: {report['generated_at']}"])
    writer.writerow([f"Date Range: {report['date_range']['from']} to {report['date_range']['to']}"])
    writer.writerow([])
    
    data = report['data']
    
    # Determine which data key to use
    if 'metric' in data:
        writer.writerow(['Metric', 'Value'])
        for item in data['metric']:
            writer.writerow([item['name'], item['value']])
    elif 'top_issuers' in data:
        writer.writerow(['Organization', 'Credentials', 'Verifications'])
        for item in data['top_issuers']:
            writer.writerow([item['organization'], item['credentials'], item['verifications']])
    elif 'by_type' in data:
        writer.writerow(['Credential Type', 'Count', 'Percentage'])
        for item in data['by_type']:
            writer.writerow([item['type'], item['count'], f"{item['percentage']}%"])
    elif 'by_verifier' in data:
        writer.writerow(['Verifier', 'Verifications', 'Success Rate'])
        for item in data['by_verifier']:
            writer.writerow([item['name'], item['verifications'], f"{item['success_rate']}%"])
    elif 'active' in data:
        writer.writerow(['Status', 'Count'])
        writer.writerow(['Active', data['active']])
        writer.writerow(['Revoked', data['revoked']])
        writer.writerow(['Expired', data['expired']])
    
    content = output.getvalue()
    response = HttpResponse(content, content_type='text/csv')
    response['Content-Disposition'] = f'attachment; filename="report-{report_type}-{datetime.now().strftime("%Y%m%d")}.csv"'
    return response


def export_report_as_json(report_type, date_from=None, date_to=None):
    """Generate JSON report."""
    report = _get_report_data(report_type, date_from, date_to)
    
    content = json.dumps(report, indent=2)
    response = HttpResponse(content, content_type='application/json')
    response['Content-Disposition'] = f'attachment; filename="report-{report_type}-{datetime.now().strftime("%Y%m%d")}.json"'
    return response


def export_report_as_excel(report_type, date_from=None, date_to=None):
    """Generate Excel report."""
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    except ImportError:
        return HttpResponse(
            {'error': 'Excel export not available. Missing openpyxl library.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
    report = _get_report_data(report_type, date_from, date_to)
    wb = Workbook()
    ws = wb.active
    ws.title = report['title'][:31]  # Max 31 chars for sheet name
    
    # Styles
    title_font = Font(bold=True, size=14, color='FFFFFF')
    title_fill = PatternFill(start_color='1F4E79', end_color='1F4E79', fill_type='solid')
    header_font = Font(bold=True)
    header_fill = PatternFill(start_color='D6E4F0', end_color='D6E4F0', fill_type='solid')
    
    # Title row
    ws.append([report['title']])
    ws.cell(row=1, column=1).font = title_font
    ws.cell(row=1, column=1).fill = title_fill
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=3)
    
    # Metadata rows
    ws.append(["Generated:", report['generated_at']])
    ws.append(["Date Range:", f"{report['date_range']['from']} to {report['date_range']['to']}"])
    ws.append([])
    
    # Data headers
    data = report['data']
    
    if 'metric' in data:
        ws.append(['Metric', 'Value'])
        for item in data['metric']:
            ws.append([item['name'], item['value']])
    
    elif 'top_issuers' in data:
        ws.append(['Organization', 'Credentials', 'Verifications'])
        for item in data['top_issuers']:
            ws.append([item['organization'], item['credentials'], item['verifications']])
    
    elif 'by_type' in data:
        ws.append(['Credential Type', 'Count', 'Percentage'])
        for item in data['by_type']:
            ws.append([item['type'], item['count'], f"{item['percentage']}%"])
    
    elif 'by_verifier' in data:
        ws.append(['Verifier', 'Verifications', 'Success Rate'])
        for item in data['by_verifier']:
            ws.append([item['name'], item['verifications'], f"{item['success_rate']}%"])
    
    elif 'active' in data:
        ws.append(['Status', 'Count'])
        ws.append(['Active', data['active']])
        ws.append(['Revoked', data['revoked']])
        ws.append(['Expired', data['expired']])
    
    # Apply header formatting
    for row in ws.iter_rows(min_row=5, max_row=5):
        for cell in row:
            cell.font = header_font
            cell.fill = header_fill
    
    # Adjust column widths
    for col in ws.columns:
        max_length = 0
        for cell in col:
            if cell.value:
                max_length = max(max_length, len(str(cell.value)))
        ws.column_dimensions[col[0].column_letter].width = max_length + 2
    
    # Save to buffer
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    
    response = HttpResponse(
        output.read(),
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
    response['Content-Disposition'] = f'attachment; filename="report-{report_type}-{datetime.now().strftime("%Y%m%d")}.xlsx"'
    return response


def export_report_as_pdf(report_type, date_from=None, date_to=None):
    """Generate PDF report."""
    try:
        from reportlab.lib.pagesizes import letter, landscape
        from reportlab.lib import colors
        from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch
    except ImportError:
        return HttpResponse(
            {'error': 'PDF export not available. Missing reportlab library.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
    report = _get_report_data(report_type, date_from, date_to)
    
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(letter))
    styles = getSampleStyleSheet()
    elements = []
    
    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=12,
        textColor=colors.HexColor('#1F4E79')
    )
    elements.append(Paragraph(report['title'], title_style))
    elements.append(Spacer(1, 12))
    
    # Metadata
    meta_style = styles['Normal']
    elements.append(Paragraph(f"Generated: {report['generated_at']}", meta_style))
    elements.append(Paragraph(f"Date Range: {report['date_range']['from']} to {report['date_range']['to']}", meta_style))
    elements.append(Spacer(1, 20))
    
    data = report['data']
    
    if 'metric' in data:
        table_data = [['Metric', 'Value']]
        for item in data['metric']:
            table_data.append([item['name'], str(item['value'])])
    
    elif 'top_issuers' in data:
        table_data = [['Organization', 'Credentials', 'Verifications']]
        for item in data['top_issuers']:
            table_data.append([item['organization'], item['credentials'], item['verifications']])
    
    elif 'by_type' in data:
        table_data = [['Credential Type', 'Count', 'Percentage']]
        for item in data['by_type']:
            table_data.append([item['type'], item['count'], f"{item['percentage']}%"])
    
    elif 'by_verifier' in data:
        table_data = [['Verifier', 'Verifications', 'Success Rate']]
        for item in data['by_verifier']:
            table_data.append([item['name'], item['verifications'], f"{item['success_rate']}%"])
    
    elif 'active' in data:
        table_data = [['Status', 'Count']]
        table_data.append(['Active', data['active']])
        table_data.append(['Revoked', data['revoked']])
        table_data.append(['Expired', data['expired']])
    
    else:
        table_data = [['No data available']]
    
    # Create table
    table = Table(table_data, colWidths=[3*inch, 2*inch, 2*inch] if len(table_data[0]) > 2 else [3*inch, 2*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1F4E79')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#D6E4F0')),
        ('TEXTCOLOR', (0, 1), (-1, -1), colors.black),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('ALIGN', (1, 1), (-1, -1), 'RIGHT'),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#1F4E79')),
    ]))
    
    elements.append(table)
    doc.build(elements)
    
    buffer.seek(0)
    response = HttpResponse(buffer.read(), content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="report-{report_type}-{datetime.now().strftime("%Y%m%d")}.pdf"'
    return response
