import socket
from urllib.parse import urlparse

from models.finding import Finding


def check_dns(target_url: str) -> list[Finding]:
    findings = []

    try:
        parsed = urlparse(target_url)
        hostname = parsed.hostname

        if not hostname:
            return [
                Finding(
                    id="DNS-ERR-001",
                    module="DNS",
                    title="Unable to determine target hostname",
                    severity="Informational",
                    description=(
                        "A hostname could not be extracted from the target URL."
                    ),
                    evidence=f"Target URL: {target_url}",
                    impact="DNS information could not be assessed.",
                    recommendation=(
                        "Provide a valid URL containing a hostname."
                    )
                )
            ]

        # Resolve IPv4 and IPv6 addresses.
        addresses = socket.getaddrinfo(
            hostname,
            None,
            socket.AF_UNSPEC,
            socket.SOCK_STREAM
        )

        ipv4_addresses = set()
        ipv6_addresses = set()

        for address in addresses:
            family = address[0]
            ip_address = address[4][0]

            if family == socket.AF_INET:
                ipv4_addresses.add(ip_address)

            elif family == socket.AF_INET6:
                ipv6_addresses.add(ip_address)

        all_addresses = sorted(
            ipv4_addresses | ipv6_addresses
        )

        if not all_addresses:
            findings.append(
                Finding(
                    id="DNS-ERR-002",
                    module="DNS",
                    title="No DNS addresses resolved",
                    severity="Informational",
                    description=(
                        "The target hostname did not resolve to an "
                        "IPv4 or IPv6 address."
                    ),
                    evidence=f"Hostname: {hostname}",
                    impact=(
                        "The target's DNS resolution could not be confirmed."
                    ),
                    recommendation=(
                        "Verify the hostname and DNS configuration."
                    )
                )
            )

            return findings

        findings.append(
            Finding(
                id="DNS-INFO-001",
                module="DNS",
                title="DNS resolution successful",
                severity="Informational",
                description=(
                    "The target hostname successfully resolved to "
                    "one or more IP addresses."
                ),
                evidence=(
                    f"Hostname: {hostname}; "
                    f"IPv4: {sorted(ipv4_addresses) or 'none'}; "
                    f"IPv6: {sorted(ipv6_addresses) or 'none'}"
                ),
                impact="No direct security impact.",
                recommendation=(
                    "Review DNS records and exposure as part of "
                    "broader infrastructure security assessment."
                )
            )
        )

    except socket.gaierror as error:
        findings.append(
            Finding(
                id="DNS-ERR-003",
                module="DNS",
                title="DNS resolution failed",
                severity="Informational",
                description=(
                    "The target hostname could not be resolved "
                    "through the configured DNS resolver."
                ),
                evidence=str(error),
                impact=(
                    "DNS information could not be assessed for the target."
                ),
                recommendation=(
                    "Verify the hostname and DNS configuration, "
                    "then retry the assessment."
                )
            )
        )

    except OSError as error:
        findings.append(
            Finding(
                id="DNS-ERR-004",
                module="DNS",
                title="DNS assessment could not be completed",
                severity="Informational",
                description=(
                    "The DNS lookup could not be completed."
                ),
                evidence=str(error),
                impact="DNS information could not be evaluated.",
                recommendation=(
                    "Verify network connectivity and DNS availability."
                )
            )
        )

    return findings