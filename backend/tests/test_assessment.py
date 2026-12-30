from unittest.mock import patch

from services.assessment import run_assessment


def test_assessment_continues_when_one_module_fails():
    with (
        patch(
            "services.assessment.check_headers",
            side_effect=RuntimeError("Simulated module failure"),
        ),
        patch(
            "services.assessment.check_tls",
            return_value=[],
        ),
        patch(
            "services.assessment.check_cookies",
            return_value=[],
        ),
        patch(
            "services.assessment.check_methods",
            return_value=[],
        ),
        patch(
            "services.assessment.check_dns",
            return_value=[],
        ),
        patch(
            "services.assessment.check_technology",
            return_value=[],
        ),
        patch(
            "services.assessment.check_robots",
            return_value=[],
        ),
        patch(
            "services.assessment.check_sitemap",
            return_value=[],
        ),
    ):
        result = run_assessment("https://example.com")

    assert result["status"] == "partial"
    assert result["modules_completed"] == 7
    assert result["modules_failed"] == 1
    assert len(result["module_results"]) == 8

    failed_module = next(
        module
        for module in result["module_results"]
        if module["module"] == "HTTP Security Headers"
    )

    assert failed_module["status"] == "failed"


def test_assessment_fails_when_all_modules_fail():
    module_paths = [
        "services.assessment.check_headers",
        "services.assessment.check_tls",
        "services.assessment.check_cookies",
        "services.assessment.check_methods",
        "services.assessment.check_dns",
        "services.assessment.check_technology",
        "services.assessment.check_robots",
        "services.assessment.check_sitemap",
    ]

    with (
        patch(module_paths[0], side_effect=RuntimeError("Simulated failure")),
        patch(module_paths[1], side_effect=RuntimeError("Simulated failure")),
        patch(module_paths[2], side_effect=RuntimeError("Simulated failure")),
        patch(module_paths[3], side_effect=RuntimeError("Simulated failure")),
        patch(module_paths[4], side_effect=RuntimeError("Simulated failure")),
        patch(module_paths[5], side_effect=RuntimeError("Simulated failure")),
        patch(module_paths[6], side_effect=RuntimeError("Simulated failure")),
        patch(module_paths[7], side_effect=RuntimeError("Simulated failure")),
    ):
        result = run_assessment("https://example.com")

    assert result["status"] == "failed"
    assert result["modules_completed"] == 0
    assert result["modules_failed"] == 8
    assert result["total_findings"] == 0
    assert len(result["module_results"]) == 8

    assert all(
        module["status"] == "failed"
        for module in result["module_results"]
    )