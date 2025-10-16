// backend/test-debug.js - Teste detalhado para debug
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Carregar variáveis de ambiente
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const PAGBANK_API_KEY = process.env.PAGBANK_API_KEY;

console.log('🔍 Debug da Integração PagBank\n');
console.log('🔑 API Key configurada:', !!PAGBANK_API_KEY);
console.log('🔑 API Key começa com:', PAGBANK_API_KEY ? PAGBANK_API_KEY.substring(0, 10) + '...' : 'não configurada');
console.log('🌐 Ambiente: Sandbox (teste)\n');

async function testarPixDetalhado() {
  console.log('📦 Testando criação de pedido PIX com detalhes completos...\n');
  
  const dadosPedido = {
    reference_id: `teste-${Date.now()}`,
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
      name: 'Ingresso Teste',
      quantity: 1,
      unit_amount: 5000
    }],
    qr_codes: [{
      amount: {
        value: 5000
      },
      expiration_date: new Date(Date.now() + 3600000).toISOString()
    }]
  };

  console.log('📄 Dados do pedido:');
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
    console.log('📊 Status text:', response.statusText);
    console.log('');

    const responseData = await response.json();
    
    if (!response.ok) {
      console.error('❌ ERRO na API do PagBank:');
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('Status:', response.status);
      console.error('Resposta completa:');
      console.error(JSON.stringify(responseData, null, 2));
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      
      if (responseData.error_messages) {
        console.error('\n⚠️  Mensagens de erro:');
        responseData.error_messages.forEach((msg, i) => {
          console.error(`  ${i + 1}. ${msg.description || msg.message || JSON.stringify(msg)}`);
        });
      }
      
      return;
    }

    console.log('✅ SUCESSO! Pedido criado:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('ID:', responseData.id);
    console.log('Status:', responseData.status);
    console.log('Valor:', responseData.amount || responseData.qr_codes?.[0]?.amount);
    
    if (responseData.qr_codes && responseData.qr_codes[0]) {
      console.log('\n💰 Informações do PIX:');
      console.log('QR Code Text:', responseData.qr_codes[0].text?.substring(0, 50) + '...');
      if (responseData.qr_codes[0].links) {
        console.log('QR Code Link:', responseData.qr_codes[0].links[0]?.href);
      }
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ ERRO na requisição:');
    console.error('Mensagem:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Executar teste
testarPixDetalhado();

