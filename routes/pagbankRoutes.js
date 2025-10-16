// backend/routes/pagbankRoutes.js
import express from 'express';
import fetch from 'node-fetch';
import { createClient } from '@supabase/supabase-js';
import PagbankService from '../services/pagbankService.js';

const router = express.Router();

// Função auxiliar para obter cliente Supabase (lazy initialization)
function getSupabaseClient() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.warn('⚠️ Supabase não configurado. Funcionalidades de webhook podem não funcionar.');
    return null;
  }
  
  return createClient(supabaseUrl, supabaseKey);
}

/**
 * Criar um pedido/pagamento
 * POST /api/payments
 */
router.post('/', async (req, res) => {
  try {
    // Ler a chave dinamicamente
    const PAGBANK_API_KEY = process.env.PAGBANK_API_KEY;
    
    // Validação da API key antes de qualquer chamada externa
    if (!PAGBANK_API_KEY || typeof PAGBANK_API_KEY !== 'string') {
      return res.status(500).json({
        success: false,
        error: 'PAGBANK_API_KEY ausente no backend. Defina no arquivo backend/.env e reinicie o servidor.'
      });
    }

    const { reference_id, customer, items, qr_codes, charges } = req.body;

    // ✅ Validação básica - deve ter customer, items e pelo menos um método de pagamento (qr_codes ou charges)
    if (!customer || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Dados incompletos. Verifique customer e items.'
      });
    }

    // Validar se tem método de pagamento (PIX ou cartão)
    if (!qr_codes && !charges) {
      return res.status(400).json({
        success: false,
        error: 'Método de pagamento não especificado. Inclua qr_codes (PIX) ou charges (cartão).'
      });
    }

    console.log("💳 Dados do pedido recebidos:", JSON.stringify(req.body, null, 2));

    // Instanciar o service com a chave válida
    const pagbankService = new PagbankService(PAGBANK_API_KEY);
    
    // Enviar direto para a API do PagBank (o payload já está no formato correto)
    const response = await fetch(`${pagbankService.baseUrl}/orders`, {
      method: 'POST',
      headers: pagbankService.getHeaders(),
      body: JSON.stringify(req.body)
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error('❌ Erro da API PagBank:', responseData);
      return res.status(response.status).json({
        success: false,
        error: responseData.error_messages?.[0]?.description || responseData.message || 'Erro na API do PagBank',
        details: responseData
      });
    }

    console.log("✅ Pedido criado com sucesso:", responseData);
    
    // Log dos links do QR Code para debug
    if (responseData.qr_codes && responseData.qr_codes[0]?.links) {
      console.log("🔗 Links do QR Code:", JSON.stringify(responseData.qr_codes[0].links, null, 2));
    }

    // Retornar a resposta do PagBank
    return res.status(201).json(responseData);

  } catch (error) {
    console.error('❌ Erro ao processar pagamento:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Erro interno do servidor',
      details: error.details || {}
    });
  }
});

/**
 * Consultar status de um pedido
 * GET /api/payments/:orderId
 */
router.get('/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const PAGBANK_API_KEY = process.env.PAGBANK_API_KEY;
    if (!PAGBANK_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'PAGBANK_API_KEY ausente no backend.'
      });
    }

    const pagbankService = new PagbankService(PAGBANK_API_KEY);
    const responseData = await pagbankService.consultarPedido(orderId);

    return res.status(200).json({
      success: true,
      order: responseData
    });

  } catch (error) {
    console.error('❌ Erro ao consultar pedido:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Erro ao consultar pedido'
    });
  }
});

/**
 * Cancelar um pedido
 * POST /api/payments/:orderId/cancel
 */
router.post('/:orderId/cancel', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const PAGBANK_API_KEY = process.env.PAGBANK_API_KEY;
    if (!PAGBANK_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'PAGBANK_API_KEY ausente no backend.'
      });
    }

    const pagbankService = new PagbankService(PAGBANK_API_KEY);
    const responseData = await pagbankService.cancelarPedido(orderId);

    return res.status(200).json({
      success: true,
      message: 'Pedido cancelado com sucesso',
      order: responseData
    });

  } catch (error) {
    console.error('❌ Erro ao cancelar pedido:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Erro ao cancelar pedido'
    });
  }
});

/**
 * Gerar token do cartão
 * POST /api/payments/generate-card-token
 */
