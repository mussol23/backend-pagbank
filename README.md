# 🚀 Backend PagBank - Pulakatraca

Backend de integração com PagBank (PagSeguro) para sistema de venda de ingressos.

## ✨ Funcionalidades

- ✅ Pagamento via **PIX** (QR Code dinâmico)
- ✅ Pagamento via **Cartão de Crédito** (com parcelamento)
- ✅ **Webhook otimizado** (resposta < 100ms, processamento assíncrono)
- ✅ Integração com **Supabase** (PostgreSQL)
- ✅ Geração automática de **ingressos** após pagamento
- ✅ Suporte a **múltiplos ingressos** por pedido (sem timeout!)

## 📋 Tecnologias

- **Node.js** 18+
- **Express** - Framework web
- **PagBank API** - Gateway de pagamento
- **Supabase** - Database e backend
- **Render** - Deploy em produção

## 🚀 Deploy Rápido no Render

**Tempo:** 5-10 minutos | **Custo:** GRATUITO

### 1️⃣ Criar Serviço
1. Acesse: https://dashboard.render.com
2. **New +** → **Web Service**
3. Conecte este repositório
4. Configure:
   - **Root Directory**: `.` (ou vazio)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

### 2️⃣ Configurar Variáveis
Em **Environment**, adicione:

```bash
PAGBANK_API_KEY=seu_token_pagbank
PAGBANK_ENVIRONMENT=sandbox
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGci...
CORS_ORIGIN=https://seu-frontend.vercel.app
```

### 3️⃣ Deploy
Clique em **Create Web Service** e aguarde 2-5 minutos.

### 4️⃣ Verificar
Teste: `https://seu-backend.onrender.com/`

Deve retornar: `✅ API de integração com PagBank rodando!`

### 5️⃣ Configurar Webhook
No painel PagBank:
- URL: `https://seu-backend.onrender.com/api/payments/webhook`

📘 **Guia completo:** `DEPLOY_RAPIDO.md`

---

## 💻 Desenvolvimento Local

### Pré-requisitos
- Node.js 18+
- Conta PagBank (Sandbox)
- Conta Supabase

### Instalação

```bash
# Instalar dependências
npm install

# Configurar variáveis
cp .env.example .env
# Editar .env com suas credenciais

# Iniciar servidor
npm start

# Servidor rodando em http://localhost:3000
```

### Testar

```bash
# Verificar status
curl http://localhost:3000/

# Verificar variáveis
curl http://localhost:3000/env-check
```

---

## 📂 Estrutura do Projeto

```
backend-pagbank/
├── index.js                    # Servidor Express
├── routes/
│   └── pagbankRoutes.js       # Rotas + Webhook (otimizado!)
├── services/
│   └── pagbankService.js      # Integração PagBank API
├── package.json                # Dependências
├── render.yaml                 # Config Render (auto-deploy)
├── Dockerfile                  # Docker (opcional)
├── .env.example                # Template de variáveis
└── 📚 Documentação:
    ├── LEIA-ME_PRIMEIRO.md     # 📋 Comece aqui
    ├── DEPLOY_RAPIDO.md        # ⚡ Deploy em 5 min
    ├── RENDER_DEPLOY.md        # 📘 Guia completo
    └── README_PRODUCAO.md      # 📄 Docs técnicas
```

---

## 🔐 Variáveis de Ambiente

| Variável | Descrição | Obrigatória |
|----------|-----------|-------------|
| `PAGBANK_API_KEY` | Token de API do PagBank | ✅ Sim |
| `PAGBANK_ENVIRONMENT` | `sandbox` ou `production` | ✅ Sim |
| `SUPABASE_URL` | URL do projeto Supabase | ✅ Sim |
| `SUPABASE_SERVICE_KEY` | Service Key do Supabase (não anon!) | ✅ Sim |
| `CORS_ORIGIN` | URL do frontend (para CORS) | ✅ Sim |
| `NODE_ENV` | `development` ou `production` | ⚙️ Auto |
| `PORT` | Porta do servidor (default: 3000) | ⚙️ Auto |

**⚠️ Importante:** Use `SUPABASE_SERVICE_KEY` (não a anon key!) no backend.

---

## 📡 Endpoints da API

### Status
```bash
GET /
```
Retorna status da API.

