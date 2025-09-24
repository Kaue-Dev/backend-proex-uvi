import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // 🔄 Resetar dados antes de popular
  await prisma.venda.deleteMany();
  await prisma.produto.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.marca.deleteMany();

  // 🏷️ Criar marcas
  const marcas = await prisma.marca.createMany({
    data: [
      { nome: "Nike" },
      { nome: "Adidas" },
      { nome: "Puma" },
      { nome: "Under Armour" },
      { nome: "Lacoste" }
    ]
  });

  // 📂 Criar categorias
  const categorias = await prisma.categoria.createMany({
    data: [
      { nome: "Camisas" },
      { nome: "Calças" },
      { nome: "Tênis" },
      { nome: "Jaquetas" }
    ]
  });

  // Recarregar marcas e categorias para usar os IDs
  const allMarcas = await prisma.marca.findMany();
  const allCategorias = await prisma.categoria.findMany();

  // 👕 Criar produtos
  const produtos = await prisma.$transaction([
    prisma.produto.create({
      data: { nome: "Camiseta Esportiva", preco: 120, categoriaId: allCategorias[0].id, marcaId: allMarcas[0].id }
    }),
    prisma.produto.create({
      data: { nome: "Calça Jeans", preco: 200, categoriaId: allCategorias[1].id, marcaId: allMarcas[1].id }
    }),
    prisma.produto.create({
      data: { nome: "Tênis Corrida", preco: 350, categoriaId: allCategorias[2].id, marcaId: allMarcas[2].id }
    }),
    prisma.produto.create({
      data: { nome: "Jaqueta Corta-Vento", preco: 450, categoriaId: allCategorias[3].id, marcaId: allMarcas[3].id }
    }),
    prisma.produto.create({
      data: { nome: "Camiseta Polo", preco: 220, categoriaId: allCategorias[0].id, marcaId: allMarcas[4].id }
    }),
    prisma.produto.create({
      data: { nome: "Calça Moletom", preco: 180, categoriaId: allCategorias[1].id, marcaId: allMarcas[0].id }
    }),
    prisma.produto.create({
      data: { nome: "Tênis Lifestyle", preco: 300, categoriaId: allCategorias[2].id, marcaId: allMarcas[1].id }
    }),
    prisma.produto.create({
      data: { nome: "Jaqueta Jeans", preco: 400, categoriaId: allCategorias[3].id, marcaId: allMarcas[4].id }
    })
  ]);

  // Recarregar produtos para IDs
  const allProdutos = await prisma.produto.findMany();

  // Função helper para criar datas em meses diferentes
  function dataVendaOffset(mesesAtras) {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth() - mesesAtras, Math.floor(Math.random() * 28) + 1);
  }

  // 🛒 Criar vendas (distribuídas em meses diferentes)
  await prisma.venda.createMany({
    data: [
      { produtoId: allProdutos[0].id, quantidade: 5, dataVenda: dataVendaOffset(0) }, // este mês
      { produtoId: allProdutos[1].id, quantidade: 3, dataVenda: dataVendaOffset(1) }, // mês passado
      { produtoId: allProdutos[2].id, quantidade: 10, dataVenda: dataVendaOffset(0) },
      { produtoId: allProdutos[3].id, quantidade: 2, dataVenda: dataVendaOffset(2) },
      { produtoId: allProdutos[4].id, quantidade: 7, dataVenda: dataVendaOffset(1) },
      { produtoId: allProdutos[5].id, quantidade: 4, dataVenda: dataVendaOffset(3) },
      { produtoId: allProdutos[6].id, quantidade: 8, dataVenda: dataVendaOffset(0) },
      { produtoId: allProdutos[7].id, quantidade: 1, dataVenda: dataVendaOffset(2) },
      { produtoId: allProdutos[0].id, quantidade: 6, dataVenda: dataVendaOffset(1) },
      { produtoId: allProdutos[2].id, quantidade: 12, dataVenda: dataVendaOffset(2) },
      { produtoId: allProdutos[6].id, quantidade: 9, dataVenda: dataVendaOffset(1) }
    ]
  });

  console.log("✅ Banco populado com múltiplas marcas, produtos e vendas em vários meses!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
