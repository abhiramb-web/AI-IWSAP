import requests

from models.finding import Finding


def check_cookies(target_url: str) -> list[Finding]:
    findings = []

    try:
        response = requests.get(
            target_url,
            timeout=10,
            allow_redirects=True
        )

        # Get all Set-Cookie headers.
        cookies = response.raw.headers.get_all("Set-Cookie")

        if not cookies:
            return findings

        for index, cookie_header in enumerate(cookies, start=1):

            parts = [
                part.strip()
                for part in cookie_header.split(";")
            ]

            if not parts:
                continue

            cookie_name = parts[0].split("=", 1)[0].strip()

            attributes = {
                part.split("=", 1)[0].strip().lower()
                for part in parts[1:]
                if part.strip()
            }

            cookie_evidence = (
                f"Cookie {cookie_name}: {cookie_header}"
            )

            # Check Secure
            if "secure" not in attributes:
                findings.append(
                    Finding(
                        id=f"COOKIE-{index:03d}-SECURE",
                        module="Cookie Security",
                        title=(
                            f"Cookie '{cookie_name}' "
                            "missing Secure attribute"
                        ),
                        severity="Medium",
                        description=(
                            "The cookie was set without "
                            "the Secure attribute."
                        ),
                        evidence=cookie_evidence,
                        impact=(
                            "The cookie may be transmitted over "
                            "an unencrypted HTTP connection."
                        ),
                        recommendation=(
                            "Set the Secure attribute for cookies "
                            "that should only be transmitted over HTTPS."
                        )
                    )
                )

            # Check HttpOnly
            if "httponly" not in attributes:
                findings.append(
                    Finding(
                        id=f"COOKIE-{index:03d}-HTTPONLY",
                        module="Cookie Security",
                        title=(
                            f"Cookie '{cookie_name}' "
                            "missing HttpOnly attribute"
                        ),
                        severity="Medium",
                        description=(
                            "The cookie was set without "
                            "the HttpOnly attribute."
                        ),
                        evidence=cookie_evidence,
                        impact=(
                            "Client-side JavaScript may be able "
                            "to access the cookie."
                        ),
                        recommendation=(
                            "Set HttpOnly for cookies that do not "
                            "need client-side JavaScript access."
                        )
                    )
                )

            # Check SameSite
            samesite = None

            for part in parts[1:]:
                if "=" in part:
                    key, value = part.split("=", 1)

                    if key.strip().lower() == "samesite":
                        samesite = value.strip().lower()

            if samesite is None:
                findings.append(
                    Finding(
                        id=f"COOKIE-{index:03d}-SAMESITE",
                        module="Cookie Security",
                        title=(
                            f"Cookie '{cookie_name}' "
                            "missing SameSite attribute"
                        ),
                        severity="Low",
                        description=(
                            "The cookie was set without an explicit "
                            "SameSite attribute."
                        ),
                        evidence=cookie_evidence,
                        impact=(
                            "Cross-site cookie behavior is not "
                            "explicitly restricted."
                        ),
                        recommendation=(
                            "Configure an appropriate SameSite value "
                            "such as Lax or Strict according to "
                            "application requirements."
                        )
                    )
                )

            elif samesite not in {
                "strict",
                "lax",
                "none"
            }:
                findings.append(
                    Finding(
                        id=f"COOKIE-{index:03d}-SAMESITE-VALUE",
                        module="Cookie Security",
                        title=(
                            f"Cookie '{cookie_name}' "
                            "has invalid SameSite value"
                        ),
                        severity="Low",
                        description=(
                            "The cookie contains a SameSite value "
                            "that is not one of the recognized values."
                        ),
                        evidence=cookie_evidence,
                        impact=(
                            "The intended cross-site cookie behavior "
                            "may not be applied as expected."
                        ),
                        recommendation=(
                            "Use SameSite=Strict, SameSite=Lax, "
                            "or SameSite=None as appropriate."
                        )
                    )
                )

        return findings

    except requests.RequestException as error:
        return [
            Finding(
                id="COOKIE-ERR-001",
                module="Cookie Security",
                title="Cookie assessment could not be completed",
                severity="Informational",
                description=(
                    "The target could not be inspected for cookies."
                ),
                evidence=str(error),
                impact="Cookie security could not be evaluated.",
                recommendation=(
                    "Verify that the target is reachable and "
                    "retry the assessment."
                )
            )
        ]