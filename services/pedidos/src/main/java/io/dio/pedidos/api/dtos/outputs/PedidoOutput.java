package io.dio.pedidos.api.dtos.outputs;

import io.dio.pedidos.domain.EstadoPedido;

public record PedidoOutput(String id, String produtoId, EstadoPedido estado) {}
