from types import SimpleNamespace
from unittest.mock import patch

import pytest
from fastapi import HTTPException

from routes.ai_chat import ChatRequest, chat_with_ai
from routes.ai_diagnosis import create_ai_diagnosis
from services.ai_service import AIServiceError, AIServiceTimeoutError


def test_chat_maps_ai_timeout_to_gateway_timeout():
    user = SimpleNamespace(id=1, role="user")
    request = ChatRequest(message="Explain the assessment")

    with patch(
        "routes.ai_chat.generate_ai_chat_response",
        side_effect=AIServiceTimeoutError("provider timeout"),
    ):
        with pytest.raises(HTTPException) as raised:
            chat_with_ai(request, user, None)

    assert raised.value.status_code == 504
    assert raised.value.detail == "AI assistant timed out. Please try again."


def test_chat_maps_ai_provider_failure_to_service_unavailable():
    user = SimpleNamespace(id=1, role="user")
    request = ChatRequest(message="Explain the assessment")

    with patch(
        "routes.ai_chat.generate_ai_chat_response",
        side_effect=AIServiceError("provider unavailable"),
    ):
        with pytest.raises(HTTPException) as raised:
            chat_with_ai(request, user, None)

    assert raised.value.status_code == 503
    assert "provider unavailable" not in raised.value.detail


def test_diagnosis_uses_fallback_for_ai_service_failure():
    scan = SimpleNamespace(
        id=4,
        target_url="https://example.com",
        status="completed",
        score_status="available",
        security_score=90,
        risk_level="Low",
        finding_counts={},
        total_findings=0,
        modules_completed=8,
        modules_failed=0,
        created_at=None,
        findings=[],
        module_results=[],
    )
    db = SimpleNamespace(
        scalars=lambda statement: SimpleNamespace(first=lambda: scan)
    )
    user = SimpleNamespace(id=1, role="user")

    with (
        patch(
            "routes.ai_diagnosis.generate_ai_diagnosis",
            side_effect=AIServiceError("provider unavailable"),
        ),
        patch(
            "routes.ai_diagnosis.build_security_report",
            return_value="Fallback report",
        ),
    ):
        result = create_ai_diagnosis(4, user, db)

    assert result["model"] == "Python Report Builder (Fallback)"
    assert result["diagnosis"] == "Fallback report"


def test_diagnosis_does_not_hide_unexpected_programming_errors():
    scan = SimpleNamespace(
        id=4,
        target_url="https://example.com",
        status="completed",
        score_status="available",
        security_score=90,
        risk_level="Low",
        finding_counts={},
        total_findings=0,
        modules_completed=8,
        modules_failed=0,
        created_at=None,
        findings=[],
        module_results=[],
    )
    db = SimpleNamespace(
        scalars=lambda statement: SimpleNamespace(first=lambda: scan)
    )
    user = SimpleNamespace(id=1, role="user")

    with patch(
        "routes.ai_diagnosis.generate_ai_diagnosis",
        side_effect=ValueError("unexpected bug"),
    ):
        with pytest.raises(HTTPException) as raised:
            create_ai_diagnosis(4, user, db)

    assert raised.value.status_code == 500
    assert raised.value.detail == "Could not generate the AI diagnosis."
