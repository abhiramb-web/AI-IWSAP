import requests
from models.finding import Finding


def check_headers(target_url: str) -> list[Finding]:
    findings = []

    try:
        response = requests.get(
            target_url,
            timeout=10,
            allow_redirects=True
        )

        headers = {
            key.lower(): value.strip()
            for key, value in response.headers.items()
        }

        # 1. Content-Security-Policy
        csp = headers.get("content-security-policy")

        if not csp:
            findings.append(
                Finding(
                    id="HDR-001",
                    module="HTTP Security Headers",
                    title="Missing Content-Security-Policy",
                    severity="Medium",
                    description=(
                        "The Content-Security-Policy security header "
                        "was not present in the HTTP response."
                    ),
                    evidence="Content-Security-Policy: not present",
                    impact=(
                        "The absence of a Content-Security-Policy may "
                        "increase exposure to certain client-side attacks."
                    ),
                    recommendation=(
                        "Define an appropriate Content-Security-Policy "
                        "for the application."
                    )
                )
            )

        # 2. Strict-Transport-Security
        hsts = headers.get("strict-transport-security")

        if target_url.lower().startswith("https://") and not hsts:
            findings.append(
                Finding(
                    id="HDR-002",
                    module="HTTP Security Headers",
                    title="Missing Strict-Transport-Security",
                    severity="Medium",
                    description=(
                        "The Strict-Transport-Security security header "
                        "was not present in the HTTPS response."
                    ),
                    evidence="Strict-Transport-Security: not present",
                    impact=(
                        "Without HSTS, browsers may continue to permit "
                        "insecure HTTP connections."
                    ),
                    recommendation=(
                        "Enable Strict-Transport-Security when the "
                        "application is served exclusively over HTTPS."
                    )
                )
            )

        # 3. X-Content-Type-Options
        x_content_type = headers.get("x-content-type-options")

        if not x_content_type:
            findings.append(
                Finding(
                    id="HDR-003",
                    module="HTTP Security Headers",
                    title="Missing X-Content-Type-Options",
                    severity="Low",
                    description=(
                        "The X-Content-Type-Options security header "
                        "was not present in the HTTP response."
                    ),
                    evidence="X-Content-Type-Options: not present",
                    impact=(
                        "The browser may perform MIME-type sniffing "
                        "when this protection is absent."
                    ),
                    recommendation=(
                        "Set X-Content-Type-Options to 'nosniff'."
                    )
                )
            )

        elif x_content_type.lower() != "nosniff":
            findings.append(
                Finding(
                    id="HDR-003-W",
                    module="HTTP Security Headers",
                    title="Weak X-Content-Type-Options",
                    severity="Low",
                    description=(
                        "X-Content-Type-Options is present but does "
                        "not use the recommended 'nosniff' value."
                    ),
                    evidence=f"X-Content-Type-Options: {x_content_type}",
                    impact=(
                        "An unexpected value may not provide the "
                        "intended MIME-sniffing protection."
                    ),
                    recommendation=(
                        "Set X-Content-Type-Options to 'nosniff'."
                    )
                )
            )

        # 4. X-Frame-Options
        x_frame = headers.get("x-frame-options")

        if not x_frame:
            findings.append(
                Finding(
                    id="HDR-004",
                    module="HTTP Security Headers",
                    title="Missing X-Frame-Options",
                    severity="Medium",
                    description=(
                        "The X-Frame-Options security header "
                        "was not present in the HTTP response."
                    ),
                    evidence="X-Frame-Options: not present",
                    impact=(
                        "The absence of a framing policy may increase "
                        "exposure to clickjacking-related attacks."
                    ),
                    recommendation=(
                        "Configure X-Frame-Options or an appropriate "
                        "frame-ancestors policy."
                    )
                )
            )

        # 5. Referrer-Policy
        referrer = headers.get("referrer-policy")

        if not referrer:
            findings.append(
                Finding(
                    id="HDR-005",
                    module="HTTP Security Headers",
                    title="Missing Referrer-Policy",
                    severity="Low",
                    description=(
                        "The Referrer-Policy security header "
                        "was not present in the HTTP response."
                    ),
                    evidence="Referrer-Policy: not present",
                    impact=(
                        "Without an explicit Referrer-Policy, more "
                        "referrer information may be exposed than intended."
                    ),
                    recommendation=(
                        "Configure an appropriate Referrer-Policy."
                    )
                )
            )

        # 6. Permissions-Policy
        permissions = headers.get("permissions-policy")

        if not permissions:
            findings.append(
                Finding(
                    id="HDR-006",
                    module="HTTP Security Headers",
                    title="Missing Permissions-Policy",
                    severity="Low",
                    description=(
                        "The Permissions-Policy security header "
                        "was not present in the HTTP response."
                    ),
                    evidence="Permissions-Policy: not present",
                    impact=(
                        "Without an explicit Permissions-Policy, "
                        "browser feature access is less restricted."
                    ),
                    recommendation=(
                        "Define a Permissions-Policy appropriate "
                        "for the application."
                    )
                )
            )

        return findings

    except requests.RequestException as error:
        return [
            Finding(
                id="HDR-ERR",
                module="HTTP Security Headers",
                title="Unable to assess HTTP security headers",
                severity="Informational",
                description=(
                    "The target could not be successfully requested."
                ),
                evidence=str(error),
                recommendation=(
                    "Verify that the target is reachable and try "
                    "the assessment again."
                )
            )
        ]