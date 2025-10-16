// backend/test-card-debug.js - Teste de cartão detalhado
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const PAGBANK_API_KEY = process.env.PAGBANK_API_KEY;

console.log('💳 Testando pagamento com CARTÃO...\n');

async function testarCartaoDetalhado() {
  const dadosPedido = {
    reference_id: `cartao-${Date.now()}`,
    customer: {
      name: 'Jose da Silva',
      email: 'jose.silva@teste.com',
      tax_id: '12345678909',
      phones: [{
        country: '55',
        area: '11',
        number: '999999999',
        type: 'MOBILE'
      }]
    },
    items: [{
      name: 'Ingresso Teste Cartão',
      quantity: 1,
      unit_amount: 5000
    }],
    charges: [{
      reference_id: `charge-${Date.now()}`,
      description: 'Pagamento com cartão de teste',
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
          exp_month: '12',
          exp_year: '2026',
          security_code: '123',
          holder: {
            name: 'Jose da Silva',
            tax_id: '12345678909'
          }
        }
      }
    }]
  };

  console.log('📄 Dados do pedido com cartão:');
  console.log(JSON.stringify(dadosPedido, null, 2));
  console.log('\n');

  try {
    const response = await fetch('https://sandbox.api.pagseguro.com/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAGBANK_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(dadosPedido)
    });

    console.log('📊 Status da resposta:', response.status);
    const responseData = await response.json();
    
    if (!response.ok) {
      console.error('❌ ERRO na API:');
      console.error(JSON.stringify(responseData, null, 2));
      if (responseData.error_messages) {
        console.error('\n⚠️  Mensagens de erro:');
        responseData.error_messages.forEach((msg, i) => {
          console.error(`  ${i + 1}. ${msg.description || msg.message || JSON.stringify(msg)}`);
        });
      }
      return;
    }

    console.log('✅ SUCESSO! Pedido com cartão criado:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('ID do pedido:', responseData.id);
    
    if (responseData.charges && responseData.charges[0]) {
      const charge = responseData.charges[0];
      console.log('\n💳 Informações do pagamento:');
      console.log('ID da cobrança:', charge.id);
      console.log('Status:', charge.status);
      console.log('Valor:', charge.amount?.value / 100, 'BRL');
      
      if (charge.payment_response) {
        console.log('Código de resposta:', charge.payment_response.code);
        console.log('Mensagem:', charge.payment_response.message);
      }
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ ERRO na requisição:');
    console.error('Mensagem:', error.message);
  }
}

testarCartaoDetalhado();

