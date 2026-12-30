import logging

logger = logging.getLogger(__name__)


def build_security_report(scan_data: dict) -> str:

    target_url = scan_data.get("target_url", "Unknown")
    score = scan_data.get("security_score", "Not available")
    risk_level = scan_data.get("risk_level", "Unknown")
    status = scan_data.get("status", "Unknown")

    findings = scan_data.get("findings", [])
    modules = scan_data.get("module_results", [])

    # Separate security findings and informational observations
    security_findings = [
        finding for finding in findings
        if str(finding.get("severity", "")).lower()
        != "informational"
    ]

    informational_findings = [
        finding for finding in findings
        if str(finding.get("severity", "")).lower()
        == "informational"
    ]

    failed_modules = [
        module for module in modules
        if str(module.get("status", "")).lower()
        not in ("completed", "success", "passed")
    ]

    sections = []

    # 1. Executive Summary
    sections.append(
        "1. EXECUTIVE SUMMARY\n"
        f"Target: {target_url}\n"
        f"Assessment Status: {status}\n"
        f"Security Score: {score}\n"
        f"Overall Risk Level: {risk_level}\n"
        f"Total Findings: {len(findings)}\n"
        f"Security Findings: {len(security_findings)}\n"
        f"Informational Observations: {len(informational_findings)}"
    )

    # 2. Key Security Findings
    key_findings = ["2. KEY SECURITY FINDINGS"]

    key_findings.append("\nSecurity Findings:")

    if security_findings:
        for finding in security_findings:
            key_findings.append(
                f"- {finding.get('title', 'Untitled finding')} "
                f"({finding.get('severity', 'Unknown severity')})"
            )

            description = finding.get("description")
            if description:
                key_findings.append(f"  Description: {description}")
    else:
        key_findings.append("- No non-informational findings recorded.")

    key_findings.append("\nInformational Observations:")

    if informational_findings:
        for finding in informational_findings:
            key_findings.append(
                f"- {finding.get('title', 'Untitled observation')}"
            )
    else:
        key_findings.append("- No informational observations recorded.")

    sections.append("\n".join(key_findings))

    # 3. Risk Analysis
    risk_analysis = [
        "3. RISK ANALYSIS",
        f"The recorded security score is {score}.",
        f"The assessment reports an overall risk level of {risk_level}.",
        f"The assessment status is {status}.",
        f"{len(security_findings)} security findings and "
        f"{len(informational_findings)} informational observations "
        "were recorded."
    ]

    if failed_modules:
        risk_analysis.append(
            f"{len(failed_modules)} assessment module(s) "
            "did not report a successful completion."
        )
    else:
        risk_analysis.append(
            "No unsuccessful assessment modules were reported."
        )

    sections.append("\n".join(risk_analysis))

    # 4. Priority Levels
    priorities = ["4. PRIORITY LEVELS"]

    if security_findings:
        for finding in security_findings:
            priorities.append(
                f"- {finding.get('title', 'Untitled finding')}: "
                f"{finding.get('severity', 'Unknown severity')}"
            )
    else:
        priorities.append("- No security findings recorded.")

    if informational_findings:
        priorities.append(
            f"- Informational: {len(informational_findings)} "
            "observation(s) for routine review."
        )

    sections.append("\n".join(priorities))

    # 5. Remediation Plan
    remediation = ["5. REMEDIATION PLAN"]

    if security_findings:
        for finding in security_findings:
            recommendation = finding.get("recommendation")

            if recommendation:
                remediation.append(
                    f"- {finding.get('title', 'Finding')}: "
                    f"{recommendation}"
                )
            else:
                remediation.append(
                    f"- Review and address: "
                    f"{finding.get('title', 'Untitled finding')}."
                )
    else:
        remediation.append(
            "- No non-informational findings require remediation "
            "based on the recorded assessment."
        )

    sections.append("\n".join(remediation))

    # 6. Final Recommendation
    final_recommendation = [
        "6. FINAL RECOMMENDATION",
        f"Review the {len(security_findings)} recorded security "
        "finding(s) and follow their remediation recommendations.",
        "Continue periodic security assessments to monitor "
        "the website's security configuration."
    ]

    if failed_modules:
        final_recommendation.append(
            "Repeat unsuccessful assessment modules before "
            "treating the assessment as complete."
        )

    final_recommendation.append(
        "This report reflects the supplied assessment data "
        "and does not establish that the website is completely secure."
    )

    sections.append("\n".join(final_recommendation))

    logger.info(
        "Security report built for %s",
        target_url
    )

    return "\n\n".join(sections)