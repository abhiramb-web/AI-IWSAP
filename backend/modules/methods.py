import requests

from models.finding import Finding


SAFE_METHODS = {
    "GET",
    "POST",
    "HEAD",
    "OPTIONS"
}

SENSITIVE_METHODS = {
    "PUT",
    "DELETE",
    "PATCH",
    "TRACE",
    "CONNECT"
}


def check_methods(target_url: str) -> list[Finding]:
    findings = []

    try:
        response = requests.options(
            target_url,
            timeout=10,
            allow_redirects=True
        )

        allow_header = response.headers.get("Allow", "")

        if not allow_header:
            findings.append(
                Finding(
                    id="METHOD-INFO-001",
                    module="HTTP Methods",
                    title="No Allow header observed",
                    severity="Informational",
                    description=(
                        "The target responded to an OPTIONS request "
                        "without an Allow header."
                    ),
                    evidence=(
                        f"OPTIONS status code: {response.status_code}; "
                        "Allow: not present"
                    ),
                    impact=(
                        "The supported HTTP methods could not be "
                        "determined from the Allow header."
                    ),
                    recommendation=(
                        "Review the application's HTTP method "
                        "configuration manually if method discovery "
                        "is required."
                    )
                )
            )

            return findings

        # Normalize methods from the Allow header.
        methods = {
            method.strip().upper()
            for method in allow_header.split(",")
            if method.strip()
        }

        sensitive_found = methods.intersection(SENSITIVE_METHODS)

        if sensitive_found:
            sensitive_list = ", ".join(
                sorted(sensitive_found)
            )

            findings.append(
                Finding(
                    id="METHOD-001",
                    module="HTTP Methods",
                    title="Potentially sensitive HTTP methods advertised",
                    severity="Medium",
                    description=(
                        "The target advertised one or more HTTP methods "
                        "that may require additional access control or "
                        "server-side restrictions."
                    ),
                    evidence=(
                        f"Allow: {allow_header}; "
                        f"Sensitive methods observed: {sensitive_list}"
                    ),
                    impact=(
                        "Methods such as PUT, DELETE, PATCH, TRACE, or "
                        "CONNECT may introduce additional attack surface "
                        "if enabled without appropriate controls."
                    ),
                    recommendation=(
                        "Disable unnecessary HTTP methods and ensure "
                        "required methods are protected by appropriate "
                        "authentication, authorization, and server "
                        "configuration."
                    )
                )
            )

        findings.append(
            Finding(
                id="METHOD-INFO-002",
                module="HTTP Methods",
                title="HTTP methods inspected",
                severity="Informational",
                description=(
                    "The target's advertised HTTP methods were inspected "
                    "using a safe OPTIONS request."
                ),
                evidence=(
                    f"OPTIONS status code: {response.status_code}; "
                    f"Allow: {allow_header}"
                ),
                impact="No direct security impact.",
                recommendation=(
                    "Keep only the HTTP methods required by the application "
                    "and restrict sensitive methods appropriately."
                )
            )
        )

    except requests.RequestException as error:
        findings.append(
            Finding(
                id="METHOD-ERR-001",
                module="HTTP Methods",
                title="HTTP method assessment could not be completed",
                severity="Informational",
                description=(
                    "The target could not be successfully assessed "
                    "using an OPTIONS request."
                ),
                evidence=str(error),
                impact=(
                    "The target's HTTP methods could not be evaluated."
                ),
                recommendation=(
                    "Verify that the target is reachable and retry "
                    "the assessment."
                )
            )
        )

    return findings