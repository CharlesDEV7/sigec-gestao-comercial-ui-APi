import React, { useEffect, useState } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { AlertTriangle, TrendingUp, Package, DollarSign, Sparkles, RefreshCw } from 'lucide-react';
import { DB } from '../services/db';
import { generateBusinessInsights } from '../services/geminiService';
import { Product, Sale, PurchaseOrder, OrderStatus } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

const daysUntilExpiry = (expiryDate: string): number => {
  const today = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const Dashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [insight, setInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      const [prods, sls, ords] = await Promise.all([
        DB.products.getAll(),
        DB.sales.getAll(),
        DB.orders.getAll(),
      ]);
      setProducts(prods);
      setSales(sls);
      setOrders(ords);
    };
    loadDashboard();
  }, []);

  const lowStockProducts = products.filter(p => p.stockQuantity <= p.minStockLevel);

  // BUG CORRIGIDO: antes, qualquer produto com diffDays <= 90 (incluindo
  // valores bem negativos, ou seja, já vencido há meses) caía na mesma lista
  // e era rotulado "Vence em Breve", o que é enganoso. Agora separamos
  // produtos já vencidos dos que vencem nos próximos 90 dias.
  const expiredProducts = products.filter(p => daysUntilExpiry(p.expiryDate) < 0);
  const expiringSoon = products.filter(p => {
    const diffDays = daysUntilExpiry(p.expiryDate);
    return diffDays >= 0 && diffDays <= 90;
  });

  const totalRevenue = sales.reduce((acc, s) => acc + s.totalPrice, 0);
  const totalProfit = sales.reduce((acc, s) => acc + s.profit, 0);

  // Prepare Chart Data
  const salesData = sales.map(s => ({
    name: new Date(s.date).toLocaleDateString('pt-BR'),
    amount: s.totalPrice,
    profit: s.profit
  })).slice(-7); // Last 7 sales for simplicity

  const handleGenerateInsight = async () => {
    setLoadingInsight(true);
    const text = await generateBusinessInsights(products, sales, orders);
    setInsight(text);
    setLoadingInsight(false);
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Receita Total</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totalRevenue)}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <DollarSign size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Lucro Líquido</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totalProfit)}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <TrendingUp size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Alertas de Estoque</p>
              <h3 className="text-2xl font-bold text-red-600 mt-2">{lowStockProducts.length}</h3>
            </div>
            <div className="p-2 bg-red-50 rounded-lg text-red-600">
              <AlertTriangle size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Pedidos Pendentes</p>
              <h3 className="text-2xl font-bold text-amber-600 mt-2">
                {orders.filter(o => o.status === OrderStatus.PENDING).length}
              </h3>
            </div>
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <Package size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Gemini Insight Section */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="text-indigo-600" size={24} />
            <h2 className="text-lg font-semibold text-indigo-900">Inteligência de Negócios IA</h2>
          </div>
          <button 
            onClick={handleGenerateInsight}
            disabled={loadingInsight}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {loadingInsight ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
            {loadingInsight ? 'Analisando...' : 'Gerar Insights'}
          </button>
        </div>
        
        {insight ? (
          <div className="prose prose-sm max-w-none text-indigo-900 bg-white p-4 rounded-lg shadow-sm">
             <div className="whitespace-pre-line leading-relaxed">{insight}</div>
          </div>
        ) : (
          <p className="text-indigo-700/70 text-sm">
            Clique em gerar para analisar seu giro de estoque, lucratividade e receber recomendações de reposição alimentadas pelo Gemini.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Tendência de Vendas Recentes</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#4F46E5" strokeWidth={2} name="Receita" />
                <Line type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={2} name="Lucro" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 overflow-auto max-h-96">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Alertas Críticos</h3>
          <div className="space-y-4">
            {lowStockProducts.length === 0 && expiredProducts.length === 0 && expiringSoon.length === 0 && (
              <p className="text-gray-500 text-sm italic">Sem alertas críticos. Operações fluindo bem.</p>
            )}
            {lowStockProducts.map(p => (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                <AlertTriangle className="text-red-600 flex-shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-red-900">Estoque Baixo: {p.name}</p>
                  <p className="text-xs text-red-700">Restam apenas {p.stockQuantity} (Min: {p.minStockLevel})</p>
                </div>
              </div>
            ))}
            {expiredProducts.map(p => (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                <AlertTriangle className="text-red-600 flex-shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-red-900">Vencido: {p.name}</p>
                  <p className="text-xs text-red-700">Venceu em {formatDate(p.expiryDate)}</p>
                </div>
              </div>
            ))}
            {expiringSoon.map(p => (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-amber-900">Vence em Breve: {p.name}</p>
                  <p className="text-xs text-amber-700">Vence em {formatDate(p.expiryDate)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};