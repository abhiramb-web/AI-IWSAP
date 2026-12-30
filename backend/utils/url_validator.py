import ipaddress
import socket
from urllib.parse import urlsplit


def validate_url(url: str) -> bool:
    """
    Validate a target URL and reject unsafe network destinations.

    Public HTTP and HTTPS destinations are allowed.
    Loopback, private, link-local, multicast, reserved, and
    otherwise non-global IP addresses are rejected.

    This function performs validation only. Network requests
    must still validate redirects and the IP address actually used.
    """

    if not isinstance(url, str) or not url.strip():
        return False

    try:
        parsed = urlsplit(url.strip())

        # Allow only HTTP and HTTPS.
        if parsed.scheme.lower() not in ("http", "https"):
            return False

        # Require a hostname.
        hostname = parsed.hostname

        if not hostname:
            return False

        # Reject embedded credentials, which can obscure the target.
        if parsed.username is not None or parsed.password is not None:
            return False

        # Reject malformed ports.
        try:
            port = parsed.port
        except ValueError:
            return False

        if port is not None and not (1 <= port <= 65535):
            return False

        # Remove a trailing DNS dot and normalize case.
        hostname = hostname.rstrip(".").lower()

        if not hostname:
            return False

        # Reject localhost names.
        if hostname == "localhost" or hostname.endswith(".localhost"):
            return False

        # If the hostname is already an IP address, validate it directly.
        try:
            address = ipaddress.ip_address(hostname)

            return address.is_global

        except ValueError:
            pass

        # Reject single-label hostnames such as "intranet".
        if "." not in hostname:
            return False

        # Resolve the hostname and reject it if any resolved address
        # is not globally routable.
        try:
            results = socket.getaddrinfo(
                hostname,
                port or (443 if parsed.scheme.lower() == "https" else 80),
                type=socket.SOCK_STREAM,
            )
        except (socket.gaierror, OSError):
            return False

        if not results:
            return False

        for result in results:
            resolved_ip = result[4][0]

            try:
                address = ipaddress.ip_address(resolved_ip)
            except ValueError:
                return False

            if not address.is_global:
                return False

        return True

    except (TypeError, ValueError, UnicodeError):
        return False