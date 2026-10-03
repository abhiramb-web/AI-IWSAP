import requests
import xml.etree.ElementTree as ET
from urllib.parse import urljoin

from models.finding import Finding


def check_sitemap(target_url: str) -> list[Finding]:
    findings = []

    sitemap_url = urljoin(
        target_url.rstrip("/") + "/",
        "sitemap.xml"
    )

    try:
        response = requests.get(
            sitemap_url,
            timeout=10,
            allow_redirects=True
        )

        if response.status_code == 404:
            findings.append(
                Finding(
                    id="SITEMAP-INFO-001",
                    module="sitemap.xml",
                    title="sitemap.xml not found",
                    severity="Informational",
                    description=(
                        "The target did not expose a sitemap.xml file "
                        "at the expected location."
                    ),
                    evidence=(
                        f"URL: {sitemap_url}; "
                        f"HTTP status: {response.status_code}"
                    ),
                    impact=(
                        "No direct security impact. The absence of "
                        "sitemap.xml does not indicate a vulnerability."
                    ),
                    recommendation=(
                        "Add sitemap.xml if search-engine or crawler "
                        "discovery is required."
                    )
                )
            )

            return findings

        if not response.ok:
            findings.append(
                Finding(
                    id="SITEMAP-INFO-002",
                    module="sitemap.xml",
                    title="sitemap.xml could not be fully retrieved",
                    severity="Informational",
                    description=(
                        "The target responded to the sitemap.xml request "
                        "without returning a successful response."
                    ),
                    evidence=(
                        f"URL: {sitemap_url}; "
                        f"HTTP status: {response.status_code}"
                    ),
                    impact=(
                        "The sitemap configuration could not be "
                        "fully assessed."
                    ),
                    recommendation=(
                        "Verify the sitemap.xml endpoint if sitemap-based "
                        "URL discovery is required."
                    )
                )
            )

            return findings

        try:
            root = ET.fromstring(response.content)
        except ET.ParseError as error:
            findings.append(
                Finding(
                    id="SITEMAP-001",
                    module="sitemap.xml",
                    title="Invalid sitemap XML",
                    severity="Low",
                    description=(
                        "The sitemap.xml endpoint returned content that "
                        "could not be parsed as valid XML."
                    ),
                    evidence=(
                        f"URL: {sitemap_url}; "
                        f"HTTP status: {response.status_code}; "
                        f"XML parse error: {error}"
                    ),
                    impact=(
                        "An invalid sitemap may prevent crawlers from "
                        "correctly processing the site's URL structure."
                    ),
                    recommendation=(
                        "Ensure that sitemap.xml contains valid XML "
                        "conforming to the expected sitemap structure."
                    )
                )
            )

            return findings

        urls = []

        for element in root.iter():
            if element.tag.endswith("loc"):
                if element.text and element.text.strip():
                    urls.append(element.text.strip())

        if not urls:
            findings.append(
                Finding(
                    id="SITEMAP-INFO-003",
                    module="sitemap.xml",
                    title="Sitemap discovered but no URLs found",
                    severity="Informational",
                    description=(
                        "A sitemap.xml file was successfully retrieved "
                        "and parsed, but no URL locations were found."
                    ),
                    evidence=(
                        f"URL: {sitemap_url}; "
                        f"HTTP status: {response.status_code}; "
                        "URL count: 0"
                    ),
                    impact=(
                        "The sitemap does not currently expose any "
                        "discoverable URL locations."
                    ),
                    recommendation=(
                        "Review the sitemap contents and ensure that "
                        "required URLs are represented correctly."
                    )
                )
            )

            return findings

        findings.append(
            Finding(
                id="SITEMAP-INFO-004",
                module="sitemap.xml",
                title="sitemap.xml discovered",
                severity="Informational",
                description=(
                    "The target exposes a valid sitemap.xml containing "
                    "one or more URL locations."
                ),
                evidence=(
                    f"URL: {sitemap_url}; "
                    f"HTTP status: {response.status_code}; "
                    f"URL count: {len(urls)}; "
                    f"Sample URLs: {urls[:5]}"
                ),
                impact=(
                    "A sitemap can reveal the URL structure of a website "
                    "and may provide additional information about "
                    "publicly discoverable resources."
                ),
                recommendation=(
                    "Review sitemap contents and ensure that sensitive "
                    "or unintended resources are not unnecessarily "
                    "included."
                )
            )
        )

    except requests.RequestException as error:
        findings.append(
            Finding(
                id="SITEMAP-ERR-001",
                module="sitemap.xml",
                title="sitemap.xml assessment could not be completed",
                severity="Informational",
                description=(
                    "The target could not be successfully inspected "
                    "for sitemap.xml."
                ),
                evidence=str(error),
                impact=(
                    "The sitemap.xml configuration could not be assessed."
                ),
                recommendation=(
                    "Verify that the target is reachable and retry "
                    "the assessment."
                )
            )
        )

    return findings