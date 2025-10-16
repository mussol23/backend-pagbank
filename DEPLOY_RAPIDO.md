# ⚡ DEPLOY RÁPIDO NO RENDER (5 MINUTOS)

## 🎯 CHECKLIST PRÉ-DEPLOY

Tenha em mãos:
- [ ] Token PagBank: https://sandbox.pagseguro.uol.com.br/aplicacao/configuracao.html
- [ ] URL Supabase: `https://xxxxx.supabase.co`
- [ ] Service Key Supabase: Dashboard → Settings → API → `service_role`
- [ ] URL Frontend: `https://seu-app.vercel.app`

---

## 🚀 PASSO A PASSO (5 MIN)

### 1️⃣ CRIAR SERVIÇO (2 min)
1. Acesse: https://dashboard.render.com
2. **New +** → **Web Service**
3. Conecte seu repositório Git
4. Configure:
   - **Name**: `backend-pagbank-pulakatraca`
   - **Root Directory**: `backend pagbank`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: **Free**

### 2️⃣ ADICIONAR VARIÁVEIS (2 min)
Em **Environment**, adicione:

```bash
PAGBANK_API_KEY=seu_token_aqui
PAGBANK_ENVIRONMENT=sandbox
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGci...
CORS_ORIGIN=https://seu-frontend.vercel.app
```

**⚠️ IMPORTANTE:** Use `SUPABASE_SERVICE_KEY` (não anon key!)

### 3️⃣ DEPLOY (1 min)
1. **Save Changes**
2. Aguarde 2-5 min
3. Teste: `https://backend-pagbank-pulakatraca.onrender.com/`

---

## ✅ VERIFICAR

### API Online?
```bash
https://backend-pagbank-pulakatraca.onrender.com/
```
✅ Deve retornar: `✅ API de integração com PagBank rodando!`

### Variáveis OK?
```bash
https://backend-pagbank-pulakatraca.onrender.com/env-check
```
✅ Deve retornar: `"has_pagbank_key": true`

---

## 🔗 CONFIGURAR WEBHOOK

1. Acesse: https://sandbox.pagseguro.uol.com.br/aplicacao/configuracao.html
2. **Integrações** → **Notificações**
3. URL: `https://backend-pagbank-pulakatraca.onrender.com/api/payments/webhook`
4. Marque: **PAYMENT**
5. Salvar

---

## 🔄 ATUALIZAR FRONTEND

1. Acesse: https://vercel.com/dashboard
2. Seu projeto → **Settings** → **Environment Variables**
3. Adicione/Atualize:
   ```bash
   VITE_PAGBANK_API_URL=https://backend-pagbank-pulakatraca.onrender.com/api/payments
   ```
4. **Redeploy**

---

## 🧪 TESTAR

1. Login no app
2. Comprar ingresso PIX
3. Simular pagamento: https://sandbox.pagseguro.uol.com.br/
4. Verificar logs do Render
5. Verificar se ingresso foi gerado

---

## ⚠️ EVITAR "SLEEP"

Render gratuito "dorme" após 15 min de inatividade.

**Solução:** Use [UptimeRobot](https://uptimerobot.com/) (gratuito):
1. Criar conta
2. Adicionar monitor: `https://backend-pagbank-pulakatraca.onrender.com/`
3. Intervalo: 5 minutos

---

## 🐛 PROBLEMAS COMUNS

### ❌ `has_pagbank_key: false`
**Solução:** 
1. Verifique variáveis no dashboard do Render
2. Clique em **Manual Deploy** → **Deploy latest commit**

### ❌ Webhook não chega
**Solução:**
1. Verifique URL no painel PagBank
2. Teste manualmente:
   ```bash
   curl -X POST https://backend-pagbank-pulakatraca.onrender.com/api/payments/webhook -d '{}'
   ```
3. Aguarde 30s (pode estar "acordando" do sleep)

### ❌ CORS Error
**Solução:**
1. `CORS_ORIGIN` deve ser **exatamente** a URL do frontend
2. Sem `/` no final
3. Exemplo: `https://pulakatraca.vercel.app`

---

## 📚 DOCUMENTAÇÃO COMPLETA

Ver: `RENDER_DEPLOY.md`

---

## ✅ PRONTO!

🎉 Backend online em produção!

**URL:** `https://backend-pagbank-pulakatraca.onrender.com`

**Próximo:** Testar compra completa e monitorar logs! 🚀

