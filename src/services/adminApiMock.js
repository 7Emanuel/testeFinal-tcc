// Mock da API Admin para desenvolvimento local
export const adminApiMock = {
  async login(password) {
    console.log('🔐 Mock: Tentando login com senha:', password);
    
    // Simular delay da rede
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (password === 'kahoot') {
      console.log('✅ Mock: Login bem-sucedido');
      return { ok: true, token: 'mock-token' };
    } else {
      console.log('❌ Mock: Senha incorreta');
      throw new Error('Senha incorreta');
    }
  },

  async logout() {
    console.log('🔓 Mock: Logout realizado');
    return { ok: true };
  },

  async beneficiaries(params = {}) {
    console.log('📋 Mock: Buscando beneficiários');
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      beneficiaries: [
        { id: 1, name: 'João Silva', email: 'joao@email.com', status: 'pending' },
        { id: 2, name: 'Maria Santos', email: 'maria@email.com', status: 'validated' }
      ],
      total: 2,
      page: 1,
      totalPages: 1
    };
  },

  async donations(params = {}) {
    console.log('💰 Mock: Buscando doações');
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      donations: [
        { id: 1, donor: 'Ana Costa', amount: 100, status: 'completed' },
        { id: 2, donor: 'Pedro Lima', amount: 50, status: 'pending' }
      ],
      total: 2,
      page: 1,
      totalPages: 1
    };
  },

  async requests(params = {}) {
    console.log('📝 Mock: Buscando solicitações');
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      requests: [
        { id: 1, requester: 'Carlos Oliveira', item: 'Alimentos', status: 'open' },
        { id: 2, requester: 'Sofia Mendes', item: 'Roupas', status: 'fulfilled' }
      ],
      total: 2,
      page: 1,
      totalPages: 1
    };
  }
};