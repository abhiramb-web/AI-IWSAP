from typing import Literal, Optional
from pydantic import BaseModel


class Finding(BaseModel):
    id: str
    module: str
    title: str
    severity: Literal[
        "Critical",
        "High",
        "Medium",
        "Low",
        "Informational"
    ]
    description: str
    evidence: Optional[str] = None
    impact: Optional[str] = None
    recommendation: Optional[str] = None