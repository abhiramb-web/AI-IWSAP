from modules.technology import check_technology


result = check_technology(
    "https://example.com"
)

for finding in result:
    print(finding.model_dump())