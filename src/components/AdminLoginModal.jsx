import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { adminApi } from '../services/adminApi';
import { adminApiMock } from '../services/adminApiMock';

const AdminLoginModal = ({ isOpen, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!password.trim()) {
      setError('Informe a senha.');
      return;
    }
    setLoading(true);
    console.log('🔐 Iniciando login com senha:', password);
    console.log('🔐 API Base URL:', process.env.NODE_ENV);
    try {
      let result;
      try {
        result = await adminApi.login(password.trim());
        console.log('✅ Login realizado com sucesso via API:', result);
      } catch (apiError) {
        console.warn('⚠️ API externa falhou, usando mock:', apiError.message);
        result = await adminApiMock.login(password.trim());
        console.log('✅ Login realizado com sucesso via Mock:', result);
      }
      
      console.log('✅ Resultado completo:', JSON.stringify(result));
      setPassword('');
      console.log('🎯 Chamando onSuccess PRIMEIRO...');
      onSuccess?.(result);
      console.log('✅ onSuccess chamado com resultado:', result);
      // Pequeno delay para garantir que o onSuccess tenha efeito
      setTimeout(() => {
        console.log('🎯 Chamando onClose...');
        onClose?.();
        console.log('✅ onClose chamado');
      }, 100);
    } catch (err) {
      console.error('❌ Erro no login:', err);
      console.error('❌ Erro completo:', JSON.stringify(err));
      setError(err.message || 'Erro ao entrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Acesso do Administrador"
      size="sm"
      primaryAction={{ label: loading ? 'Entrando...' : 'Entrar', onClick: handleSubmit, disabled: loading }}
      secondaryAction={{ label: 'Cancelar', onClick: onClose, disabled: loading }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
          <input
            type="password"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        </div>
      </form>
    </Modal>
  );
};

export default AdminLoginModal;