router.post('/generate-card-token', async (req, res) => {
  try {
    const { card } = req.body;

    if (!card) {
      return res.status(400).json({
        success: false,
        error: 'Objeto card ausente no body'
      });
    }

    const { number, holder_name, exp_month, exp_year, cvv } = card;

    if (!number || !holder_name || !exp_month || !exp_year || !cvv) {
      return res.status(400).json({
        success: false,
        error: 'Dados do cartão incompletos'
      });
    }

    const PAGBANK_API_KEY = process.env.PAGBANK_API_KEY;
    if (!PAGBANK_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'PAGBANK_API_KEY ausente no backend.'
      });
    }

    // Gerar token do cartão usando a API do PagBank
    const response = await fetch('https://sandbox.api.pagseguro.com/cards', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${PAGBANK_API_KEY}`
      },
      body: JSON.stringify({
        number,
        exp_month: String(exp_month).padStart(2, '0'),
        exp_year: String(exp_year),
        security_code: cvv,
        holder: {
          name: holder_name
        }
      })
    });

    const cardTokenData = await response.json();

    if (!response.ok) {
      console.error('❌ Erro na API do PagBank:', cardTokenData);
      return res.status(response.status).json({
        success: false,
        error: cardTokenData.message || 'Erro na API do PagBank'
      });
    }

    return res.status(200).json({
      success: true,
      card_token: cardTokenData.id
    });

  } catch (error) {
    console.error('❌ Erro ao gerar token do cartão:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Erro interno do servidor'
    });
  }
});

/**
 * Webhook do PagBank para receber notificações de status de pagamento
 * POST /api/payments/webhook
 */
router.post('/webhook', async (req, res) => {
  try {
    console.log('🔔 Webhook PagBank recebido:', JSON.stringify(req.body, null, 2));
    
    // O PagBank envia o payload completo diretamente, não em { type, data }
    const payload = req.body;
    
    // Validar se é um webhook válido do PagBank
    if (!payload || !payload.id) {
      console.log('❌ Webhook inválido: dados ausentes');
      return res.status(200).json({ success: false, error: 'Dados do webhook inválidos' });
    }

    // ✅ RESPONDER 200 OK IMEDIATAMENTE (evita timeout com muitos ingressos)
    res.status(200).json({ success: true, message: 'Webhook recebido' });
    
    // ✅ PROCESSAR EM BACKGROUND (não bloqueia resposta)
    setImmediate(async () => {
      try {
        console.log(`⚡ Iniciando processamento em background...`);
        
        // Verificar se tem charges (transação)
        if (payload.charges && payload.charges.length > 0) {
          const charge = payload.charges[0];
          const status = charge.status;
          
          console.log(`📦 Processando webhook para Order: ${payload.id}, Charge: ${charge.id}, Status: ${status}`);
          
          // Processar baseado no status
          switch (status) {
            case 'PAID':
              await handlePaymentPaid(payload);
              break;
            case 'DECLINED':
            case 'CANCELED':
              await handlePaymentFailed(payload);
              break;
            case 'AUTHORIZED':
            case 'IN_ANALYSIS':
              await handlePaymentPending(payload);
              break;
            default:
              console.log(`ℹ️  Status não tratado: ${status}`);
          }
        } else {
          console.log('ℹ️  Webhook recebido sem charges (possivelmente order.created)');
          await handleOrderCreated(payload);
        }
        
        console.log(`✅ Processamento em background concluído para Order: ${payload.id}`);
      } catch (bgError) {
        console.error('❌ Erro no processamento em background:', bgError);
      }
    });

  } catch (error) {
    console.error('❌ Erro ao receber webhook:', error);
    // Mesmo com erro, retornar 200 para evitar reenvios do PagBank
    return res.status(200).json({ success: false, error: 'Erro interno' });
  }
});

// Funções auxiliares para processar webhooks e atualizar banco de dados
async function handlePaymentPaid(payload) {
  const { id, customer, charges, qr_codes } = payload;
  const charge = charges?.[0];
  const qrCode = qr_codes?.[0];
  const paymentMethod = charge?.payment_method?.type || 'unknown';
  
  // Para PIX, usar ID do QR Code; para Cartão, usar ID da Charge
  const transactionId = paymentMethod === 'PIX' && qrCode ? qrCode.id : charge.id;
  
  console.log(`✅ PAGAMENTO APROVADO! ID: ${id}`);
  console.log(`💳 Método: ${paymentMethod}`);
  console.log(`🔑 Transaction ID: ${transactionId}`);
  console.log(`👤 Cliente: ${customer?.name || 'N/A'}`);
  
  try {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    
    // 1. Buscar order pelo pagbank_order_id
    const { data: orders, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('pagbank_order_id', id)
      .single();

    if (orderError && orderError.code !== 'PGRST116') {
      console.error('❌ Erro ao buscar order:', orderError);
      return;
    }

    if (orders) {
      console.log(`💰 Valor total da ordem: R$ ${orders.total_amount}`);
      
      // 2. Atualizar status do order para paid
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', orders.id);

      if (updateError) {
        console.error('❌ Erro ao atualizar order:', updateError);
      } else {
        console.log('✅ Order atualizado para paid:', orders.id);
      }

      // 3. Atualizar transactions (mantém valor original do ingresso)
      console.log(`🔍 Buscando transactions pendentes para order_id: ${orders.id}`);
      
      // Primeiro, listar transactions existentes para debug
      const { data: existingTrx } = await supabase
        .from('transactions')
        .select('id, pagbank_transaction_id, status, amount, order_id')
        .eq('order_id', orders.id);
      
      console.log(`🔍 Transactions existentes:`, existingTrx?.length || 0);
      if (existingTrx) {
        existingTrx.forEach(t => {
          console.log(`   - ID: ${t.id}, Status: ${t.status}, Amount: R$ ${t.amount}, PagBank ID: ${t.pagbank_transaction_id}`);
        });
      }
      
      const { data: updatedTransactions, error: transactionError } = await supabase
        .from('transactions')
        .update({
          status: 'completed',
          paid_at: charge.paid_at || new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('order_id', orders.id)
        .eq('status', 'pending')
        .select();

      if (transactionError) {
        console.error('❌ Erro ao atualizar transactions:', transactionError);
      } else {
        console.log(`✅ ${updatedTransactions?.length || 0} transactions atualizadas para completed`);
        if (updatedTransactions && updatedTransactions.length > 0) {
          updatedTransactions.forEach(t => {
            console.log(`   - Atualizada: ID ${t.id}, Amount: R$ ${t.amount}`);
          });
        }
      }

      // 4. Gerar tickets automaticamente APENAS SE ATUALIZOU TRANSACTIONS
      // (Evita duplicação quando cartão já foi processado pelo frontend)
      if (updatedTransactions && updatedTransactions.length > 0) {
        console.log('🎫 Gerando tickets para transactions recém-atualizadas...');
        
        const orderMetadata = orders.metadata || {};
        const orderItems = orderMetadata.items || [];
        
        if (orderItems.length > 0) {
          const ticketsRows = [];
          
          orderItems.forEach((item) => {
            const qty = Number(item.quantity || 1);
            const unitReais = Number((item.amount / 100).toFixed(2));
            
            for (let i = 0; i < qty; i++) {
              const qrCodeTicket = `PLKTK_${orders.event_id}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
              ticketsRows.push({
                user_id: orders.user_id,
                event_id: orders.event_id,
                price: unitReais,
                status: 'active',
                qr_code: qrCodeTicket,
                ticket_type: item.name || item.description || 'Ingresso',
                metadata: {
                  order_id: orders.id,
                  pagbank_order_id: id,
                  payment_id: transactionId,
                  item: {
                    code: item.code,
                    amount_cents: item.amount
                  }
                }
              });
            }
          });

          if (ticketsRows.length > 0) {
            const { data: ticketsInserted, error: ticketsErr } = await supabase
              .from('tickets')
              .insert(ticketsRows)
              .select('id, status, qr_code');

            if (ticketsErr) {
              console.error('❌ Erro ao criar tickets:', ticketsErr);
            } else {
              console.log(`✅ ${ticketsInserted?.length || 0} tickets gerados automaticamente pelo webhook!`);
            }
          }
        }
      } else {
        console.log('ℹ️  Nenhuma transaction foi atualizada (pagamento já processado anteriormente)');
        console.log('ℹ️  Tickets já devem existir - pulando geração de tickets');
      }
    } else {
      console.log('⚠️  Order não encontrado no banco com pagbank_order_id:', id);
    }
  } catch (error) {
    console.error('❌ Erro ao processar pagamento aprovado:', error);
  }
}

