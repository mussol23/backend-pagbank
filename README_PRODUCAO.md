# 🚀 BACKEND PAGBANK - PRONTO PARA PRODUÇÃO

## 📁 ESTRUTURA DO PROJETO

```
backend pagbank/
├── index.js                  # Servidor principal
├── routes/
│   └── pagbankRoutes.js     # Rotas de pagamento + webhook
├── services/
│   └── pagbankService.js    # Integração com API PagBank
├── package.json             # Dependências
├── render.yaml              # Configuração Render (auto-deploy)
├── Dockerfile               # Container Docker
├── .env.example             # Template de variáveis
├── .dockerignore            # Arquivos ignorados no Docker
├── .gitignore               # Arquivos ignorados no Git
├── RENDER_DEPLOY.md         # 📘 Guia completo de deploy
├── DEPLOY_RAPIDO.md         # ⚡ Guia rápido (5 min)
└── README_PRODUCAO.md       # 📄 Este arquivo
```

---

## ✨ FUNCIONALIDADES

### ✅ Pagamentos
- **PIX**: Criação de QR Code dinâmico
- **Cartão de Crédito**: Com ou sem parcelamento
- **Webhook**: Processamento assíncrono (suporta muitos ingressos)

### ✅ Integrações
- **PagBank API**: Sandbox e Produção
- **Supabase**: Sincronização de pedidos, transações e ingressos
- **CORS**: Configurável para segurança

### ✅ Performance
- **Webhook Assíncrono**: Responde 200 OK em < 100ms
- **Background Processing**: Não bloqueia com muitos ingressos
- **Health Check**: Endpoint `/` para monitoramento

---

## 🔐 SEGURANÇA

### ✅ Implementado:
- Service Key do Supabase (não anon key)
- Variáveis de ambiente (não hardcoded)
- CORS configurável
- Validação de payload do webhook
- Logs sem expor dados sensíveis

### ⚠️ Recomendações para Produção:
- [ ] Rate limiting (ex: `express-rate-limit`)
- [ ] Helmet.js (headers de segurança)
- [ ] Validação de IP do webhook PagBank
- [ ] HTTPS obrigatório (Render já fornece)
- [ ] Monitoramento com Sentry/LogRocket

---

## 📊 MONITORAMENTO

### Endpoints de Health Check:

#### `/` - Status da API
```bash
GET https://seu-backend.onrender.com/
```
Resposta:
```
✅ API de integração com PagBank rodando!
```

#### `/env-check` - Verificar Variáveis
```bash
GET https://seu-backend.onrender.com/env-check
```
Resposta:
```json
{
  "has_pagbank_key": true,
  "port": "3000",
  "environment": "production"
}
```

### Logs Importantes:

```bash
# Webhook recebido
🔔 Webhook PagBank recebido: {...}
⚡ Iniciando processamento em background...

# Processamento
📦 Processando webhook para Order: ORDE_xxx
✅ Order atualizado para paid
✅ 5 transactions atualizadas
🎫 Gerando tickets...
✅ 5 tickets gerados
✅ Processamento em background concluído
```

---

## 🧪 TESTES

### Local (Desenvolvimento):

```bash
# Instalar dependências
npm install

# Criar .env (copiar de .env.example)
cp .env.example .env

# Editar .env com suas credenciais
# ...

# Iniciar servidor
npm start

# Servidor rodando em http://localhost:3000
```

### Produção (Render):

Ver `DEPLOY_RAPIDO.md` ou `RENDER_DEPLOY.md`

---

## 🔄 WORKFLOW DE DEPLOY

### Desenvolvimento → Produção:

```bash
# 1. Desenvolver localmente
npm run dev

# 2. Testar
npm test

# 3. Commit
git add .
git commit -m "feat: nova funcionalidade"

# 4. Push (dispara deploy automático no Render)
git push origin main

# 5. Aguardar deploy (2-5 min)
# Acompanhar em: https://dashboard.render.com

# 6. Verificar logs
# Dashboard do Render → Seu serviço → Logs
```

---

## 📈 ESCALABILIDADE

### Plano Gratuito (Render Free):
- ✅ Suporta: 100-500 transações/dia
- ⚠️ "Sleep" após 15 min de inatividade
- ⚠️ 512 MB RAM

