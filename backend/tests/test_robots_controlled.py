from modules.robots import check_robots


result = check_robots(
    "http://127.0.0.1:9003"
)

for finding in result:
    print(finding.model_dump())