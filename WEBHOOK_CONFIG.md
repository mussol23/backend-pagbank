# ⚙️ Configuração do Webhook PagBank

Este backend agora suporta receber webhooks do PagBank para atualizar automaticamente as tabelas `orders` e `transactions` no Supabase.

## 📋 Pré-requisitos

### 1. Instalar Dependências

```bash
cd backend
npm install
```

Isso instalará automaticamente o `@supabase/supabase-js` que foi adicionado ao `package.json`.

### 2. Configurar Variáveis de Ambiente

Adicione as seguintes variáveis ao arquivo `backend/.env`:

```env
# PagBank API Configuration
PAGBANK_API_KEY=seu_token_do_pagbank_aqui

# Supabase Configuration (necessário para webhooks)
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_publica_do_supabase

# Server Configuration
PORT=3000
NODE_ENV=development
```

### 3. Configurar Webhook no PagBank

1. Acesse o painel do PagBank
2. Vá em **Configurações** → **Webhooks**
3. Adicione a URL do webhook:
   - **Desenvolvimento**: `http://localhost:3000/api/payments/webhook`
   - **Produção**: `https://seu-dominio.com/api/payments/webhook`

4. Selecione os eventos que deseja receber:
   - ✅ `payment.paid` - Pagamento aprovado
   - ✅ `payment.failed` - Pagamento falhou
   - ✅ `payment.pending` - Pagamento pendente
   - ✅ `order.created` - Pedido criado
   - ✅ `order.cancelled` - Pedido cancelado

## 🔄 Fluxo do Webhook

### 1. **Pagamento Aprovado** (`payment.paid`)
```
PagBank → Webhook → Backend
                    ↓
              Atualiza Orders:
              - status: 'completed'
                    ↓
              Atualiza Transactions:
              - status: 'completed'
              - paid_at: timestamp
              - payment_method
```

### 2. **Pagamento Falhou** (`payment.failed`)
```
PagBank → Webhook → Backend
                    ↓
              Atualiza Orders:
              - status: 'failed'
                    ↓
              Atualiza Transactions:
              - status: 'failed'
              - failure_reason
```

### 3. **Pagamento Pendente** (`payment.pending`)
```
PagBank → Webhook → Backend
                    ↓
              Atualiza Orders:
              - status: 'pending'
                    ↓
              Cria/Atualiza Transactions:
              - status: 'pending'
```

### 4. **Pedido Cancelado** (`order.cancelled`)
```
PagBank → Webhook → Backend
                    ↓
              Atualiza Orders:
              - status: 'cancelled'
                    ↓
              Atualiza Todas Transactions:
              - status: 'cancelled'
```

### 5. **Pedido Criado** (`order.created`)
```
PagBank → Webhook → Backend
                    ↓
              Vincula Order ao PagBank:
              - pagbank_order_id: id
```

## 📊 Estrutura das Tabelas

### Tabela `orders`
```sql
- id (uuid)
- user_id (uuid)
- event_id (uuid)
- pagbank_order_id (text) -- ID do pedido no PagBank
- order_code (text)
- quantity (integer)
- total_amount (numeric)
- status (text) -- 'pending', 'completed', 'failed', 'cancelled'
- created_at (timestamp)
- updated_at (timestamp)
```

### Tabela `transactions`
```sql
- id (uuid)
- order_id (uuid)
- pagbank_transaction_id (text) -- ID da transação no PagBank
- amount (numeric)
- status (text) -- 'pending', 'completed', 'failed', 'cancelled'
- payment_method (text) -- 'CREDIT_CARD', 'DEBIT_CARD', 'PIX', etc
- paid_at (timestamp)
- failure_reason (text)
- created_at (timestamp)
- updated_at (timestamp)
```

## 🧪 Testando o Webhook

### 1. Testar Localmente com ngrok

```bash
# Instalar ngrok
npm install -g ngrok

# Expor porta local
ngrok http 3000

# Copiar URL gerada e configurar no PagBank
# Exemplo: https://abc123.ngrok.io/api/payments/webhook
```

### 2. Testar Manualmente

Envie um POST para o endpoint:

```bash
curl -X POST http://localhost:3000/api/payments/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "type": "payment.paid",
    "data": {
      "id": "ORDE_123456",
      "amount": { "value": 5000 },
      "payment_method": "CREDIT_CARD",
      "customer": { "name": "Teste" },
      "charges": [{
        "id": "CHAR_123456",
        "status": "PAID",
        "amount": { "value": 5000 },
        "paid_at": "2024-01-01T12:00:00Z",
        "payment_method": { "type": "CREDIT_CARD" }
      }]
    }
  }'
```

## 📝 Logs

O webhook gera logs detalhados no console:

```
🔔 Webhook PagBank recebido: {...}
✅ PAGAMENTO APROVADO! ID: ORDE_123
💰 Valor: R$ 50.00
💳 Método: CREDIT_CARD
👤 Cliente: João Silva
✅ Order atualizado para completed: uuid-123
✅ Transaction atualizada para completed
```

## ⚠️ Importante

1. **Segurança**: Em produção, implemente validação de assinatura do webhook
2. **Idempotência**: O webhook usa `upsert` para evitar duplicatas
3. **Logs**: Monitore os logs para detectar falhas
4. **Timeout**: O PagBank espera resposta em até 5 segundos
5. **Retry**: O PagBank tentará reenviar em caso de erro (até 10 vezes)

## 🔐 Segurança Adicional (Recomendado)

Adicione validação de IP ou token:

```javascript
// Adicionar no webhook route
const PAGBANK_IPS = ['52.67.124.110', '52.67.112.219']; // IPs do PagBank

router.post('/webhook', (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  
  if (!PAGBANK_IPS.includes(ip)) {
    return res.status(403).json({ error: 'IP não autorizado' });
  }
  
  next();
}, async (req, res) => {
  // ... resto do código
});
```

## 📞 Suporte

Para mais informações:
- [Documentação PagBank Webhooks](https://dev.pagseguro.uol.com.br/reference/webhook-order)
- [Documentação Supabase](https://supabase.com/docs)

