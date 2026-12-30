from io import BytesIO
from xml.sax.saxutils import escape
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
    KeepTogether,
)


# ---------------------------------------------------------
# REPORT THEME
# ---------------------------------------------------------

NAVY = colors.HexColor("#172554")
BLUE = colors.HexColor("#4F46E5")
LIGHT_BLUE = colors.HexColor("#EEF2FF")
DARK = colors.HexColor("#1E293B")
GREY = colors.HexColor("#64748B")
LIGHT_GREY = colors.HexColor("#F1F5F9")
GREEN = colors.HexColor("#15803D")
ORANGE = colors.HexColor("#C2410C")
RED = colors.HexColor("#B91C1C")
BORDER = colors.HexColor("#CBD5E1")


def safe_text(value):
    """Escape text before inserting it into a ReportLab paragraph."""
    if value is None:
        return "Not available"
    return escape(str(value))


def severity_color(severity):
    """Return a display color for a finding severity."""
    severity = str(severity or "").lower()

    if severity == "critical":
        return colors.HexColor("#991B1B")
    if severity == "high":
        return RED
    if severity in {"moderate", "medium"}:
        return ORANGE
    if severity == "low":
        return GREEN

    return GREY


def build_styles():
    """Create compact, consistent styles for the PDF report."""

    styles = getSampleStyleSheet()

    styles.add(ParagraphStyle(
        name="ReportTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=21,
        leading=24,
        textColor=NAVY,
        alignment=TA_CENTER,
        spaceAfter=5,
    ))

    styles.add(ParagraphStyle(
        name="Subtitle",
        parent=styles["Normal"],
        fontSize=9,
        leading=12,
        textColor=GREY,
        alignment=TA_CENTER,
    ))

    styles.add(ParagraphStyle(
        name="SectionHeading",
        parent=styles["Heading2"],
        fontSize=12,
        leading=14,
        textColor=NAVY,
        spaceBefore=7,
        spaceAfter=4,
        keepWithNext=True,
    ))

    styles.add(ParagraphStyle(
        name="BodyTextCustom",
        parent=styles["BodyText"],
        fontSize=8.5,
        leading=11,
        textColor=DARK,
        spaceAfter=2.5,
        alignment=TA_LEFT,
    ))

    styles.add(ParagraphStyle(
        name="SmallText",
        parent=styles["Normal"],
        fontSize=7.5,
        leading=9,
        textColor=GREY,
    ))

    styles.add(ParagraphStyle(
        name="FindingTitle",
        parent=styles["Normal"],
        fontSize=9.5,
        leading=12,
        textColor=NAVY,
        fontName="Helvetica-Bold",
        spaceAfter=1,
    ))

    styles.add(ParagraphStyle(
        name="DisclaimerText",
        parent=styles["Normal"],
        fontSize=7.5,
        leading=9.5,
        textColor=DARK,
    ))

    return styles


def add_page_number(canvas, document):
    """Draw a consistent footer and page number on every page."""

    canvas.saveState()

    width, height = A4

    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.5)

    canvas.line(
        18 * mm,
        15 * mm,
        width - 18 * mm,
        15 * mm,
    )

    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(GREY)

    canvas.drawString(
        18 * mm,
        10 * mm,
        "AI-IWSAP | Website Security Assessment",
    )

    canvas.drawRightString(
        width - 18 * mm,
        10 * mm,
        f"Page {document.page}",
    )

    canvas.restoreState()


