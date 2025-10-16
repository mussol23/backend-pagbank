# Migração do Backend: PagarMe → PagBank

## Resumo das Mudanças

Este documento descreve as mudanças realizadas para migrar o backend da integração PagarMe para PagBank.

## Arquivos Modificados

### ✅ Arquivos Atualizados
- `package.json` - Atualizado para PagBank, removida dependência inexistente
- `index.js` - Atualizado para usar rotas do PagBank
- `README.md` - Documentação atualizada para PagBank
- `VERCEL_DEPLOY.md` - Instruções de deploy atualizadas

### ✅ Arquivos Criados
- `services/pagbankService.js` - Novo serviço para integração com PagBank
- `routes/pagbankRoutes.js` - Novas rotas para API do PagBank
- `tests/test-pagbank.js` - Script de teste para PagBank
- `exemplo-uso-pagbank.js` - Exemplos de uso da API
- `MIGRACAO_PAGBANK.md` - Este arquivo de documentação

### ❌ Arquivos Removidos
- `services/pagarmeService.js` - Serviço antigo da PagarMe
- `routes/pagarmeRoutes.js` - Rotas antigas da PagarMe
- `tests/test-pagarme.js` - Testes antigos da PagarMe

## Principais Diferenças

### 1. Autenticação
- **PagarMe**: Usava chave secreta com formato `sk_...`
- **PagBank**: Usa token Bearer simples

### 2. Endpoints da API
- **PagarMe**: `https://api.pagar.me/core/v5/`
- **PagBank**: `https://sandbox.api.pagseguro.com/`

### 3. Estrutura de Dados
- **PagBank**: Estrutura mais simples e direta
- **PagarMe**: Estrutura mais complexa com charges e transactions

### 4. Variáveis de Ambiente
- **Antes**: `PAGARME_API_KEY`
- **Agora**: `PAGBANK_API_KEY`

## Como Usar

### 1. Configuração
```bash
# No arquivo .env
PAGBANK_API_KEY=seu_token_do_pagbank_aqui
```

### 2. Endpoints Disponíveis
- `POST /api/payments` - Criar pedido
- `GET /api/payments/:orderId` - Consultar pedido
- `POST /api/payments/:orderId/cancel` - Cancelar pedido
- `POST /api/payments/generate-card-token` - Gerar token do cartão
- `POST /api/payments/webhook` - Webhook para notificações

### 3. Exemplo de Uso
```javascript
import fetch from 'node-fetch';

const response = await fetch('https://sandbox.api.pagseguro.com/orders', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer <token>',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    reference_id: 'pedido-001',
    customer: {
      name: 'Cliente',
      email: 'cliente@email.com',
      tax_id: '12345678900',
      phones: [{
        country: '55',
        area: '11',
        number: '999999999',
        type: 'MOBILE'
      }]
    },
    items: [{
      name: 'Produto',
      quantity: 1,
      unit_amount: 5000
    }],
    qr_codes: [{
      amount: { value: 5000 },
      expiration_date: new Date(Date.now() + 3600000).toISOString()
    }]
  })
});
```

## Testes

Para testar a integração:

```bash
# Instalar dependências
npm install

# Executar testes
npm run test:pagbank

# Iniciar servidor
npm start
```

## Deploy

### Vercel
Configure a variável de ambiente:
- `PAGBANK_API_KEY` = seu token do PagBank

### Outros Provedores
Certifique-se de configurar a variável `PAGBANK_API_KEY` no ambiente de produção.

## Observações Importantes

1. **URLs da API**: As URLs podem precisar ser ajustadas conforme a documentação oficial do PagBank
2. **Estrutura de Resposta**: A estrutura de resposta pode variar, ajuste conforme necessário
3. **Webhooks**: Os eventos de webhook podem ter nomes diferentes no PagBank
4. **Testes**: Execute os testes para verificar se a integração está funcionando

## Próximos Passos

1. Obter token de API válido do PagBank
2. Testar todos os endpoints
3. Ajustar URLs e estruturas conforme documentação oficial
4. Configurar webhooks no painel do PagBank
5. Deploy em produção

## Suporte

Para mais informações, consulte:
- [Documentação oficial do PagBank](https://docs.pagbank.com.br/)
- [API Reference](https://docs.pagbank.com.br/api)
