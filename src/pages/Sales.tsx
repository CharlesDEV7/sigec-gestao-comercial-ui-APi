import React, { useState, useEffect } from 'react';
import { ShoppingCart, Check, AlertTriangle } from 'lucide-react';
import { DB } from '../services/db';
import { Product, Sale } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

interface SalesProps {
  currentUserId: string;
}

export const Sales: React.FC<SalesProps> = ({ currentUserId }) => {
  const [activeTab, setActiveTab] = useState<'pos' | 'history'>('pos');
  const [products, setProducts] = useState<Product[]>([]);
  const [salesHistory, setSalesHistory] = useState<Sale[]>([]);
  
  // POS State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    const [prods, sls] = await Promise.all([DB.products.getAll(), DB.sales.getAll()]);
    setProducts(prods);
    setSalesHistory(sls.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const handleSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    // BUG CORRIGIDO: ao apagar o campo de quantidade, `parseInt('')` retornava
    // NaN. Como qualquer comparação com NaN é `false`, a checagem de estoque
    // abaixo era sempre ignorada, e a venda seguia com quantidade/preço/lucro
    // NaN — e `DB.products.updateStock` gravava NaN como estoque permanente
    // do produto no localStorage, corrompendo o cadastro. Agora validamos
    // explicitamente que a quantidade é um inteiro positivo antes de prosseguir.
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setErrorMsg('Informe uma quantidade válida (número inteiro maior que zero).');
      return;
    }

    if (product.stockQuantity < quantity) {
      setErrorMsg(`Estoque insuficiente! Apenas ${product.stockQuantity} disponível.`);
      return;
    }

    const newSale: Sale = {
      id: `sale_${Date.now()}`,
      date: new Date().toISOString(),
      productId: product.id,
      quantity: quantity,
      totalPrice: product.sellingPrice * quantity,
      totalCost: product.costPrice * quantity,
      profit: (product.sellingPrice - product.costPrice) * quantity,
      sellerId: currentUserId
    };

    await DB.sales.add(newSale);
    setSuccessMsg(`Venda realizada com sucesso! Lucro: ${formatCurrency(newSale.profit)}`);
    setQuantity(1);
    setSelectedProductId('');
    await refreshData();

    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const selectedProduct = products.find(p => p.id === selectedProductId);

  return (
    <div className="space-y-6">
      <div className="flex space-x-4 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('pos')}
          className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'pos' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Nova Venda (PDV)
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`pb-3 px-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Histórico de Vendas
        </button>
      </div>

      {activeTab === 'pos' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <ShoppingCart className="text-blue-600" /> Registrar Venda
            </h2>

            {successMsg && (
              <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-lg flex items-center gap-2">
                <Check size={20} /> {successMsg}
              </div>
            )}
             {errorMsg && (
              <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
                <AlertTriangle size={20} /> {errorMsg}
              </div>
            )}

            <form onSubmit={handleSale} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Selecionar Produto</label>
                <select 
                  required 
                  className="w-full border rounded-lg px-4 py-3 bg-gray-50 focus:bg-white transition-colors"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                >
                  <option value="">-- Escolha um produto --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id} disabled={p.stockQuantity === 0}>
                      {p.name} - {formatCurrency(p.sellingPrice)} ({p.stockQuantity} em estoque)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade</label>
                   <input 
                    type="number" 
                    min="1" 
                    required 
                    className="w-full border rounded-lg px-4 py-3"
                    value={Number.isNaN(quantity) ? '' : quantity}
                    onChange={(e) => {
                      const parsed = parseInt(e.target.value, 10);
                      // Mantém o campo controlado sem travar em NaN enquanto o
                      // usuário apaga o valor para digitar um novo número; a
                      // validação real acontece em handleSale antes de gravar.
                      setQuantity(Number.isNaN(parsed) ? NaN : parsed);
                    }}
                   />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Preço Total</label>
                  <div className="w-full border rounded-lg px-4 py-3 bg-gray-100 text-gray-600 font-mono">
                    {selectedProduct ? formatCurrency(selectedProduct.sellingPrice * quantity) : formatCurrency(0)}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95">
                  Finalizar Venda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
              <tr>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Produto</th>
                <th className="px-6 py-4">Qtd</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Lucro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {salesHistory.map(sale => {
                const prod = products.find(p => p.id === sale.productId);
                return (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{formatDateTime(sale.date)}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{prod?.name || 'Produto Desconhecido'}</td>
                    <td className="px-6 py-4">{sale.quantity}</td>
                    <td className="px-6 py-4">{formatCurrency(sale.totalPrice)}</td>
                    <td className="px-6 py-4 text-green-600 font-medium">+{formatCurrency(sale.profit)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};