def generate_scan_pdf(scan_data: dict) -> bytes:
    """
    Generate a compact, downloadable PDF from saved assessment data.

    Args:
        scan_data: Dictionary containing scan details, findings,
                   and assessment module results.

    Returns:
        PDF document as bytes.
    """

    buffer = BytesIO()
    styles = build_styles()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=13 * mm,
        bottomMargin=20 * mm,
        title="AI-IWSAP Security Assessment Report",
        author="AI-IWSAP",
    )

    story = []

    target_url = scan_data.get("target_url", "Unknown")
    scan_id = (
        scan_data.get("display_scan_number")
        or scan_data.get("scan_id", "Unknown")
        )
    display_scan_number = scan_data.get("display_scan_number", scan_id)
    status = scan_data.get("status", "Unknown")
    score = scan_data.get("security_score")
    risk = scan_data.get("risk_level") or "Unknown"
    findings = scan_data.get("findings", [])
    modules = scan_data.get("module_results", [])
    created_at = scan_data.get("created_at")

    security_findings = [
        finding for finding in findings
        if str(finding.get("severity", "")).lower()
        in {"critical", "high", "moderate", "medium", "low"}
    ]

    informational_findings = [
        finding for finding in findings
        if str(finding.get("severity", "")).lower()
        == "informational"
    ]

    # -------------------------------------------------
    # REPORT HEADER
    # -------------------------------------------------

    story.append(Spacer(1, 3 * mm))

    story.append(Paragraph(
        "AI-IWSAP",
        ParagraphStyle(
            "Brand",
            parent=styles["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=14,
            leading=16,
            textColor=BLUE,
            alignment=TA_CENTER,
            spaceAfter=2,
        ),
    ))

    story.append(Paragraph(
        "WEBSITE SECURITY ASSESSMENT REPORT",
        styles["ReportTitle"],
    ))

    story.append(Paragraph(
        "Detect. Understand. Secure.",
        styles["Subtitle"],
    ))

    story.append(Spacer(1, 4 * mm))

    story.append(HRFlowable(
        width="100%",
        thickness=1,
        color=BLUE,
    ))

    story.append(Spacer(1, 3 * mm))

    # -------------------------------------------------
    # 1. ASSESSMENT INFORMATION
    # -------------------------------------------------

    story.append(Paragraph(
        "1. ASSESSMENT INFORMATION",
        styles["SectionHeading"],
    ))

    assessment_date = (
        created_at
        if created_at
        else datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )

    scan_information = [
        ["Assessment Number", safe_text(scan_id)],
        ["Target Website", safe_text(target_url)],
        ["Assessment Status", safe_text(status)],
        [
            "Security Score",
            f"{safe_text(score)}/100"
            if score is not None
            else "Not available",
        ],
        ["Overall Risk Level", safe_text(risk)],
        ["Assessment Date", safe_text(assessment_date)],
    ]

    info_table = Table(
        scan_information,
        colWidths=[42 * mm, 125 * mm],
    )

    info_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), LIGHT_BLUE),
        ("TEXTCOLOR", (0, 0), (0, -1), NAVY),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.5),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))

    story.append(info_table)

    # -------------------------------------------------
    # 2. EXECUTIVE SUMMARY
    # -------------------------------------------------

    story.append(Paragraph(
        "2. EXECUTIVE SUMMARY",
        styles["SectionHeading"],
    ))

    summary = (
        f"The assessment of <b>{safe_text(target_url)}</b> "
        f"completed with a recorded security score of "
        f"<b>{safe_text(score)}</b> and an overall risk level "
        f"of <b>{safe_text(risk)}</b>. "
        f"A total of {len(findings)} finding(s) were recorded, "
        f"including {len(security_findings)} findings with "
        f"recognized security severity levels and "
        f"{len(informational_findings)} informational observations."
    )

    story.append(Paragraph(
        summary,
        styles["BodyTextCustom"],
    ))

    # -------------------------------------------------
    # 3. KEY SECURITY FINDINGS
    # -------------------------------------------------

    story.append(Paragraph(
        "3. KEY SECURITY FINDINGS",
        styles["SectionHeading"],
    ))

    if security_findings:

        for finding in security_findings:

            severity = finding.get("severity", "Unknown")

            title = safe_text(
                finding.get("title", "Untitled finding")
            )

            finding_content = [
                Paragraph(
                    title,
                    styles["FindingTitle"],
                ),

                Paragraph(
                    f"<b>Severity:</b> "
                    f"<font color='{severity_color(severity).hexval()}'>"
                    f"{safe_text(severity)}</font>",
                    styles["BodyTextCustom"],
                ),
            ]

            for label, key in [
                ("Module", "module"),
                ("Description", "description"),
                ("Evidence", "evidence"),
                ("Impact", "impact"),
                ("Recommendation", "recommendation"),
            ]:

                value = finding.get(key)

                if value:

                    finding_content.append(
                        Paragraph(
                            f"<b>{label}:</b> {safe_text(value)}",
                            styles["BodyTextCustom"],
                        )
                    )

            story.append(
                KeepTogether(finding_content)
            )

            story.append(
                Spacer(1, 2 * mm)
            )

    else:

        story.append(Paragraph(
            "No findings with recognized security severity levels "
            "were recorded.",
            styles["BodyTextCustom"],
        ))

    # -------------------------------------------------
    # 4. INFORMATIONAL OBSERVATIONS
    # -------------------------------------------------

    story.append(Paragraph(
        "4. INFORMATIONAL OBSERVATIONS",
        styles["SectionHeading"],
    ))

    if informational_findings:

        for finding in informational_findings:

            story.append(Paragraph(
                f"- {safe_text(finding.get('title', 'Observation'))}",
                styles["BodyTextCustom"],
            ))

    else:

        story.append(Paragraph(
            "No informational findings were recorded.",
            styles["BodyTextCustom"],
        ))

    # -------------------------------------------------
    # 5. ASSESSMENT MODULE STATUS
    # -------------------------------------------------

    story.append(Paragraph(
        "5. ASSESSMENT MODULE STATUS",
        styles["SectionHeading"],
    ))

    if modules:

        module_rows = [
            ["Module", "Status", "Findings"]
        ]

        for module in modules:

            module_rows.append([
                safe_text(module.get("module")),
                safe_text(module.get("status")),
                str(module.get("findings_count", 0)),
            ])

        module_table = Table(
            module_rows,
            colWidths=[
                75 * mm,
                55 * mm,
                37 * mm,
            ],
            repeatRows=1,
        )

        module_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), NAVY),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 7.5),
            ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [
                colors.white,
                LIGHT_GREY,
            ]),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))

        story.append(module_table)

    else:

        story.append(Paragraph(
            "Module status information is unavailable.",
            styles["BodyTextCustom"],
        ))

    # -------------------------------------------------
    # 6. FINAL RECOMMENDATION
    # -------------------------------------------------

    story.append(Paragraph(
        "6. FINAL RECOMMENDATION",
        styles["SectionHeading"],
    ))

    if security_findings:

        story.append(Paragraph(
            "Review the recorded security findings and implement "
            "their corresponding remediation recommendations.",
            styles["BodyTextCustom"],
        ))

    else:

        story.append(Paragraph(
            "No findings with recognized security severity levels "
            "were recorded. Continue periodic security assessments.",
            styles["BodyTextCustom"],
        ))

    story.append(Paragraph(
        "Repeat unsuccessful assessment modules where applicable "
        "and continue monitoring the website's security configuration.",
        styles["BodyTextCustom"],
    ))

    # -------------------------------------------------
    # DISCLAIMER
    # -------------------------------------------------

    story.append(Spacer(1, 2 * mm))

    disclaimer = Table(
        [[
            Paragraph(
                "<b>DISCLAIMER</b><br/>"
                "This report reflects the assessment data available "
                "at the time of scanning. It does not guarantee that "
                "the assessed website is completely secure.",
                styles["DisclaimerText"],
            )
        ]],
        colWidths=[167 * mm],
    )

    disclaimer.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BLUE),
        ("BOX", (0, 0), (-1, -1), 0.6, BLUE),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))

    story.append(disclaimer)

    # -------------------------------------------------
    # BUILD PDF
    # -------------------------------------------------

    doc.build(
        story,
        onFirstPage=add_page_number,
        onLaterPages=add_page_number,
    )

    buffer.seek(0)

    return buffer.getvalue()
