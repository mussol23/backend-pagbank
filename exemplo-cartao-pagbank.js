// backend/exemplo-cartao-pagbank.js
// Exemplo específico para criar pedido com cartão de crédito no PagBank

import fetch from 'node-fetch';

const PAGBANK_API_KEY = 'seu_token_do_pagbank_aqui';

async function criarPedidoCartao() {
  console.log('🧪 Criando pedido com cartão de crédito no PagBank...');
  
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
            "reference_id": "referencia do item",
            "name": "nome do item",
            "quantity": 1,
            "unit_amount": 500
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
        ],
        "charges": [
          {
            "reference_id": "MY-ID-123",
            "description": "Motivo de pagamento",
            "amount": {
              "value": 1000,
              "currency": "BRL"
            },
            "payment_method": {
              "type": "CREDIT_CARD",
              "installments": 1,
              "capture": true,
              "soft_descriptor": "Loja do meu teste",
              "card": {
                "number": "4111111111111111",
                "exp_month": "03",
                "exp_year": "2026",
                "security_code": "123",
                "holder": {
                  "name": "Jose da Silva",
                  "tax_id": "65544332211"
                }
              }
            },
            "sub_merchant": {
              "reference_id": "MY-ID",
              "name": "Razão Social / Nome completo",
              "tax_id": "42167200803",
              "mcc": "155",
              "address": {
                "country": "BRA",
                "region_code": "SP",
                "city": "Sao Paulo",
                "postal_code": "01452002",
                "street": "Avenida Brigadeiro Faria Lima",
                "number": "1384",
                "locality": "Pinheiros",
                "complement": "Apto 16"
              },
              "phones": [
                {
                  "country": "55",
                  "area": "11",
                  "number": "98877887788",
                  "type": "MOBILE"
                }
              ]
            },
            "notification_urls": [
              "https://yourserver.com/nas_ecommerce/277be731-3b7c-4dac-8c4e-4c3f4a1fdc46/"
            ]
          }
        ]
      })
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('❌ Erro na API:', responseData);
      throw new Error(responseData.message || 'Erro na API do PagBank');
    }

    console.log('✅ Pedido com cartão criado com sucesso!');
    console.log('📋 ID do pedido:', responseData.id);
    console.log('💰 Valor:', responseData.amount);
    console.log('📊 Status:', responseData.status);

    // Mostrar informações da cobrança
    if (responseData.charges && responseData.charges[0]) {
      const charge = responseData.charges[0];
      console.log('💳 Status do pagamento:', charge.status);
      console.log('💳 ID da cobrança:', charge.id);
      console.log('💳 Valor cobrado:', charge.amount?.value);
    }

    return responseData;

  } catch (error) {
    console.error('❌ Erro ao criar pedido com cartão:', error.message);
    throw error;
  }
}

// Exemplo de uso
criarPedidoCartao()
  .then(data => {
    console.log('\n🎉 Pedido criado com sucesso!');
    console.log('📄 Dados completos:', JSON.stringify(data, null, 2));
  })
  .catch(error => {
    console.error('\n💥 Falha ao criar pedido:', error.message);
  });

export default criarPedidoCartao;
