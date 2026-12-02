import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle } from 'lucide-react';
import { DB } from '../services/db';
import { PurchaseOrder, OrderStatus, Product, Supplier } from '../types';
import { formatCurrency } from '../utils/format';

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Order Form
  const [newOrderProduct, setNewOrderProduct] = useState('');
  const [newOrderQty, setNewOrderQty] = useState(1);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    const [ords, prods, sups] = await Promise.all([
      DB.orders.getAll(),
      DB.products.getAll(),
      DB.suppliers.getAll(),
    ]);
    setOrders(ords);
    setProducts(prods);
    setSuppliers(sups);
  };

  const resetOrderForm = () => {
    setNewOrderProduct('');
    setNewOrderQty(1);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.id === newOrderProduct);
    if (!product) return;

    if (!Number.isInteger(newOrderQty) || newOrderQty <= 0) {
      return;
    }

    const newOrder: PurchaseOrder = {
      id: `ord_${Date.now()}`,
      supplierId: product.supplierId,
      requestDate: new Date().toISOString().split('T')[0],
      expectedDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], // +7 days
      status: OrderStatus.PENDING,
      items: [{
        productId: product.id,
        quantity: newOrderQty,
        unitCost: product.costPrice
      }],
      totalCost: product.costPrice * newOrderQty
    };

    await DB.orders.add(newOrder);
    setIsModalOpen(false);
    resetOrderForm();
    await refreshData();
  };

  const handleReceiveOrder = async (id: string) => {
    await DB.orders.updateStatus(id, OrderStatus.RECEIVED);
    await refreshData();
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'bg-amber-100 text-amber-800';
      case OrderStatus.RECEIVED: return 'bg-green-100 text-green-800';
      case OrderStatus.CANCELLED: return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Pedidos de Compra</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} /> Novo Pedido
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {orders.map(order => {
            const supplier = suppliers.find(s => s.id === order.supplierId);
            return (
                <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">Pedido #{order.id.slice(-6)}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                {order.status}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">Fornecedor: {supplier?.name || 'Desconhecido'}</p>
                        <p className="text-sm text-gray-500">Solicitado: {order.requestDate} | Previsto: {order.expectedDate}</p>
                        <div className="mt-3">
                            {order.items.map((item, idx) => {
                                const p = products.find(x => x.id === item.productId);
                                return (
                                    <div key={idx} className="text-sm text-gray-800">
                                        {item.quantity}x {p?.name} @ {formatCurrency(item.unitCost)}
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        <span className="text-xl font-bold text-gray-900">{formatCurrency(order.totalCost)}</span>
                        {order.status === OrderStatus.PENDING && (
                            <button 
                                onClick={() => handleReceiveOrder(order.id)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                            >
                                <CheckCircle size={16} /> Marcar como Recebido
                            </button>
                        )}
                    </div>
                </div>
            );
        })}
        {orders.length === 0 && (
            <div className="text-center py-12 text-gray-400">Nenhum pedido de compra encontrado.</div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                <h3 className="text-lg font-semibold mb-4">Criar Pedido de Compra</h3>
                <form onSubmit={handleCreateOrder} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Produto para Pedir</label>
                        <select 
                            required 
                            className="w-full border rounded-lg px-3 py-2"
                            value={newOrderProduct}
                            onChange={(e) => setNewOrderProduct(e.target.value)}
                        >
                            <option value="">Selecionar Produto...</option>
                            {products.map(p => (
                                <option key={p.id} value={p.id}>{p.name} (Fornecedor: {suppliers.find(s=>s.id===p.supplierId)?.name})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
                        <input 
                            type="number" 
                            min="1" 
                            required 
                            className="w-full border rounded-lg px-3 py-2"
                            value={newOrderQty}
                            onChange={(e) => setNewOrderQty(Number(e.target.value))}
                        />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Criar Pedido</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};