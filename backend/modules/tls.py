import socket
import ssl
from datetime import datetime, timezone
from urllib.parse import urlparse

from models.finding import Finding


def _get_certificate(target_url: str):
    parsed = urlparse(target_url)

    hostname = parsed.hostname
    port = parsed.port or 443

    if not hostname:
        raise ValueError("Invalid target hostname")

    context = ssl.create_default_context()

    with socket.create_connection(
        (hostname, port),
        timeout=10
    ) as sock:

        with context.wrap_socket(
            sock,
            server_hostname=hostname
        ) as secure_sock:

            certificate = secure_sock.getpeercert()

            return {
                "hostname": hostname,
                "port": port,
                "tls_version": secure_sock.version(),
                "certificate": certificate,
            }


def _certificate_name(certificate, field):
    values = certificate.get(field, ())

    for entry in values:
        for key, value in entry:
            if key == field:
                return value

    return "Not available"


def check_tls(target_url: str) -> list[Finding]:
    findings = []

    parsed = urlparse(target_url)

    # --------------------------------------------------
    # 1. HTTPS check
    # --------------------------------------------------

    if parsed.scheme.lower() != "https":
        findings.append(
            Finding(
                id="TLS-001",
                module="SSL/TLS",
                title="Target is not using HTTPS",
                severity="High",
                description=(
                    "The supplied target URL does not use HTTPS."
                ),
                evidence=f"URL scheme: {parsed.scheme}",
                impact=(
                    "Data transmitted over an unencrypted HTTP "
                    "connection may be exposed to interception "
                    "or modification."
                ),
                recommendation=(
                    "Use HTTPS for communication with the web application."
                )
            )
        )

        # TLS certificate inspection is not applicable to HTTP.
        return findings

    # --------------------------------------------------
    # 2. TLS connection and certificate inspection
    # --------------------------------------------------

    try:
        data = _get_certificate(target_url)

        certificate = data["certificate"]
        tls_version = data["tls_version"]

        subject = certificate.get("subject", ())
        issuer = certificate.get("issuer", ())
        not_after = certificate.get("notAfter")

        # Certificate expiry
        if not_after:
            expiry_date = datetime.strptime(
                not_after,
                "%b %d %H:%M:%S %Y %Z"
            ).replace(tzinfo=timezone.utc)

            now = datetime.now(timezone.utc)

            if expiry_date < now:
                findings.append(
                    Finding(
                        id="TLS-002",
                        module="SSL/TLS",
                        title="TLS certificate has expired",
                        severity="High",
                        description=(
                            "The target's TLS certificate is expired."
                        ),
                        evidence=(
                            f"Certificate expiry: {not_after}"
                        ),
                        impact=(
                            "An expired certificate can cause browser "
                            "warnings and indicates that certificate "
                            "management requires attention."
                        ),
                        recommendation=(
                            "Renew and correctly deploy a valid TLS certificate."
                        )
                    )
                )

        # --------------------------------------------------
        # 3. TLS version check
        # --------------------------------------------------

        if tls_version in {"TLSv1", "TLSv1.1"}:
            findings.append(
                Finding(
                    id="TLS-003",
                    module="SSL/TLS",
                    title="Outdated TLS version detected",
                    severity="High",
                    description=(
                        "The target negotiated an outdated TLS version."
                    ),
                    evidence=f"TLS version: {tls_version}",
                    impact=(
                        "Older TLS versions have weaker security "
                        "properties and are generally deprecated."
                    ),
                    recommendation=(
                        "Configure the server to support modern TLS "
                        "versions such as TLS 1.2 or TLS 1.3."
                    )
                )
            )

        # --------------------------------------------------
        # 4. Informational TLS result
        # --------------------------------------------------

        if not any(
            finding.id in {"TLS-002", "TLS-003"}
            for finding in findings
        ):
            findings.append(
                Finding(
                    id="TLS-INFO-001",
                    module="SSL/TLS",
                    title="TLS configuration inspected",
                    severity="Informational",
                    description=(
                        "The target successfully established a TLS "
                        "connection and its certificate information "
                        "was inspected."
                    ),
                    evidence=(
                        f"TLS version: {tls_version}; "
                        f"Subject: {subject}; "
                        f"Issuer: {issuer}"
                    ),
                    impact="No direct security impact.",
                    recommendation=(
                        "Continue monitoring certificate validity "
                        "and TLS configuration."
                    )
                )
            )

    except ssl.SSLCertVerificationError as error:
        findings.append(
            Finding(
                id="TLS-004",
                module="SSL/TLS",
                title="TLS certificate verification failed",
                severity="High",
                description=(
                    "The TLS certificate could not be successfully "
                    "verified by the assessment client."
                ),
                evidence=str(error),
                impact=(
                    "Certificate verification problems may indicate "
                    "an invalid, expired, mismatched, or untrusted "
                    "certificate configuration."
                ),
                recommendation=(
                    "Verify the certificate chain, hostname, "
                    "validity period, and trusted certificate authority."
                )
            )
        )

    except (socket.timeout, socket.error, ssl.SSLError) as error:
        findings.append(
            Finding(
                id="TLS-ERR-001",
                module="SSL/TLS",
                title="TLS assessment could not be completed",
                severity="Informational",
                description=(
                    "The assessment could not establish or inspect "
                    "the TLS connection."
                ),
                evidence=str(error),
                impact=(
                    "TLS configuration could not be fully evaluated."
                ),
                recommendation=(
                    "Verify that the HTTPS service is reachable "
                    "and retry the assessment."
                )
            )
        )

    return findings