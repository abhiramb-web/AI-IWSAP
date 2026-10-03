import re

import requests

from models.finding import Finding


def check_technology(target_url: str) -> list[Finding]:
    findings = []

    try:
        response = requests.get(
            target_url,
            timeout=10,
            allow_redirects=True
        )

        headers = response.headers
        html = response.text

        detected = []

        # Server header
        server = headers.get("Server")

        if server:
            detected.append(
                (
                    "Server",
                    server,
                    f"Server header: {server}"
                )
            )

        # X-Powered-By header
        powered_by = headers.get("X-Powered-By")

        if powered_by:
            detected.append(
                (
                    "X-Powered-By",
                    powered_by,
                    f"X-Powered-By header: {powered_by}"
                )
            )

        # Generator meta tag
        generator_match = re.search(
            r'<meta[^>]+name=["\']generator["\'][^>]+content=["\']([^"\']+)',
            html,
            re.IGNORECASE
        )

        if generator_match:
            generator = generator_match.group(1)

            detected.append(
                (
                    "Generator",
                    generator,
                    f"HTML generator meta tag: {generator}"
                )
            )

        if detected:
            for index, (technology_type, value, evidence) in enumerate(
                detected,
                start=1
            ):
                findings.append(
                    Finding(
                        id=f"TECH-INFO-{index:03d}",
                        module="Technology Detection",
                        title=f"Technology fingerprint observed: {technology_type}",
                        severity="Informational",
                        description=(
                            "A technology-related fingerprint was observed "
                            "in the target's HTTP response."
                        ),
                        evidence=evidence,
                        impact=(
                            "Technology information may help identify "
                            "components used by the target application."
                        ),
                        recommendation=(
                            "Review exposed technology information and "
                            "minimize unnecessary version disclosure where "
                            "appropriate."
                        )
                    )
                )
        else:
            findings.append(
                Finding(
                    id="TECH-INFO-001",
                    module="Technology Detection",
                    title="No common technology fingerprints observed",
                    severity="Informational",
                    description=(
                        "No technology fingerprints were identified from "
                        "the inspected HTTP headers or generator metadata."
                    ),
                    evidence=(
                        "Server, X-Powered-By, and generator metadata "
                        "did not provide identifiable technology information."
                    ),
                    impact=(
                        "No direct security impact. Technology identification "
                        "may require additional fingerprinting techniques."
                    ),
                    recommendation=(
                        "Use additional authorized fingerprinting methods "
                        "when deeper technology identification is required."
                    )
                )
            )

    except requests.RequestException as error:
        findings.append(
            Finding(
                id="TECH-ERR-001",
                module="Technology Detection",
                title="Technology detection could not be completed",
                severity="Informational",
                description=(
                    "The target could not be successfully inspected "
                    "for technology fingerprints."
                ),
                evidence=str(error),
                impact=(
                    "Technology information could not be assessed."
                ),
                recommendation=(
                    "Verify that the target is reachable and retry "
                    "the assessment."
                )
            )
        )

    return findings