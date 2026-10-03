from modules.robots import check_robots


result = check_robots(
    "https://example.com"
)

for finding in result:
    print(finding.model_dump())