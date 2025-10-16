# 🔔 Como Configurar o Webhook do PagBank

## ✅ Correções Aplicadas

Todas as correções de nomenclatura já foram aplicadas:
- ✅ `status` → `payment_status` 
- ✅ Adicionado `paid_at` quando pagamento aprovado
- ✅ Adicionado `canceled_at` quando cancelado
- ✅ Variáveis Supabase configuradas

---

## 🌐 URLs do Webhook

### Desenvolvimento (Local)
```
http://localhost:3000/api/payments/webhook
```

### Produção (depois do deploy)
```
https://seu-backend.vercel.app/api/payments/webhook
```

---

## 📝 Passos para Configurar no PagBank

### 1. Acesse o Painel do PagBank
- Sandbox: https://sandbox.pagseguro.uol.com.br/
- Produção: https://pagseguro.uol.com.br/

### 2. Configure o Webhook
1. Faça login na sua conta
2. Vá em **Configurações** → **Webhooks** (ou API)
3. Clique em **Adicionar Webhook** ou **Configurar**
4. Insira a URL do webhook
5. Selecione os eventos:
   - ✅ `payment.paid` (Pagamento aprovado)
   - ✅ `payment.failed` (Pagamento falhou)
   - ✅ `payment.pending` (Pagamento pendente)
   - ✅ `order.cancelled` (Pedido cancelado)
   - ✅ `order.created` (Pedido criado)
6. Salve a configuração

---

## 🧪 Testar Webhook Localmente com ngrok

Para testar webhooks localmente, use o **ngrok** para expor o localhost:

### 1. Instalar ngrok
```bash
# Windows (com chocolatey)
choco install ngrok

# Ou baixe em: https://ngrok.com/download
```

### 2. Executar ngrok
```bash
# Com o backend rodando na porta 3000
ngrok http 3000
```

### 3. Copiar a URL pública
```
Forwarding: https://abc123.ngrok.io -> http://localhost:3000
```

### 4. Configurar no PagBank
Use a URL: `https://abc123.ngrok.io/api/payments/webhook`

---

## 📊 Eventos Tratados pelo Webhook

| Evento | O que faz | Tabelas atualizadas |
|--------|-----------|---------------------|
| `payment.paid` | Pagamento aprovado | `orders.payment_status = 'paid'`<br>`orders.paid_at = now()`<br>`transactions.status = 'completed'` |
| `payment.failed` | Pagamento falhou | `orders.payment_status = 'failed'`<br>`transactions.status = 'failed'` |
| `payment.pending` | PIX aguardando | `orders.payment_status = 'pending'`<br>`transactions.status = 'pending'` |
| `order.cancelled` | Pedido cancelado | `orders.payment_status = 'cancelled'`<br>`orders.canceled_at = now()`<br>`transactions.status = 'cancelled'` |
| `order.created` | Pedido criado | Vincula `pagbank_order_id` |

---

## 🔍 Como Verificar se Está Funcionando

### 1. Logs no Console
Quando o webhook receber uma notificação, você verá:
```
🔔 Webhook PagBank recebido: { type: 'payment.paid', data: {...} }
✅ Order atualizado para paid: uuid-123
✅ Transaction atualizada para completed
```

### 2. Verificar no Supabase
- Acesse sua tabela `orders`
- Verifique se o `payment_status` foi atualizado
- Confira o campo `paid_at` ou `canceled_at`

### 3. Teste Manual (com curl)
```bash
curl -X POST http://localhost:3000/api/payments/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "type": "payment.paid",
    "data": {
      "id": "ORDE_123",
      "amount": { "value": 5000 },
      "payment_method": "pix",
      "customer": { "name": "Teste" },
      "charges": [{
        "id": "CHAR_123",
        "status": "PAID",
        "amount": { "value": 5000 },
        "payment_method": { "type": "PIX" },
        "paid_at": "'$(date -Iseconds)'"
      }]
    }
  }'
```

---

## 🔒 Segurança (Importante para Produção!)

⚠️ **Para produção, adicione validação de assinatura:**

```javascript
router.post('/webhook', (req, res, next) => {
  const signature = req.headers['x-pagbank-signature'];
  const secret = process.env.PAGBANK_WEBHOOK_SECRET;
  
  // Validar assinatura
  const isValid = validateSignature(req.body, signature, secret);
  
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  next();
}, webhookHandler);
```

---

## 📚 Referências

- [Documentação PagBank - Webhooks](https://dev.pagseguro.uol.com.br/reference/webhook-order)
- [Eventos do PagBank](https://dev.pagseguro.uol.com.br/docs/webhooks)
- [ngrok - Túnel HTTP](https://ngrok.com/)

---

## ✅ Checklist Final

- [x] Webhook configurado em `routes/pagbankRoutes.js`
- [x] Colunas corrigidas (`payment_status` em vez de `status`)
- [x] Variáveis Supabase no `.env`
- [ ] URL do webhook cadastrada no PagBank
- [ ] Testado com ngrok localmente
- [ ] Validação de assinatura implementada (produção)

**Webhook pronto para uso!** 🚀

