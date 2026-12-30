import logging

from models.finding import Finding
from services.risk_engine import calculate_risk

from modules.headers import check_headers
from modules.tls import check_tls
from modules.cookies import check_cookies
from modules.methods import check_methods
from modules.dns import check_dns
from modules.technology import check_technology
from modules.robots import check_robots
from modules.sitemap import check_sitemap


logger = logging.getLogger(__name__)

MODULE_ERROR_IDS = {
    "HDR-ERR",
    "TLS-ERR-001",
    "COOKIE-ERR-001",
    "METHOD-ERR-001",
    "DNS-ERR-001",
    "DNS-ERR-002",
    "DNS-ERR-003",
    "DNS-ERR-004",
    "TECH-ERR-001",
    "ROBOTS-ERR-001",
    "SITEMAP-ERR-001",
}

def run_assessment(target_url: str) -> dict:
    """
    Execute all eight assessment modules independently.

    Module errors are recorded without stopping the remaining checks.
    A module-specific error finding is retained but marks that
    module as failed.
    """

    assessment_modules = [
        ("HTTP Security Headers", check_headers),
        ("SSL/TLS", check_tls),
        ("Cookie Security", check_cookies),
        ("HTTP Methods", check_methods),
        ("DNS", check_dns),
        ("Technology Detection", check_technology),
        ("robots.txt", check_robots),
        ("sitemap.xml", check_sitemap),
    ]

    findings: list[Finding] = []
    module_results: list[dict] = []

    for module_name, check_function in assessment_modules:

        try:
            module_findings = check_function(target_url)

            if not isinstance(module_findings, list):
                raise TypeError(
                    f"{module_name} must return a list of Finding objects."
                )

            if not all(
                isinstance(finding, Finding)
                for finding in module_findings
            ):
                raise TypeError(
                    f"{module_name} returned an invalid finding."
                )

            # Preserve all findings, including error findings.
            findings.extend(module_findings)

            # Detect a failed technology detection request.
            module_error = next(
                (
                finding
                for finding in module_findings
                if finding.id in MODULE_ERROR_IDS
                ),
                None,
            )

            if module_error:
                module_results.append({
                    "module": module_name,
                    "status": "failed",
                    "findings_count": len(module_findings),
                    "error": module_error.description,
                })

                logger.warning(
                    "Assessment module could not complete: %s",
                    module_name,
                )

            else:
                module_results.append({
                    "module": module_name,
                    "status": "completed",
                    "findings_count": len(module_findings),
                    "error": None,
                })

        except Exception:
            logger.exception(
                "Assessment module failed: %s",
                module_name,
            )

            module_results.append({
                "module": module_name,
                "status": "failed",
                "findings_count": 0,
                "error": "The module could not complete successfully.",
            })

    # Count completed and failed modules.
    failed_modules = sum(
        result["status"] == "failed"
        for result in module_results
    )

    completed_modules = len(assessment_modules) - failed_modules

    # Calculate risk using all collected findings.
    risk = calculate_risk(findings)

    # Determine assessment status and score availability.
    if failed_modules == 0:

        assessment_status = "completed"
        score_status = "available"
        security_score = risk["score"]
        risk_level = risk["risk_level"]

    elif failed_modules == len(assessment_modules):

        assessment_status = "failed"
        score_status = "unavailable"
        security_score = None
        risk_level = None

    else:

        assessment_status = "partial"
        score_status = "incomplete_assessment"
        security_score = None
        risk_level = None

    return {
        "target_url": target_url,
        "status": assessment_status,
        "score_status": score_status,
        "security_score": security_score,
        "risk_level": risk_level,
        "finding_counts": risk["finding_counts"],
        "total_findings": risk["total_findings"],
        "modules_completed": completed_modules,
        "modules_failed": failed_modules,
        "module_results": module_results,
        "findings": [
            finding.model_dump()
            for finding in findings
        ],
    }
