import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { DB } from '../services/db';
import { User } from '../types';

interface UsersPageProps {
  currentUserId: string;
}

export const UsersPage: React.FC<UsersPageProps> = ({ currentUserId }) => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    DB.users.getAll().then(setUsers);
  }, []);

  const handleDelete = async (user: User) => {
    if (user.id === currentUserId) {
      window.alert('Você não pode excluir o próprio usuário enquanto estiver conectado com ele.');
      return;
    }
    if (window.confirm(`Tem certeza que deseja excluir "${user.name}"?`)) {
      await DB.users.delete(user.id);
      const updated = await DB.users.getAll();
      setUsers(updated);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Gestão de Usuários</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4">Nome</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Função</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">{u.name}</td>
                <td className="px-6 py-4 text-gray-600">{u.email}</td>
                <td className="px-6 py-4"><span className="px-2 py-1 bg-gray-100 rounded text-xs">{u.role}</span></td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleDelete(u)}
                    className="text-gray-400 hover:text-red-600 transition-colors disabled:opacity-30 disabled:hover:text-gray-400"
                    disabled={u.id === currentUserId}
                    title={u.id === currentUserId ? 'Não é possível excluir o usuário atual' : 'Excluir usuário'}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
