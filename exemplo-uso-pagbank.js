// backend/exemplo-uso-pagbank.js
// Exemplo de como usar a nova API do PagBank

import fetch from 'node-fetch';

// Configurar o token do PagBank
const PAGBANK_API_KEY = 'seu_token_do_pagbank_aqui';

// Exemplo 1: Criar um pedido com PIX
async function exemploPedidoPix() {
  console.log('🧪 Exemplo: Criando pedido com PIX...');
  
  try {
    const response = await fetch('https://sandbox.api.pagseguro.com/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAGBANK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        reference_id: 'VIP001',
        customer: {
          name: 'João Silva',
          email: 'joao@exemplo.com',
          tax_id: '12345678900',
          phones: [
            {
              country: '55',
              area: '11',
              number: '999999999',
              type: 'MOBILE'
            }
          ]
        },
        items: [
          {
            name: 'Ingresso VIP',
            quantity: 1,
            unit_amount: 5000
          }
        ],
        qr_codes: [
          {
            amount: {
              value: 5000
            },
            expiration_date: new Date(Date.now() + 3600000).toISOString() // 1 hora
          }
        ]
      })
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || 'Erro na API do PagBank');
    }

    console.log('✅ Pedido PIX criado:', responseData);
    return responseData;
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Exemplo 2: Criar um pedido com cartão de crédito
async function exemploPedidoCartao() {
  console.log('🧪 Exemplo: Criando pedido com cartão...');
  
  try {
    // Primeiro, gerar token do cartão
    const tokenResponse = await devpagbank.gerarTokenCartao({
      Authorization: `Bearer ${PAGBANK_API_KEY}`,
      card: {
        number: '4111111111111111',
        holder_name: 'João Silva',
        exp_month: 12,
        exp_year: 2025,
        cvv: '123'
      }
    });

    const cardToken = tokenResponse.data.id;
    console.log('🎫 Token do cartão:', cardToken);

    // Agora criar o pedido com o token
    const response = await devpagbank.criarPedido({
      Authorization: `Bearer ${PAGBANK_API_KEY}`,
      amount: 5000,
      customer: {
        name: 'João Silva',
        email: 'joao@exemplo.com',
        document: '12345678900',
        type: 'individual'
      },
      items: [
        {
          amount: 5000,
          description: 'Ingresso VIP',
          quantity: 1,
          code: 'VIP002'
        }
      ],
      payments: [
        {
          payment_method: 'credit_card',
          amount: 5000,
          credit_card: {
            installments: 1,
            card_token: cardToken
          }
        }
      ]
    });

    console.log('✅ Pedido cartão criado:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Exemplo 3: Consultar status de um pedido
async function exemploConsultarPedido(orderId) {
  console.log('🧪 Exemplo: Consultando pedido...');
  
  try {
    const response = await devpagbank.consultarPedido({
      Authorization: `Bearer ${PAGBANK_API_KEY}`,
      orderId: orderId
    });

    console.log('✅ Pedido consultado:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Exemplo 4: Cancelar um pedido
async function exemploCancelarPedido(orderId) {
  console.log('🧪 Exemplo: Cancelando pedido...');
  
  try {
    const response = await devpagbank.cancelarPedido({
      Authorization: `Bearer ${PAGBANK_API_KEY}`,
      orderId: orderId
    });

    console.log('✅ Pedido cancelado:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Função para executar todos os exemplos
async function executarExemplos() {
  console.log('🚀 Iniciando exemplos de uso da API PagBank...\n');
  
  // Exemplo 1: PIX
  const pedidoPix = await exemploPedidoPix();
  
  if (pedidoPix) {
    console.log('\n---');
    
    // Exemplo 3: Consultar pedido PIX
    await exemploConsultarPedido(pedidoPix.id);
  }
  
  console.log('\n---');
  
  // Exemplo 2: Cartão
  const pedidoCartao = await exemploPedidoCartao();
  
  if (pedidoCartao) {
    console.log('\n---');
    
    // Exemplo 3: Consultar pedido cartão
    await exemploConsultarPedido(pedidoCartao.id);
    
    console.log('\n---');
    
    // Exemplo 4: Cancelar pedido cartão (apenas para demonstração)
    // await exemploCancelarPedido(pedidoCartao.id);
  }
  
  console.log('\n🎉 Exemplos concluídos!');
}

// Executar exemplos (descomente para testar)
// executarExemplos();

export {
  exemploPedidoPix,
  exemploPedidoCartao,
  exemploConsultarPedido,
  exemploCancelarPedido
};
