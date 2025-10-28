// Mock da API Admin para desenvolvimento local
let mockBeneficiaries = [
  {
    id: 1,
    name: 'João Silva',
    email: 'joao@email.com',
    phone: '(11) 99999-9999',
    status: 'pending',
    document: { type: 'CPF', value: '123.456.789-00' },
    address: { city: 'São Paulo', state: 'SP' },
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Carlos Oliveira',
    email: 'carlos@email.com',
    phone: '(11) 77777-7777',
    status: 'pending',
    document: { type: 'CPF', value: '987.654.321-00' },
    address: { city: 'Rio de Janeiro', state: 'RJ' },
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    name: 'Ana Costa',
    email: 'ana@email.com',
    phone: '(11) 66666-6666',
    status: 'pending',
    document: { type: 'CPF', value: '555.444.333-00' },
    address: { city: 'Brasília', state: 'DF' },
    created_at: new Date().toISOString()
  }
];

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
    console.log('📋 Mock: Parâmetros recebidos:', params);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Tentar buscar do AuthService também
    try {
      const { AuthService } = await import('./AuthService.js');
      const authUsers = AuthService.mockUsers || [];
      console.log('📋 Mock: Usuários do AuthService:', authUsers.length);
      
      // Adicionar usuários do AuthService que não estão no mock
      authUsers.forEach(user => {
        if (user.verificationStatus === 'pending' && !mockBeneficiaries.find(b => b.email === user.email)) {
          mockBeneficiaries.push({
            id: mockBeneficiaries.length + 1,
            name: user.nome,
            email: user.email,
            phone: user.telefone || 'Não informado',
            status: 'pending',
            document: { type: 'CPF', value: 'Não informado' },
            address: { city: 'Não informado', state: 'Não informado' },
            created_at: user.createdAt || new Date().toISOString()
          });
        }
      });
    } catch (error) {
      console.warn('📋 Mock: Erro ao importar AuthService:', error);
    }
    
    // Filtrar por status se especificado
    let filteredBeneficiaries = mockBeneficiaries;
    if (params.status) {
      filteredBeneficiaries = mockBeneficiaries.filter(b => b.status === params.status);
      console.log(`📋 Mock: Filtrados por status '${params.status}':`, filteredBeneficiaries.length);
    }
    
    // Aplicar paginação
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const total = filteredBeneficiaries.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedBeneficiaries = filteredBeneficiaries.slice(startIndex, endIndex);
    
    console.log(`📋 Mock: Total: ${total}, Retornando: ${paginatedBeneficiaries.length}`);
    console.log('📋 Mock: Beneficiários:', paginatedBeneficiaries.map(b => ({ id: b.id, name: b.name, status: b.status })));
    
    return {
      beneficiaries: paginatedBeneficiaries,
      total: total,
      page: page,
      totalPages: Math.ceil(total / pageSize)
    };
  },

  async validateBeneficiary(id, { approved, reason }) {
    console.log(`🔄 Mock: ${approved ? 'Validando' : 'Rejeitando'} beneficiário ID ${id}`);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Encontrar beneficiário no mock
    const beneficiary = mockBeneficiaries.find(b => b.id === parseInt(id));
    if (!beneficiary) {
      throw new Error('Beneficiário não encontrado');
    }
    
    // Atualizar status
    const newStatus = approved ? 'validated' : 'rejected';
    beneficiary.status = newStatus;
    
    // Tentar atualizar no AuthService também
    try {
      const { AuthService } = await import('./AuthService.js');
      const user = AuthService.mockUsers.find(u => u.email === beneficiary.email);
      if (user) {
        user.verificationStatus = approved ? 'approved' : 'rejected';
        user.isVerified = approved;
        
        // Se for o usuário logado, atualizar também no localStorage
        const currentUser = AuthService.getUser();
        if (currentUser && currentUser.email === beneficiary.email) {
          currentUser.verificationStatus = approved ? 'approved' : 'rejected';
          currentUser.isVerified = approved;
          localStorage.setItem('adra_user', JSON.stringify(currentUser));
        }
      }
    } catch (error) {
      console.warn('🔄 Mock: Erro ao atualizar AuthService:', error);
    }
    
    console.log(`✅ Mock: Beneficiário ${beneficiary.name} (${beneficiary.email}) ${approved ? 'validado' : 'rejeitado'}`);
    
    return {
      success: true,
      message: `Beneficiário ${approved ? 'validado' : 'rejeitado'} com sucesso`,
      user: {
        id: beneficiary.id,
        name: beneficiary.name,
        email: beneficiary.email,
        status: newStatus
      }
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

// Função para adicionar novo usuário ao mock (chamada quando alguém se cadastra)
export const addNewBeneficiary = (userData) => {
  const newBeneficiary = {
    id: mockBeneficiaries.length + 1,
    name: userData.nome,
    email: userData.email,
    phone: userData.telefone || 'Não informado',
    status: 'pending',
    document: { type: 'CPF', value: 'Não informado' },
    address: { city: 'Não informado', state: 'Não informado' },
    created_at: new Date().toISOString()
  };
  
  // Verificar se já existe
  const exists = mockBeneficiaries.find(b => b.email === userData.email);
  if (!exists) {
    mockBeneficiaries.push(newBeneficiary);
    console.log('➕ Mock: Novo beneficiário adicionado:', newBeneficiary.name);
  }
  
  return newBeneficiary;
};