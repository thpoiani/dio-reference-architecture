from typing import Literal

from pydantic import BaseModel, Field


class WebhookRequest(BaseModel):
    eventoId: str = Field(min_length=1)
    pedidoId: str = Field(min_length=1)
    resultado: Literal["aprovado", "falhado"]