### Verificar Configuração
```bash
GET /env-check
```
Verifica se variáveis estão carregadas.

### Criar Pedido PIX
```bash
POST /api/payments
Content-Type: application/json

{
  "customer": { ... },
  "items": [ ... ],
  "qr_codes": [ ... ]
}
```

### Criar Pedido com Cartão
```bash
POST /api/payments/card
Content-Type: application/json

{
  "customer": { ... },
  "items": [ ... ],
  "charges": [ ... ]
}
```

### Webhook (PagBank)
```bash
POST /api/payments/webhook
```
Recebe notificações do PagBank sobre mudanças de status.

---

## ⚡ Performance

### Otimização de Webhook

O webhook foi otimizado para **responder imediatamente** (< 100ms) e processar em background:

```javascript
// ✅ Responde imediatamente
res.status(200).json({ success: true });

// 🔄 Processa em background (não bloqueia)
setImmediate(async () => {
  await processarPagamento();
  await gerarIngressos();
});
```

**Benefícios:**
- ⚡ Resposta < 100ms (antes: 10-60s)
- ✅ Suporta centenas de ingressos (antes: max 10)
- ✅ Zero timeouts (antes: frequente)

📄 **Detalhes:** Ver arquivo `CORRECAO_WEBHOOK_TIMEOUT.md` (no projeto principal)

---

## 🐛 Troubleshooting

### Webhook não chega
**Solução:**
1. Verifique URL no painel PagBank
2. Certifique-se que o Render não está em "sleep" (use UptimeRobot)
3. Teste manualmente: `curl -X POST https://seu-backend.onrender.com/api/payments/webhook`

### `has_pagbank_key: false`
**Solução:**
1. Verifique variáveis no Render
2. Faça "Manual Deploy" → "Deploy latest commit"

### CORS Error
**Solução:**
1. `CORS_ORIGIN` deve ser URL exata do frontend
2. Sem `/` no final
3. Exemplo: `https://pulakatraca.vercel.app`

📘 **Mais em:** `RENDER_DEPLOY.md` → Seção TROUBLESHOOTING

---

## 📚 Documentação Completa

- **`LEIA-ME_PRIMEIRO.md`** - Visão geral e orientação
- **`DEPLOY_RAPIDO.md`** - Guia rápido (5 minutos) ⚡
- **`RENDER_DEPLOY.md`** - Guia completo (passo a passo) 📘
- **`README_PRODUCAO.md`** - Documentação técnica 📄

---

## 🔒 Segurança

- ✅ Variáveis de ambiente (não hardcoded)
- ✅ Service Key do Supabase (não anon key)
- ✅ CORS configurável
- ✅ Validação de payload do webhook
- ✅ Logs sem dados sensíveis
- ✅ `.gitignore` protege `.env`

---

## 📈 Escalabilidade

### Plano Gratuito (Render Free)
- ✅ Suporta: 100-500 transações/dia
- ⚠️ "Sleep" após 15 min de inatividade
- 💡 **Solução:** Use [UptimeRobot](https://uptimerobot.com/)

### Recomendações para Escala
- **1.000+ transações/dia:** Render Starter ($7/mês)
- **10.000+ transações/dia:** Render Standard + Redis + CDN

---

## 🤝 Contribuindo

Este é um projeto privado. Para contribuir, entre em contato com o administrador.

---

## 📞 Suporte

- **PagBank:** https://dev.pagbank.uol.com.br/
- **Render:** https://render.com/docs
- **Supabase:** https://supabase.com/docs

---

## 📄 Licença

Privado - Todos os direitos reservados.

---

## 🎉 Status

✅ **Backend pronto para produção!**

- ✅ Código otimizado
- ✅ Webhook sem timeout
- ✅ Documentação completa
- ✅ Deploy automático no Render
- ✅ Suporta muitos ingressos

**Desenvolvido para:** Pulakatraca - Sistema de Venda de Ingressos

**Última atualização:** Webhook otimizado com processamento assíncrono

---

## 🚀 Deploy Agora!

1. Leia: `LEIA-ME_PRIMEIRO.md`
2. Siga: `DEPLOY_RAPIDO.md`
3. Deploy em 5 minutos! 🎉

**URL após deploy:** `https://backend-pagbank-pulakatraca.onrender.com`
