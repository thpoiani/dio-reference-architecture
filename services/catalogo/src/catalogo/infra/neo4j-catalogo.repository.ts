import { Injectable, OnModuleDestroy } from '@nestjs/common';
import neo4j, { Driver, Record as Neo4jRecord } from 'neo4j-driver';
import { CatalogoRepository } from '../domain/catalogo.repository';
import { Categoria, Produto, ProdutoRelacionado } from '../domain/produto';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable ${name}`);
  }
  return value;
}

const PRODUTO_PROJECTION = `RETURN p.id AS id, p.nome AS nome, p.disponivel AS disponivel,
                            c.id AS categoriaId, c.nome AS categoriaNome`;

// O contrato de validação promete resposta em 2s (ADR-0003); a consulta deixa
// margem para a serialização e a ida e volta da chamada.
const PRAZO_CONSULTA_MS = 1500;

@Injectable()
export class Neo4jCatalogoRepository implements CatalogoRepository, OnModuleDestroy {
  private readonly driver: Driver;

  constructor() {
    this.driver = neo4j.driver(
      required('NEO4J_URL'),
      neo4j.auth.basic(required('NEO4J_USER'), required('NEO4J_PASSWORD')),
      // Sem esse limite, a repetição padrão do driver estouraria o prazo de 2s
      // do contrato antes de o serviço poder responder UNAVAILABLE.
      { maxTransactionRetryTime: 500 },
    );
  }

  async onModuleDestroy(): Promise<void> {
    await this.driver.close();
  }

  private async read<T>(
    cypher: string,
    params: Record<string, string>,
    map: (record: Neo4jRecord) => T,
  ): Promise<T[]> {
    const session = this.driver.session();
    try {
      const result = await session.executeRead(
        (transaction) => transaction.run(cypher, params),
        { timeout: PRAZO_CONSULTA_MS },
      );
      return result.records.map(map);
    } finally {
      await session.close();
    }
  }

  private toProduto(record: Neo4jRecord): Produto {
    const categoriaId = record.get('categoriaId') as string | null;
    const categoriaNome = record.get('categoriaNome') as string | null;
    return new Produto(
      record.get('id') as string,
      record.get('nome') as string,
      record.get('disponivel') as boolean,
      categoriaId && categoriaNome ? new Categoria(categoriaId, categoriaNome) : null,
    );
  }

  async findProduto(id: string): Promise<Produto | null> {
    const produtos = await this.read(
      `MATCH (p:Produto {id: $id})
       OPTIONAL MATCH (p)-[:PERTENCE_A]->(c:Categoria)
       ${PRODUTO_PROJECTION}`,
      { id },
      (record) => this.toProduto(record),
    );
    return produtos[0] ?? null;
  }

  async findProdutos(): Promise<Produto[]> {
    return this.read(
      `MATCH (p:Produto)
       OPTIONAL MATCH (p)-[:PERTENCE_A]->(c:Categoria)
       ${PRODUTO_PROJECTION}
       ORDER BY p.id`,
      {},
      (record) => this.toProduto(record),
    );
  }

  async findRelacionados(id: string): Promise<ProdutoRelacionado[]> {
    return this.read(
      `MATCH (:Produto {id: $id})-[:RELACIONADO_A]->(relacionado:Produto)
       RETURN relacionado.id AS id, relacionado.nome AS nome
       ORDER BY relacionado.id`,
      { id },
      (record) => ({
        id: record.get('id') as string,
        nome: record.get('nome') as string,
      }),
    );
  }
}