### Recomendações para Escala:

#### Para 1.000+ transações/dia:
1. **Upgrade Render**: Starter ($7/mês)
2. **Fila de Processamento**: Redis + Bull
3. **Cache**: Redis para consultas frequentes

#### Para 10.000+ transações/dia:
1. **Render Standard**: $25/mês (1 GB RAM)
2. **CDN**: Cloudflare para assets
3. **Database Indexing**: Otimizar queries Supabase
4. **Horizontal Scaling**: Múltiplas instâncias

---

## 🐛 TROUBLESHOOTING

### Webhook não chega
**Causa:** Render em "sleep" ou URL incorreta

**Solução:**
1. Configure UptimeRobot (evita sleep)
2. Verifique URL no painel PagBank
3. Teste manualmente: `curl -X POST https://seu-backend.onrender.com/api/payments/webhook`

### Timeout com muitos ingressos
**Causa:** Já resolvido! Webhook agora é assíncrono

**Verificar:**
- Logs devem mostrar: `⚡ Iniciando processamento em background...`
- Resposta 200 OK deve ser < 100ms

### CORS Error
**Causa:** `CORS_ORIGIN` configurado errado

**Solução:**
- Deve ser URL **exata** do frontend
- Sem `/` no final
- Exemplo: `https://pulakatraca.vercel.app`

---

## 📚 DOCUMENTAÇÃO

- **Deploy Rápido**: `DEPLOY_RAPIDO.md` (5 min)
- **Deploy Completo**: `RENDER_DEPLOY.md` (passo a passo)
- **Webhook Timeout**: `../CORRECAO_WEBHOOK_TIMEOUT.md`
- **API PagBank**: https://dev.pagbank.uol.com.br/

---

## 🔒 MIGRAÇÃO SANDBOX → PRODUÇÃO

Quando estiver pronto para ir para produção real:

### 1. Obter Credenciais de Produção
- Acesse: https://pagseguro.uol.com.br/aplicacao/configuracao.html
- Copie o Token de Produção

### 2. Atualizar Variáveis no Render
```bash
PAGBANK_ENVIRONMENT=production  # Mudar de 'sandbox' para 'production'
PAGBANK_API_KEY=novo_token_producao_aqui
```

### 3. Configurar Webhook de Produção
- Painel PagBank → Integrações → Notificações
- URL: `https://backend-pagbank-pulakatraca.onrender.com/api/payments/webhook`

### 4. Testar com Transação Real
- Fazer compra real de valor baixo (R$ 1,00)
- Verificar logs
- Confirmar geração de ingresso

### 5. Monitorar nas Primeiras Vendas
- Acompanhar logs em tempo real
- Configurar alertas no Render
- Considerar Sentry para erros

---

## ✅ CHECKLIST DE PRODUÇÃO

Antes de ir para produção:

- [ ] Todas as variáveis configuradas no Render
- [ ] Webhook configurado no painel PagBank
- [ ] Frontend apontando para URL do backend Render
- [ ] Teste PIX completo (sandbox)
- [ ] Teste Cartão completo (sandbox)
- [ ] Logs sem erros
- [ ] UptimeRobot configurado (evita sleep)
- [ ] Alertas configurados no Render
- [ ] Backup do banco de dados
- [ ] Teste de carga (opcional)
- [ ] Troca para credenciais de produção
- [ ] Teste com transação real (R$ 1,00)
- [ ] Monitoramento ativo nas primeiras vendas

---

## 📞 SUPORTE

- **PagBank**: https://pagseguro.uol.com.br/atendimento/
- **Render**: https://render.com/docs
- **Supabase**: https://supabase.com/docs

---

## 🎉 STATUS

✅ **BACKEND PRONTO PARA PRODUÇÃO!**

Desenvolvido com:
- Node.js 18+
- Express
- PagBank API
- Supabase
- Deploy no Render

**Última atualização:** Correção de timeout no webhook (processamento assíncrono)

---

## 🚀 PRÓXIMOS PASSOS

1. Fazer deploy no Render (`DEPLOY_RAPIDO.md`)
2. Configurar webhook no PagBank
3. Atualizar frontend com URL do backend
4. Testar compra completa
5. Monitorar primeiras vendas
6. Migrar para produção quando estiver confiante

**Bom deploy! 🎊**

