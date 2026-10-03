from modules.technology import check_technology


result = check_technology(
    "http://127.0.0.1:9002/technology"
)

for finding in result:
    print(finding.model_dump())