async function handlePaymentFailed(data) {
  const { id, amount, payment_method, failure_reason, charges } = data;
  console.log(`❌ FALHA NO PAGAMENTO! ID: ${id}`);
  console.log(`💰 Valor: R$ ${(amount?.value || 0) / 100}`);
  console.log(`💳 Método: ${payment_method}`);
  console.log(`🚫 Motivo: ${failure_reason || 'Não informado'}`);
  
  try {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    
    // Buscar order pelo ID do PagBank
    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .eq('pagbank_order_id', id)
      .single();

    if (orders) {
      // Atualizar status do order para failed
      await supabase
        .from('orders')
        .update({
          payment_status: 'failed',
          updated_at: new Date().toISOString()
        })
        .eq('id', orders.id);

      console.log('✅ Order atualizado para failed:', orders.id);

      // Atualizar transaction
      const charge = charges?.[0];
      if (charge) {
        await supabase
          .from('transactions')
          .upsert({
            order_id: orders.id,
            user_id: orders.user_id,
            buyer_id: orders.user_id,
            event_id: orders.event_id,
            pagbank_transaction_id: charge.id,
            amount: (charge.amount?.value || amount?.value || 0) / 100,
            status: 'failed',
            payment_method: (charge.payment_method?.type || payment_method || 'unknown').toLowerCase(),
            failure_reason: failure_reason,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'pagbank_transaction_id'
          });

        console.log('✅ Transaction atualizada para failed');
      }
    }
  } catch (error) {
    console.error('❌ Erro ao processar falha de pagamento:', error);
  }
}

