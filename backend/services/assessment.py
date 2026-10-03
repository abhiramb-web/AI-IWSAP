from modules.headers import check_headers
from modules.tls import check_tls
from modules.cookies import check_cookies
from modules.methods import check_methods
from modules.dns import check_dns
from modules.technology import check_technology
from modules.robots import check_robots
from modules.sitemap import check_sitemap
from services.risk_engine import calculate_risk


def run_assessment(target_url: str) -> dict:
    findings = []

    # Module 1: HTTP Security Headers
    findings.extend(check_headers(target_url))

    # Module 2: SSL/TLS
    findings.extend(check_tls(target_url))

    # Module 3: Cookie Security
    findings.extend(check_cookies(target_url))

    # Module 4: HTTP Methods
    findings.extend(check_methods(target_url))

    # Module 5: DNS
    findings.extend(check_dns(target_url))

    # Module 6: Technology Detection
    findings.extend(check_technology(target_url))

    # Module 7: robots.txt
    findings.extend(check_robots(target_url))

    # Module 8: sitemap.xml
    findings.extend(check_sitemap(target_url))

    # Risk calculation
    risk = calculate_risk(findings)

    return {
        "target_url": target_url,
        "status": "completed",
        "security_score": risk["score"],
        "risk_level": risk["risk_level"],
        "finding_counts": risk["finding_counts"],
        "total_findings": risk["total_findings"],
        "findings": [
            finding.model_dump()
            for finding in findings
        ]
    }