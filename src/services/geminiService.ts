import { GoogleGenAI } from "@google/genai";
import { Product, Sale, PurchaseOrder, OrderStatus } from "../types";
import { safePercentage } from "../utils/format";

const initAI = () => {
  if (!process.env.API_KEY) {
    console.warn("Chave de API Gemini ausente nas variáveis de ambiente.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateBusinessInsights = async (
  products: Product[],
  sales: Sale[],
  orders: PurchaseOrder[]
): Promise<string> => {
  const ai = initAI();
  if (!ai) return "Serviço de IA indisponível (Chave de API ausente).";

  // Prepare a summarized context to avoid token limits on large datasets
  const lowStock = products.filter(p => p.stockQuantity <= p.minStockLevel).map(p => p.name);
  const totalRevenue = sales.reduce((acc, s) => acc + s.totalPrice, 0);
  const totalProfit = sales.reduce((acc, s) => acc + s.profit, 0);
  
  const prompt = `
    Você é um especialista em análise de negócios para um sistema de gestão comercial chamado SIGEC.
    Analise o seguinte resumo de dados e forneça um resumo executivo estratégico (máx. 200 palavras) em Português do Brasil.
    Concentre-se na saúde do estoque, lucratividade e recomendações acionáveis.
    
    Contexto dos Dados:
    - Receita Total: R$${totalRevenue.toFixed(2)}
    - Lucro Total: R$${totalProfit.toFixed(2)}
    - Margem de Lucro: ${safePercentage(totalProfit, totalRevenue).toFixed(1)}%
    - Itens com Estoque Baixo: ${lowStock.join(', ')}
    - Contagem de Pedidos Pendentes: ${orders.filter(o => o.status === OrderStatus.PENDING).length}
    - Produtos Mais Vendidos (por observação): Identifique a partir dos dados de vendas se possível ou generalize.

    Formate a resposta em Markdown com tópicos (bullet points) para insights principais.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Nenhum insight gerado.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Falha ao gerar insights. Verifique sua conexão ou chave de API.";
  }
};