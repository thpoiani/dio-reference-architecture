# Contrato gRPC de autorização

`autorizacao.proto` é a fonte do comando `AutorizarPagamento`. Os módulos em
`src/pagamentos/grpc` são gerados e versionados para que o serviço não precise
de compilador de protobuf em tempo de execução. O mesmo arquivo é copiado para
`services/pedidos/proto`, sem biblioteca compartilhada, conforme o ADR-0012.

Para regenerar, com `grpcio-tools==1.85.4` instalado, a partir da raiz de
`services/pagamentos`:

```
python -m grpc_tools.protoc -I proto \
  --python_out=src/pagamentos/grpc \
  --grpc_python_out=src/pagamentos/grpc \
  proto/autorizacao.proto
```

O gerador escreve `import autorizacao_pb2`; troque essa linha em
`autorizacao_pb2_grpc.py` por `from pagamentos.grpc import autorizacao_pb2`, para
que o módulo gerado seja importado como parte do pacote do serviço.
