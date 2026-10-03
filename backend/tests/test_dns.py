from modules.dns import check_dns


result = check_dns(
    "https://example.com"
)

for finding in result:
    print(finding.model_dump())