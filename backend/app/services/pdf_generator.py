import io
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_pwd_work_order_pdf(work_order: dict, defect: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=20,
        alignment=1, # Center
        textColor=colors.HexColor('#0f172a')
    )
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        alignment=1,
        textColor=colors.HexColor('#475569')
    )
    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=colors.HexColor('#0284c7')
    )
    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#1e293b')
    )
    urgent_style = ParagraphStyle(
        'Urgent',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#dc2626')
    )

    story = []

    # Header
    story.append(Paragraph("GOVERNMENT OF NCT OF DELHI — PUBLIC WORKS DEPARTMENT", title_style))
    story.append(Paragraph("INTEGRATED URBAN ROAD ASSET MANAGEMENT SYSTEM (NAGARNETRA ICCC ENGINE)", subtitle_style))
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#0284c7'), spaceAfter=12))

    # Meta Table
    wo_no = work_order.get("work_order_no", "WO-PWD-2026-TEMP")
    issue_date = str(work_order.get("issued_date", ""))[:16]
    sla_time = str(work_order.get("sla_deadline", ""))[:16]

    meta_data = [
        [
            Paragraph(f"<b>WORK ORDER REF:</b> {wo_no}", body_style),
            Paragraph(f"<b>PRIORITY:</b> <font color='#dc2626'><b>CRITICAL / SLA 48H</b></font>", body_style)
        ],
        [
            Paragraph(f"<b>Date of Issue:</b> {issue_date}", body_style),
            Paragraph(f"<b>Mandatory Closure SLA:</b> {sla_time}", urgent_style)
        ],
        [
            Paragraph(f"<b>Issuing Authority:</b> {work_order.get('department', 'PWD South Zone')}", body_style),
            Paragraph(f"<b>Verification Mode:</b> NagarNetra AI Repeat-Pass Bus Camera", body_style)
        ]
    ]
    t_meta = Table(meta_data, colWidths=[270, 270])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f8fafc')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#cbd5e1')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e2e8f0')),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 14))

    # Section 1: Defect Intelligence
    story.append(Paragraph("1. EDGE-AI DETECTED DEFECT GEOSPATIAL INTELLIGENCE", heading_style))
    story.append(Spacer(1, 6))

    defect_data = [
        ["Attribute", "Specification / Metric", "Attribute", "Specification / Metric"],
        ["Defect ID", defect.get("id", "N/A"), "Defect Category", defect.get("category", "POTHOLE")],
        ["Road Location", defect.get("address", "Ring Road, Delhi"), "Ward / Division", defect.get("ward", "Ward 4")],
        ["Coordinates", f"Lat: {defect.get('latitude', 0):.5f}, Lng: {defect.get('longitude', 0):.5f}", "AI Detection Model", "YOLOv11n + ByteTrack (Edge Orin)"],
        ["AI Confidence", f"{float(defect.get('confidence', 0.95))*100:.1f}%", "Fleet Sighting Passes", f"{defect.get('passes_count', 1)} Passes by DTC Fleet"],
        ["Est. Defect Depth", f"{defect.get('depth_cm', 0.0)} cm", "Damage Area", f"{defect.get('area_sqm', 0.0)} m²"]
    ]
    t_defect = Table(defect_data, colWidths=[120, 150, 120, 150])
    t_defect.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#0284c7')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 8.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
        ('BACKGROUND', (0,1), (-1,-1), colors.HexColor('#ffffff')),
    ]))
    story.append(t_defect)
    story.append(Spacer(1, 14))

    # Section 2: Contractor Assignment & Cost Schedule
    story.append(Paragraph("2. CONTRACTOR ALLOCATION & CPWD SCHEDULE OF RATES", heading_style))
    story.append(Spacer(1, 6))

    contractor_data = [
        ["Contractor Name", work_order.get("assigned_contractor", "L&T Urban Infra Works")],
        ["Supervising Engineer", f"{work_order.get('contact_person', 'Er. Rajesh K. Sharma')} ({work_order.get('phone', '+91 98101 23456')})"],
        ["Scope of Work", work_order.get("repair_notes", "Bituminous DBM filling, tack coat, and hot-mix compaction")],
        ["Estimated Cost (CPWD Schedule)", f"INR Rs. {work_order.get('estimated_cost_inr', 3500):,} /- (Rupees Three Thousand Five Hundred Only)"]
    ]
    t_contractor = Table(contractor_data, colWidths=[180, 360])
    t_contractor.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#94a3b8')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e2e8f0')),
        ('BACKGROUND', (0,0), (0,-1), colors.HexColor('#f1f5f9')),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_contractor)
    story.append(Spacer(1, 14))

    # Section 3: Automated Verification Clause
    story.append(Paragraph("3. MANDATORY NAGARNETRA CLOSED-LOOP VERIFICATION PROTOCOL", heading_style))
    story.append(Spacer(1, 6))
    notice_text = (
        "<b>Notice to Contractor:</b> Upon completion of repair works, this site will NOT require manual inspection. "
        "The municipal public bus fleet equipped with NagarNetra edge cameras will re-scan these exact geo-coordinates "
        "on regular scheduled routes. The invoice payment will ONLY be certified and disbursed once the NagarNetra AI model "
        "confirms defect elimination (Smooth surface index ΔZ &lt; 0.05g, Defect Conf = 0%)."
    )
    story.append(Paragraph(notice_text, body_style))
    story.append(Spacer(1, 24))

    # Signatures
    sig_data = [
        [
            Paragraph("______________________________<br/><b>Field Executive Engineer</b><br/>Public Works Department", body_style),
            Paragraph("______________________________<br/><b>Empanelled Contractor Seal</b><br/>Authorized Signatory", body_style),
            Paragraph("[ DIGITAL QR VERIFIED ]<br/><b>NAGARNETRA ICCC</b><br/>Govt. of NCT of Delhi", body_style)
        ]
    ]
    t_sig = Table(sig_data, colWidths=[180, 180, 180])
    t_sig.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_sig)

    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
