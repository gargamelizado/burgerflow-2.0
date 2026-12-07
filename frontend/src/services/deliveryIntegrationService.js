const API_URL = 'http://localhost:3006/api';

export const buscarStatusIntegracaoEntregas = async () => {
  const response = await fetch(`${API_URL}/integracoes/entregas/status`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });
  const contentType = response.headers.get('content-type');

  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    console.error('Resposta não JSON recebida:', text);
    throw new Error('A API retornou HTML em vez de JSON.');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Erro ao consultar integração de entregas.');
  }

  return data;
};
