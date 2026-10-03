import requests
from urllib.parse import urljoin

from models.finding import Finding


def check_robots(target_url: str) -> list[Finding]:
    findings = []

    robots_url = urljoin(
        target_url.rstrip("/") + "/",
        "robots.txt"
    )

    try:
        response = requests.get(
            robots_url,
            timeout=10,
            allow_redirects=True
        )

        if response.status_code == 404:
            findings.append(
                Finding(
                    id="ROBOTS-INFO-001",
                    module="robots.txt",
                    title="robots.txt not found",
                    severity="Informational",
                    description=(
                        "The target did not expose a robots.txt file "
                        "at the expected location."
                    ),
                    evidence=(
                        f"URL: {robots_url}; "
                        f"HTTP status: {response.status_code}"
                    ),
                    impact=(
                        "No direct security impact. The absence of "
                        "robots.txt does not indicate a vulnerability."
                    ),
                    recommendation=(
                        "Add robots.txt if crawler or search-engine "
                        "behavior needs to be controlled."
                    )
                )
            )

            return findings

        if not response.ok:
            findings.append(
                Finding(
                    id="ROBOTS-INFO-002",
                    module="robots.txt",
                    title="robots.txt could not be fully retrieved",
                    severity="Informational",
                    description=(
                        "The target responded to the robots.txt request "
                        "without returning a successful response."
                    ),
                    evidence=(
                        f"URL: {robots_url}; "
                        f"HTTP status: {response.status_code}"
                    ),
                    impact=(
                        "The robots.txt configuration could not be "
                        "fully assessed."
                    ),
                    recommendation=(
                        "Verify the robots.txt endpoint if crawler "
                        "control is required."
                    )
                )
            )

            return findings

        content = response.text

        user_agents = []
        disallowed_paths = []
        allowed_paths = []
        sitemap_urls = []

        for raw_line in content.splitlines():
            line = raw_line.strip()

            if not line or line.startswith("#"):
                continue

            if ":" not in line:
                continue

            directive, value = line.split(":", 1)

            directive = directive.strip().lower()
            value = value.strip()

            if directive == "user-agent":
                user_agents.append(value)

            elif directive == "disallow" and value:
                disallowed_paths.append(value)

            elif directive == "allow" and value:
                allowed_paths.append(value)

            elif directive == "sitemap" and value:
                sitemap_urls.append(value)

        findings.append(
            Finding(
                id="ROBOTS-INFO-003",
                module="robots.txt",
                title="robots.txt discovered",
                severity="Informational",
                description=(
                    "The target exposes a robots.txt file containing "
                    "crawler directives."
                ),
                evidence=(
                    f"URL: {robots_url}; "
                    f"HTTP status: {response.status_code}; "
                    f"User-agents: {user_agents or 'none'}; "
                    f"Disallow entries: {disallowed_paths or 'none'}; "
                    f"Allow entries: {allowed_paths or 'none'}; "
                    f"Sitemaps: {sitemap_urls or 'none'}"
                ),
                impact=(
                    "robots.txt can reveal paths that administrators "
                    "do not want crawlers to index. These directives "
                    "do not provide access control."
                ),
                recommendation=(
                    "Do not rely on robots.txt to protect sensitive "
                    "resources. Enforce access control at the application "
                    "or server level."
                )
            )
        )

    except requests.RequestException as error:
        findings.append(
            Finding(
                id="ROBOTS-ERR-001",
                module="robots.txt",
                title="robots.txt assessment could not be completed",
                severity="Informational",
                description=(
                    "The target could not be successfully inspected "
                    "for robots.txt."
                ),
                evidence=str(error),
                impact=(
                    "The robots.txt configuration could not be assessed."
                ),
                recommendation=(
                    "Verify that the target is reachable and retry "
                    "the assessment."
                )
            )
        )

    return findings