async function handlePaymentPending(data) {
  const { id, amount, payment_method, qr_codes, charges } = data;
  console.log(`⏳ PAGAMENTO PENDENTE! ID: ${id}`);
  console.log(`💰 Valor: R$ ${(amount?.value || 0) / 100}`);
  console.log(`💳 Método: ${payment_method}`);
  
  try {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    
    // Buscar order pelo ID do PagBank
    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .eq('pagbank_order_id', id)
      .single();

    if (orders) {
      // Atualizar status do order para pending
      await supabase
        .from('orders')
        .update({
          payment_status: 'pending',
          updated_at: new Date().toISOString()
        })
        .eq('id', orders.id);

      console.log('✅ Order mantido como pending:', orders.id);

      // Criar ou atualizar transaction
      const charge = charges?.[0];
      const qrCode = qr_codes?.[0];
      
      if (charge || qrCode) {
        await supabase
          .from('transactions')
          .upsert({
            order_id: orders.id,
            user_id: orders.user_id,
            buyer_id: orders.user_id,
            event_id: orders.event_id,
            pagbank_transaction_id: charge?.id || qrCode?.id || id,
            amount: (charge?.amount?.value || qrCode?.amount?.value || amount?.value || 0) / 100,
            status: 'pending',
            payment_method: (charge?.payment_method?.type || 'pix').toLowerCase(),
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'pagbank_transaction_id'
          });

        console.log('✅ Transaction criada/atualizada como pending');
      }
    }
  } catch (error) {
    console.error('❌ Erro ao processar pagamento pendente:', error);
  }
}

async function handleOrderCancelled(data) {
  const { id, status, amount } = data;
  console.log(`🚫 PEDIDO CANCELADO! ID: ${id}`);
  console.log(`📦 Status: ${status}`);
  console.log(`💰 Valor: R$ ${(amount?.value || 0) / 100}`);
  
  try {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    
    // Buscar order pelo ID do PagBank
    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .eq('pagbank_order_id', id)
      .single();

    if (orders) {
      // Atualizar status do order para cancelled
      await supabase
        .from('orders')
        .update({
          payment_status: 'cancelled',
          canceled_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', orders.id);

      console.log('✅ Order atualizado para cancelled:', orders.id);

      // Atualizar todas as transactions relacionadas
      await supabase
        .from('transactions')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('order_id', orders.id);

      console.log('✅ Transactions atualizadas para cancelled');
    }
  } catch (error) {
    console.error('❌ Erro ao processar cancelamento:', error);
  }
}

async function handleOrderCreated(data) {
  const { id, status, amount, customer, reference_id } = data;
  console.log(`📦 PEDIDO CRIADO! ID: ${id}`);
  console.log(`📦 Status: ${status}`);
  console.log(`💰 Valor: R$ ${(amount?.value || 0) / 100}`);
  console.log(`👤 Cliente: ${customer?.name || 'N/A'}`);
  console.log(`🔗 Reference ID: ${reference_id}`);
  
  // Apenas loga, pois o order já foi criado pelo frontend
  // Mas podemos atualizar com o ID do PagBank se necessário
  try {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    
    if (reference_id) {
      // Tentar encontrar o order pelo reference_id local
      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .eq('order_code', reference_id)
        .single();

      if (orders && !orders.pagbank_order_id) {
        // Atualizar com o ID do PagBank
        await supabase
          .from('orders')
          .update({
            pagbank_order_id: id,
            updated_at: new Date().toISOString()
          })
          .eq('id', orders.id);

        console.log('✅ Order vinculado ao PagBank ID:', id);
      }
    }
  } catch (error) {
    console.error('❌ Erro ao processar criação de pedido:', error);
  }
}

// Função auxiliar para extrair informações do PIX
function extractPixInfo(responseData) {
  if (!responseData || !responseData.payments) {
    return undefined;
  }

  const pixPayment = responseData.payments.find(p => p.payment_method === 'pix');
  if (!pixPayment || !pixPayment.pix) {
    return undefined;
  }

  return {
    status: pixPayment.status,
    qr_code: pixPayment.pix.qr_code,
    qr_code_url: pixPayment.pix.qr_code_url,
    qr_code_base64: pixPayment.pix.qr_code_base64,
    emv: pixPayment.pix.emv,
    expires_at: pixPayment.pix.expires_at
  };
}

export default router;
