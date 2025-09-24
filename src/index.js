import express from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// 1) Top 10 roupas mais vendidas no último mês
app.get("/mais-vendidas", async (req, res) => {
  const hoje = new Date();
  const mesPassado = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const mesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

  const result = await prisma.venda.groupBy({
    by: ["produtoId"],
    where: {
      dataVenda: {
        gte: mesPassado,
        lt: mesAtual,
      },
    },
    _sum: { quantidade: true },
    orderBy: { _sum: { quantidade: "desc" } },
    take: 10,
  });

  const produtos = await Promise.all(
    result.map(async (item) => {
      const produto = await prisma.produto.findUnique({
        where: { id: item.produtoId },
      });
      return {
        nome: produto.nome,
        totalVendido: item._sum.quantidade,
      };
    })
  );

  res.json(produtos);
});

// 2) Média de preço por categoria
app.get("/preco-medio-categoria", async (req, res) => {
  const result = await prisma.produto.groupBy({
    by: ["categoriaId"],
    _avg: { preco: true },
  });

  const categorias = await Promise.all(
    result.map(async (item) => {
      const categoria = await prisma.categoria.findUnique({
        where: { id: item.categoriaId },
      });
      return {
        categoria: categoria.nome,
        precoMedio: item._avg.preco,
      };
    })
  );

  res.json(categorias);
});

// 3) Marca com maior número de produtos
app.get("/marca-mais-produtos", async (req, res) => {
  const result = await prisma.produto.groupBy({
    by: ["marcaId"],
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 1,
  });

  const marca = await prisma.marca.findUnique({
    where: { id: result[0].marcaId },
  });

  res.json({
    marca: marca.nome,
    totalProdutos: result[0]._count.id,
  });
});

// 4) Marca com maior número de produtos vendidos
app.get("/marca-mais-vendida", async (req, res) => {
  const result = await prisma.venda.groupBy({
    by: ["produtoId"],
    _sum: { quantidade: true },
  });

  const vendasPorMarca = {};

  for (const item of result) {
    const produto = await prisma.produto.findUnique({
      where: { id: item.produtoId },
      include: { marca: true },
    });

    if (!vendasPorMarca[produto.marca.nome]) {
      vendasPorMarca[produto.marca.nome] = 0;
    }
    vendasPorMarca[produto.marca.nome] += item._sum.quantidade;
  }

  const maiorMarca = Object.entries(vendasPorMarca).sort(
    (a, b) => b[1] - a[1]
  )[0];

  res.json({ marca: maiorMarca[0], totalVendido: maiorMarca[1] });
});

app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));
