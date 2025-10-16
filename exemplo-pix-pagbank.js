// backend/exemplo-pix-pagbank.js
// Exemplo específico para criar pedido PIX no PagBank

import fetch from 'node-fetch';

const PAGBANK_API_KEY = 'seu_token_do_pagbank_aqui';

async function criarPedidoPix() {
  console.log('🧪 Criando pedido PIX no PagBank...');
  
  try {
    const response = await fetch('https://sandbox.api.pagseguro.com/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAGBANK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        "reference_id": "ex-00001",
        "customer": {
          "name": "Jose da Silva",
          "email": "email@test.com",
          "tax_id": "12345678909",
          "phones": [
            {
              "country": "55",
              "area": "11",
              "number": "999999999",
              "type": "MOBILE"
            }
          ]
        },
        "items": [
          {
            "name": "nome do item",
            "quantity": 1,
            "unit_amount": 500
          }
        ],
        "qr_codes": [
          {
            "amount": {
              "value": 500
            },
            "expiration_date": "2024-12-31T20:15:59-03:00"
          }
        ],
        "shipping": {
          "address": {
            "street": "Avenida Brigadeiro Faria Lima",
            "number": "1384",
            "complement": "apto 12",
            "locality": "Pinheiros",
            "city": "São Paulo",
            "region_code": "SP",
            "country": "BRA",
            "postal_code": "01452002"
          }
        },
        "notification_urls": [
          "https://meusite.com/notificacoes"
        ]
      })
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('❌ Erro na API:', responseData);
      throw new Error(responseData.message || 'Erro na API do PagBank');
    }

    console.log('✅ Pedido PIX criado com sucesso!');
    console.log('📋 ID do pedido:', responseData.id);
    console.log('💰 Valor:', responseData.amount);
    console.log('📊 Status:', responseData.status);

    // Mostrar informações do PIX
    if (responseData.qr_codes && responseData.qr_codes[0]) {
      const pixInfo = responseData.qr_codes[0];
      console.log('🔗 PIX QR Code URL:', pixInfo.qr_code?.links?.[0]?.href);
      console.log('📱 PIX QR Code Text:', pixInfo.qr_code?.text);
      console.log('⏰ Expira em:', pixInfo.expiration_date);
    }

    return responseData;

  } catch (error) {
    console.error('❌ Erro ao criar pedido PIX:', error.message);
    throw error;
  }
}

// Exemplo de uso
criarPedidoPix()
  .then(data => {
    console.log('\n🎉 Pedido criado com sucesso!');
    console.log('📄 Dados completos:', JSON.stringify(data, null, 2));
  })
  .catch(error => {
    console.error('\n💥 Falha ao criar pedido:', error.message);
  });

export default criarPedidoPix;
