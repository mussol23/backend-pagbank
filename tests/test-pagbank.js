// backend/tests/test-pagbank.js
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Carregar variáveis de ambiente
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PAGBANK_API_KEY = process.env.PAGBANK_API_KEY;

if (!PAGBANK_API_KEY) {
  console.error('❌ PAGBANK_API_KEY não encontrada no arquivo .env');
  process.exit(1);
}

console.log('🧪 Iniciando testes da integração PagBank...');
console.log('🔑 API Key configurada:', !!PAGBANK_API_KEY);

async function testarCriacaoPedidoPix() {
  console.log('\n📦 Testando criação de pedido PIX...');
  
  try {
    const dadosPedido = {
      reference_id: 'teste-pix-001',
      customer: {
        name: 'Cliente Teste',
        email: 'cliente@teste.com',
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
          name: 'Ingresso VIP - Teste',
          quantity: 1,
          unit_amount: 5000
        }
      ],
      qr_codes: [
        {
          amount: {
            value: 5000
          },
          expiration_date: new Date(Date.now() + 3600000).toISOString()
        }
      ]
    };

    const response = await fetch('https://sandbox.api.pagseguro.com/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAGBANK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dadosPedido)
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || 'Erro na API do PagBank');
    }

    console.log('✅ Pedido criado com sucesso!');
    console.log('📋 ID do pedido:', responseData.id);
    console.log('💰 Valor:', responseData.amount);
    console.log('📊 Status:', responseData.status);

    // Se for PIX, mostrar informações do QR Code
    if (responseData.qr_codes && responseData.qr_codes[0]) {
      const pixInfo = responseData.qr_codes[0];
      console.log('🔗 PIX QR Code URL:', pixInfo.qr_code?.links?.[0]?.href);
      console.log('📱 PIX QR Code:', pixInfo.qr_code?.text);
    }

    return responseData.id;

  } catch (error) {
    console.error('❌ Erro ao criar pedido:', error.message);
    if (error.response) {
      console.error('📄 Detalhes do erro:', error.response.data);
    }
    throw error;
  }
}

async function testarConsultaPedido(orderId) {
  console.log('\n🔍 Testando consulta de pedido...');
  
  try {
    const response = await fetch(`https://sandbox.api.pagseguro.com/orders/${orderId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${PAGBANK_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || 'Erro na API do PagBank');
    }

    console.log('✅ Pedido consultado com sucesso!');
    console.log('📋 ID:', responseData.id);
    console.log('📊 Status:', responseData.status);
    console.log('💰 Valor:', responseData.amount);

    return responseData;

  } catch (error) {
    console.error('❌ Erro ao consultar pedido:', error.message);
    throw error;
  }
}

async function testarCriacaoPedidoCartao() {
  console.log('\n💳 Testando criação de pedido com cartão...');
  
  try {
    const dadosPedido = {
      reference_id: 'teste-cartao-001',
      customer: {
        name: 'Cliente Teste',
        email: 'cliente@teste.com',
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
          name: 'Ingresso VIP - Cartão',
          quantity: 1,
          unit_amount: 5000
        }
      ],
      charges: [
        {
          reference_id: 'charge-cartao-001',
          description: 'Pagamento com cartão de crédito',
          amount: {
            value: 5000,
            currency: 'BRL'
          },
          payment_method: {
            type: 'CREDIT_CARD',
            installments: 1,
            capture: true,
            soft_descriptor: 'PulaKatraca',
            card: {
              number: '4111111111111111',
              exp_month: '03',
              exp_year: '2026',
              security_code: '123',
              holder: {
                name: 'Cliente Teste',
                tax_id: '12345678900'
              }
            }
          }
        }
      ]
    };

    const response = await fetch('https://sandbox.api.pagseguro.com/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAGBANK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dadosPedido)
    });

    const responseData = await response.json();

    if (!response.ok) {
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
    }

    return responseData.id;

  } catch (error) {
    console.error('❌ Erro ao criar pedido com cartão:', error.message);
    throw error;
  }
}

async function testarGeracaoTokenCartao() {
  console.log('\n💳 Testando geração de token do cartão...');
  
  try {
    const dadosCartao = {
      number: '4111111111111111',
      holder_name: 'Cliente Teste',
      exp_month: 12,
      exp_year: 2025,
      cvv: '123'
    };

    const response = await fetch('https://sandbox.api.pagseguro.com/cards', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAGBANK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        number: dadosCartao.number,
        exp_month: String(dadosCartao.exp_month).padStart(2, '0'),
        exp_year: String(dadosCartao.exp_year),
        security_code: dadosCartao.cvv,
        holder: {
          name: dadosCartao.holder_name
        }
      })
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || 'Erro na API do PagBank');
    }

    console.log('✅ Token do cartão gerado com sucesso!');
    console.log('🎫 Token:', responseData.id);

    return responseData.id;

  } catch (error) {
    console.error('❌ Erro ao gerar token do cartão:', error.message);
    throw error;
  }
}

async function executarTodosTestes() {
  try {
    // Teste 1: Criação de pedido PIX
    const orderIdPix = await testarCriacaoPedidoPix();
    
    // Teste 2: Consulta de pedido PIX
    await testarConsultaPedido(orderIdPix);
    
    // Teste 3: Criação de pedido com cartão
    const orderIdCartao = await testarCriacaoPedidoCartao();
    
    // Teste 4: Consulta de pedido com cartão
    await testarConsultaPedido(orderIdCartao);
    
    // Teste 5: Geração de token de cartão
    await testarGeracaoTokenCartao();

    console.log('\n🎉 Todos os testes foram executados com sucesso!');
    console.log('✅ Integração com PagBank funcionando corretamente.');

  } catch (error) {
    console.error('\n💥 Falha nos testes:', error.message);
    process.exit(1);
  }
}

// Executar testes
executarTodosTestes();
