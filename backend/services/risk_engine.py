from collections import Counter

from models.finding import Finding


# Project-defined severity penalties.
SEVERITY_PENALTIES = {
    "Critical": 30,
    "High": 20,
    "Medium": 8,
    "Low": 3,
    "Informational": 0,
}


def calculate_risk(findings: list[Finding]) -> dict:
    # Count findings by severity.
    counts = Counter(
        finding.severity
        for finding in findings
    )

    # Calculate total penalty.
    total_penalty = sum(
        SEVERITY_PENALTIES.get(finding.severity, 0)
        for finding in findings
    )

    # Project-defined security score.
    score = max(0, min(100, 100 - total_penalty))

    # Determine risk level from the score.
    if score >= 90:
        risk_level = "Low"
    elif score >= 70:
        risk_level = "Moderate"
    elif score >= 40:
        risk_level = "High"
    else:
        risk_level = "Critical"

    return {
        "score": score,
        "risk_level": risk_level,
        "finding_counts": {
            "Critical": counts.get("Critical", 0),
            "High": counts.get("High", 0),
            "Medium": counts.get("Medium", 0),
            "Low": counts.get("Low", 0),
            "Informational": counts.get("Informational", 0),
        },
        "total_findings": len(findings),
    }