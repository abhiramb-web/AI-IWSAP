from modules.sitemap import check_sitemap


result = check_sitemap(
    "http://127.0.0.1:9004"
)

for finding in result:
    print(finding.model_dump())