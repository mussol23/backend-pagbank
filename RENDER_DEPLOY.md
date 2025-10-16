# 🚀 DEPLOY NO RENDER - BACKEND PAGBANK

## 📋 PRÉ-REQUISITOS

Antes de fazer o deploy, você precisa ter:

1. ✅ Conta no [Render](https://render.com) (gratuita)
2. ✅ Repositório Git com o código do backend
3. ✅ Credenciais do PagBank (Sandbox ou Produção)
4. ✅ Credenciais do Supabase (URL + Service Key)
5. ✅ URL do frontend (para configurar CORS e webhook)

---

## 🗂️ ARQUIVOS DE CONFIGURAÇÃO

Este projeto já está preparado para deploy no Render:

- ✅ `render.yaml` - Configuração automática do serviço
- ✅ `Dockerfile` - Container Docker (opcional)
- ✅ `.dockerignore` - Arquivos ignorados no build
- ✅ `.gitignore` - Arquivos que não vão para o Git
- ✅ `.env.example` - Template das variáveis de ambiente

---

## 📝 PASSO 1: PREPARAR VARIÁVEIS DE AMBIENTE

Você vai precisar configurar estas variáveis no Render:

### 🔑 Obrigatórias:

```bash
# PagBank
PAGBANK_API_KEY=seu_token_pagbank_aqui
PAGBANK_ENVIRONMENT=sandbox  # ou 'production' para produção

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  # SERVICE KEY (não anon!)

# CORS
CORS_ORIGIN=https://seu-frontend.vercel.app  # URL do seu frontend
```

### ⚙️ Opcionais (já configuradas no render.yaml):

```bash
NODE_ENV=production
PORT=3000
```

---

## 🚀 PASSO 2: CRIAR SERVIÇO NO RENDER

### **Opção A: Deploy Automático (via render.yaml)**

1. Acesse [render.com/dashboard](https://dashboard.render.com)
2. Clique em **"New +"** → **"Blueprint"**
3. Conecte seu repositório Git
4. Selecione a pasta `backend pagbank`
5. O Render detectará o `render.yaml` automaticamente
6. Configure as variáveis de ambiente (veja PASSO 3)
7. Clique em **"Apply"**

### **Opção B: Deploy Manual**

1. Acesse [render.com/dashboard](https://dashboard.render.com)
2. Clique em **"New +"** → **"Web Service"**
3. Conecte seu repositório Git
4. Configure:
   - **Name**: `backend-pagbank-pulakatraca`
   - **Region**: Oregon (US West)
   - **Root Directory**: `backend pagbank`
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free
5. Configure as variáveis de ambiente (veja PASSO 3)
6. Clique em **"Create Web Service"**

---

## 🔐 PASSO 3: CONFIGURAR VARIÁVEIS DE AMBIENTE

No dashboard do Render:

1. Vá em **"Environment"** (menu lateral)
2. Clique em **"Add Environment Variable"**
3. Adicione **UMA POR VEZ**:

| Variável | Valor | Onde Obter |
|----------|-------|------------|
| `PAGBANK_API_KEY` | `seu_token_aqui` | [Painel PagBank](https://sandbox.pagseguro.uol.com.br/aplicacao/configuracao.html) |
| `PAGBANK_ENVIRONMENT` | `sandbox` ou `production` | Use `sandbox` para testes |
| `SUPABASE_URL` | `https://xxxxx.supabase.co` | [Supabase Dashboard](https://app.supabase.com) → Settings → API |
| `SUPABASE_SERVICE_KEY` | `eyJhbGci...` | Supabase → Settings → API → **service_role** (secret) |
| `CORS_ORIGIN` | `https://seu-frontend.vercel.app` | URL do seu frontend em produção |

4. Clique em **"Save Changes"**
5. O Render reiniciará automaticamente

---

## ✅ PASSO 4: VERIFICAR DEPLOY

Após o deploy (demora 2-5 minutos no primeiro deploy):

### 1. **Verificar Status da API:**
```bash
https://backend-pagbank-pulakatraca.onrender.com/
```
Deve retornar: `✅ API de integração com PagBank rodando!`

### 2. **Verificar Variáveis de Ambiente:**
```bash
https://backend-pagbank-pulakatraca.onrender.com/env-check
```
Deve retornar:
```json
{
  "has_pagbank_key": true,
  "port": "3000",
  "environment": "production"
}
```

### 3. **Verificar Logs:**
No dashboard do Render:
- Clique no seu serviço
- Vá em **"Logs"**
- Deve aparecer:
```
🚀 Servidor rodando na porta 3000
💳 Integração com PagBank ativa
```

---

## 🔗 PASSO 5: CONFIGURAR WEBHOOK NO PAGBANK

Agora que seu backend está online, configure o webhook no PagBank:

1. Acesse [Painel PagBank - Sandbox](https://sandbox.pagseguro.uol.com.br/aplicacao/configuracao.html)
2. Vá em **"Integrações"** → **"Notificações"**
3. Configure a URL do webhook:
   ```
   https://backend-pagbank-pulakatraca.onrender.com/api/payments/webhook
   ```
4. Marque todos os eventos (especialmente **PAYMENT**)
5. Salve

---

## 🔄 PASSO 6: ATUALIZAR FRONTEND

No seu frontend (Vercel), atualize a variável de ambiente:

```bash
VITE_PAGBANK_API_URL=https://backend-pagbank-pulakatraca.onrender.com/api/payments
```

1. Acesse [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecione seu projeto
3. Vá em **Settings** → **Environment Variables**
4. Adicione/Atualize `VITE_PAGBANK_API_URL`
5. Faça um novo deploy (Deployments → Redeploy)

---

## 🧪 PASSO 7: TESTAR INTEGRAÇÃO COMPLETA

### 1. **Teste de Criação de Pedido PIX:**
```bash
curl -X POST https://backend-pagbank-pulakatraca.onrender.com/api/payments \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "name": "Teste",
      "email": "teste@teste.com",
      "tax_id": "12345678909",
      "phones": [{"country": "55", "area": "11", "number": "999999999", "type": "MOBILE"}]
    },
    "items": [{"name": "Ingresso Teste", "quantity": 1, "unit_amount": 5000}],
    "qr_codes": [{"amount": {"value": 5000}}]
  }'
```

### 2. **Teste pelo Frontend:**
1. Acesse seu frontend
2. Faça login
3. Compre um ingresso com PIX
4. Simule o pagamento no [Sandbox PagBank](https://sandbox.pagseguro.uol.com.br/)
5. Verifique se o webhook foi recebido (Logs do Render)
6. Verifique se o ingresso foi gerado no banco

---

## 📊 MONITORAMENTO E LOGS

### **Ver Logs em Tempo Real:**
1. Dashboard do Render → Seu serviço → **Logs**
2. Use filtros: `Error`, `Webhook`, etc.

### **Logs Importantes:**
```bash
🔔 Webhook PagBank recebido        # Webhook chegou
⚡ Iniciando processamento...     # Processando em background
✅ Order atualizado para paid      # Order atualizada
✅ 5 transactions atualizadas      # Transactions atualizadas
🎫 Gerando tickets...              # Gerando tickets
✅ 5 tickets gerados               # Tickets criados
✅ Processamento concluído         # Tudo OK
```

### **Alertas:**
Configure alertas no Render:
- Settings → Alerts → Add Alert
- Email quando o serviço cair
- Email para erros críticos

---

## ⚡ PLANO GRATUITO DO RENDER

### **Limites do Free Tier:**
- ✅ 750 horas/mês (suficiente para 1 app 24/7)
- ✅ 512 MB RAM
- ✅ CPU compartilhado
- ⚠️ **"Sleep" após 15 min de inatividade**

### **Como Evitar "Sleep":**

**Opção 1: Ping Externo (Recomendado para produção)**
Use um serviço gratuito como [UptimeRobot](https://uptimerobot.com/):
1. Crie conta gratuita
2. Adicione monitor: `https://backend-pagbank-pulakatraca.onrender.com/`
3. Intervalo: 5 minutos
4. O Render não dormirá mais

**Opção 2: Upgrade para Plano Pago**
- **Starter**: $7/mês (sem sleep, 512 MB RAM)
- **Standard**: $25/mês (1 GB RAM)

---

## 🐛 TROUBLESHOOTING

### ❌ **Build Falha**
```bash
Error: Cannot find module 'express'
```
**Solução:** Verifique se todas as dependências estão no `package.json`

### ❌ **App Não Inicia**
```bash
Error: EADDRINUSE: address already in use
```
**Solução:** Não defina `PORT` manualmente no código. Use `process.env.PORT`

### ❌ **Variáveis Não Carregam**
```bash
has_pagbank_key: false
```
**Solução:** 
1. Verifique se as variáveis estão no dashboard do Render
2. Reinicie o serviço manualmente
3. Certifique-se de salvar após adicionar variáveis

### ❌ **Webhook Não Chega**
```bash
# Nenhum log de webhook no Render
```
**Solução:**
1. Verifique URL do webhook no painel PagBank
2. Teste manualmente: `curl -X POST https://seu-backend.onrender.com/api/payments/webhook -d '{}'`
3. Verifique logs do Render (pode estar dormindo)

### ❌ **CORS Error**
```bash
Access to fetch at '...' has been blocked by CORS policy
```
**Solução:**
1. Verifique se `CORS_ORIGIN` está configurado corretamente
2. Deve ser a URL **exata** do frontend (sem barra no final)
3. Exemplo: `https://pulakatraca.vercel.app` (não `http://`, não `/`)

---

## 🔄 ATUALIZAR O BACKEND

Qualquer commit no repositório dispara deploy automático:

```bash
git add .
git commit -m "feat: melhorias no webhook"
git push origin main
```

O Render detecta automaticamente e faz novo deploy (2-5 min).

---

## 📚 RECURSOS ÚTEIS

- [Documentação Render](https://render.com/docs)
- [Documentação PagBank](https://dev.pagbank.uol.com.br/)
- [Painel PagBank Sandbox](https://sandbox.pagseguro.uol.com.br/)
- [Dashboard Supabase](https://app.supabase.com/)

---

## ✅ CHECKLIST FINAL

Antes de considerar o deploy completo:

- [ ] Backend online no Render
- [ ] `/` retorna status OK
- [ ] `/env-check` mostra `has_pagbank_key: true`
- [ ] Webhook configurado no PagBank
- [ ] Frontend atualizado com URL do backend
- [ ] Teste PIX completo (criar + pagar + webhook + ingresso)
- [ ] Teste Cartão completo
- [ ] Logs do Render mostram webhooks chegando
- [ ] UptimeRobot configurado (ou plano pago)

---

## 🎉 DEPLOY CONCLUÍDO!

Seu backend PagBank está rodando em produção no Render! 🚀

**URL do Backend:**
```
https://backend-pagbank-pulakatraca.onrender.com
```

**Próximos passos:**
1. Monitorar logs nas primeiras vendas reais
2. Configurar alertas
3. Considerar upgrade para plano pago se necessário
4. Trocar `PAGBANK_ENVIRONMENT=production` quando for para produção real
