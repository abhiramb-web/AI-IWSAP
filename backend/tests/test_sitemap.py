from modules.sitemap import check_sitemap


result = check_sitemap(
    "https://example.com"
)

for finding in result:
    print(finding.model_dump())