import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'node:path';
import { ValidarProdutoInput } from '../../api/dtos/inputs/validar-produto-input';
import { ValidarProduto } from '../../api/use-cases/validar-produto';
import type { SituacaoProduto } from '../../domain/situacao-produto';

const PORTA_GRPC = 50051;
const PRAZO_PADRAO_MS = 2000;

type ContratoValidacao = {
  catalogo: {
    validacao: {
      v1: {
        ValidacaoCatalogo: grpc.ServiceClientConstructor;
      };
    };
  };
};

type RequisicaoValidacao = { produtoId: string };
type RespostaValidacao = { disponivel: boolean };

const RESULTADOS: Record<
  SituacaoProduto,
  { codigo: grpc.status; detalhes: (id: string) => string } | null
> = {
  DISPONIVEL: null,
  AUSENTE: {
    codigo: grpc.status.NOT_FOUND,
    detalhes: (id) => `Produto ${id} não encontrado`,
  },
  INDISPONIVEL: {
    codigo: grpc.status.FAILED_PRECONDITION,
    detalhes: (id) => `Produto ${id} indisponível`,
  },
};

function comPrazo<T>(promessa: Promise<T>, prazoMs: number): Promise<T> {
  let temporizador: NodeJS.Timeout | undefined;
  const limite = new Promise<never>((_, rejeitar) => {
    temporizador = setTimeout(() => rejeitar(new Error('prazo excedido')), Math.max(0, prazoMs));
  });
  return Promise.race([promessa, limite]).finally(() => {
    if (temporizador) {
      clearTimeout(temporizador);
    }
  });
}

@Injectable()
export class ValidacaoGrpcService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ValidacaoGrpcService.name);
  private server?: grpc.Server;

  constructor(private readonly validarProduto: ValidarProduto) {}

  async onModuleInit(): Promise<void> {
    const definicao = protoLoader.loadSync(
      path.join(process.cwd(), 'proto', 'validacao.proto'),
      { keepCase: false, defaults: true },
    );
    const contrato = grpc.loadPackageDefinition(definicao) as unknown as ContratoValidacao;
    const servico = contrato.catalogo.validacao.v1.ValidacaoCatalogo.service;

    const validar: grpc.handleUnaryCall<RequisicaoValidacao, RespostaValidacao> = async (
      call,
      callback,
    ) => {
      const id = call.request.produtoId;
      const deadline = call.getDeadline();
      const prazoMs =
        deadline instanceof Date ? deadline.getTime() - Date.now() : PRAZO_PADRAO_MS;
      try {
        const output = await comPrazo(
          this.validarProduto.execute(ValidarProdutoInput.create(id)),
          prazoMs,
        );
        const resultado = RESULTADOS[output.situacao];
        if (resultado === null) {
          callback(null, { disponivel: true });
        } else {
          callback({ code: resultado.codigo, details: resultado.detalhes(id) });
        }
      } catch (erro) {
        this.logger.error('Falha na dependência da validação', erro as Error);
        callback({
          code: grpc.status.UNAVAILABLE,
          details: 'dependência do catálogo indisponível',
        });
      }
    };

    this.server = new grpc.Server();
    this.server.addService(servico, { ValidarProduto: validar });
    await new Promise<void>((resolve, reject) => {
      this.server!.bindAsync(
        `0.0.0.0:${PORTA_GRPC}`,
        grpc.ServerCredentials.createInsecure(),
        (erro) => (erro ? reject(erro) : resolve()),
      );
    });
    this.logger.log(`validação gRPC ouvindo na porta ${PORTA_GRPC}`);
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.server) {
      return;
    }
    await new Promise<void>((resolve) => this.server!.tryShutdown(() => resolve()));
  }
}
