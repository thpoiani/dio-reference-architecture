package io.dio.pedidos.infra.http.dto.requests;

/** Token opaco opcional, enviado por quem dirige a jornada no laboratório. */
public record ValidarPedidoRequest(String token) {}
