import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Kafka, Producer } from 'kafkajs';
import { EventoProduto, FatoProduto, PublicadorEventos } from '../../../domain/eventos';

const TOPICO = 'dio.catalogo.produto.v1';
const SOURCE = '/catalogo';
const TIPOS: Record<FatoProduto, string> = {
  'produto-criado': 'io.dio.catalogo.produto.v1.criado',
  'produto-atualizado': 'io.dio.catalogo.produto.v1.atualizado',
  'relacionamento-alterado': 'io.dio.catalogo.produto.v1.relacionamento-alterado',
};

type EnvelopeCloudEvents = {
  specversion: '1.0';
  type: string;
  source: string;
  id: string;
  time: string;
  datacontenttype: 'application/json';
  data: {
    fato: FatoProduto;
    produtoId: string;
    categoriaId?: string;
    relacionadoId?: string;
    nome?: string;
    disponivel?: boolean;
  };
};

@Injectable()
export class KafkaPublicadorEventos implements PublicadorEventos, OnModuleDestroy {
  private readonly kafka = new Kafka({
    clientId: 'catalogo',
    brokers: [process.env.KAFKA_BROKER ?? 'kafka:19092'],
  });
  private producer?: Producer;

  async publicar(evento: EventoProduto): Promise<void> {
    const envelope: EnvelopeCloudEvents = {
      specversion: '1.0',
      type: TIPOS[evento.fato],
      source: SOURCE,
      id: randomUUID(),
      time: evento.ocorridoEm,
      datacontenttype: 'application/json',
      data: {
        fato: evento.fato,
        produtoId: evento.produtoId,
        ...(evento.categoriaId !== undefined ? { categoriaId: evento.categoriaId } : {}),
        ...(evento.relacionadoId !== undefined ? { relacionadoId: evento.relacionadoId } : {}),
        ...(evento.nome !== undefined ? { nome: evento.nome } : {}),
        ...(evento.disponivel !== undefined ? { disponivel: evento.disponivel } : {}),
      },
    };
    if (!this.producer) {
      this.producer = this.kafka.producer();
      await this.producer.connect();
    }
    await this.producer.send({
      topic: TOPICO,
      messages: [{ value: JSON.stringify(envelope) }],
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.producer?.disconnect();
  }
}
