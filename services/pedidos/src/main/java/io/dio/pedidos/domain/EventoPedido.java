package io.dio.pedidos.domain;

import java.time.Instant;

public record EventoPedido(
    FatoPedido fato,
    String pedidoId,
    String produtoId,
    EstadoPedido estado,
    Instant ocorridoEm) {}
