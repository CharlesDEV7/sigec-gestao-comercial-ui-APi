import React, { useRef, useState } from 'react';
import { DownloadCloud, UploadCloud, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { DB } from '../services/db';

export const Backup: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = () => {
    const json = DB.backup.export();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `sigec-backup-${timestamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite selecionar o mesmo arquivo de novo depois
    if (!file) return;

    const confirmed = window.confirm(
      'Restaurar um backup substitui TODOS os dados atuais (produtos, fornecedores, usuários, pedidos e vendas). Deseja continuar?'
    );
    if (!confirmed) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        DB.backup.import(String(reader.result));
        setMessage({ type: 'success', text: 'Backup restaurado com sucesso! Recarregando o sistema...' });
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Falha ao restaurar o backup.' });
      }
    };
    reader.onerror = () => {
      setMessage({ type: 'error', text: 'Não foi possível ler o arquivo selecionado.' });
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold text-gray-800">Backup e Restauração</h2>
      <p className="text-sm text-gray-500">
        O SIGEC armazena todos os dados localmente neste navegador. Limpar os dados de navegação,
        trocar de computador ou reinstalar o navegador apaga tudo permanentemente. Use esta página
        para baixar uma cópia de segurança periodicamente ou para restaurar um backup existente.
      </p>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 text-sm ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div className="flex items-center gap-2 text-gray-800 font-semibold">
            <DownloadCloud className="text-blue-600" size={22} />
            Exportar backup
          </div>
          <p className="text-sm text-gray-500">
            Gera um arquivo .json com todos os produtos, fornecedores, usuários, pedidos e vendas atuais.
          </p>
          <button
            onClick={handleExport}
            className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Baixar backup (.json)
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div className="flex items-center gap-2 text-gray-800 font-semibold">
            <UploadCloud className="text-indigo-600" size={22} />
            Restaurar backup
          </div>
          <p className="text-sm text-gray-500">
            Substitui todos os dados atuais pelos dados de um arquivo de backup exportado anteriormente.
          </p>
          <button
            onClick={handleImportClick}
            className="w-full bg-white border border-gray-300 text-gray-700 font-medium py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Selecionar arquivo de backup...
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
};
