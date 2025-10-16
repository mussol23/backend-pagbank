# Backend de Integração com PagBank

Este backend implementa uma API RESTful para integração com o gateway de pagamentos PagBank, permitindo processar pagamentos com cartão de crédito, débito, PIX e boleto.

## Funcionalidades

- Processamento de pagamentos com cartão de crédito
- Processamento de pagamentos com cartão de débito
- Processamento de pagamentos com PIX
- Processamento de pagamentos com boleto
- Consulta de status de pedidos
- Cancelamento de pedidos
- Geração de token de cartão

## Requisitos

- Node.js 18+
- NPM ou Yarn
- Conta no PagBank

## Instalação

1. Clone o repositório
2. Instale as dependências:

```bash
cd backend
npm install
```

3. Configure as variáveis de ambiente:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```
PAGBANK_API_KEY=seu_token_do_pagbank
```

4. Inicie o servidor:

```bash
npm start
```

O servidor estará rodando em http://localhost:3000

## Endpoints da API

### Criar Pedido Genérico

```
POST /api/payments
```

Corpo da requisição:

```json
{
  "reference_id": "VIP001",
  "customer": {
    "name": "Nome do Cliente",
    "email": "cliente@email.com",
    "tax_id": "12345678900",
    "phones": [
      {
        "country": "55",
        "area": "11",
        "number": "999999999",
        "type": "MOBILE"
      }
    ]
  },
  "items": [
    {
      "name": "Ingresso VIP",
      "quantity": 1,
      "unit_amount": 5000
    }
  ],
  "qr_codes": [
    {
      "amount": {
        "value": 5000
      },
      "expiration_date": "2024-12-31T23:59:59-03:00"
    }
  ]
}
```

### Consultar Status de Pedido

```
GET /api/payments/:orderId
```

### Cancelar Pedido

```
POST /api/payments/:orderId/cancel
```

### Gerar Token do Cartão

```
POST /api/payments/generate-card-token
```

Corpo da requisição:

```json
{
  "card": {
    "number": "4111111111111111",
    "holder_name": "Nome do Titular",
    "exp_month": 12,
    "exp_year": 2025,
    "cvv": "123"
  }
}
```

### Webhook para Notificações

```
POST /api/payments/webhook
```

O PagBank enviará notificações sobre mudanças de status dos pagamentos para este endpoint.

### Exemplo de Pagamento com Cartão de Crédito

```json
{
  "reference_id": "pedido-cartao-001",
  "customer": {
    "name": "Nome do Cliente",
    "email": "cliente@email.com",
    "tax_id": "12345678900",
    "phones": [
      {
        "country": "55",
        "area": "11",
        "number": "999999999",
        "type": "MOBILE"
      }
    ]
  },
  "items": [
    {
      "name": "Ingresso VIP",
      "quantity": 1,
      "unit_amount": 5000
    }
  ],
  "charges": [
    {
      "reference_id": "charge-001",
      "description": "Pagamento com cartão",
      "amount": {
        "value": 5000,
        "currency": "BRL"
      },
      "payment_method": {
        "type": "CREDIT_CARD",
        "installments": 1,
        "capture": true,
        "soft_descriptor": "PulaKatraca",
        "card": {
          "number": "4111111111111111",
          "exp_month": "03",
          "exp_year": "2026",
          "security_code": "123",
          "holder": {
            "name": "Nome do Cliente",
            "tax_id": "12345678900"
          }
        }
      }
    }
  ]
}
```

## Segurança

- Nunca exponha sua chave de API do PagBank
- Utilize HTTPS em produção
- Implemente autenticação e autorização para proteger os endpoints

## Testes

Para testar a integração com o gateway de pagamento PagBank, você pode executar o script de teste:

```bash
node tests/test-pagbank.js
```
Este script testa as seguintes funcionalidades:
- Criação de pedido com PIX
- Criação de pedido com cartão de crédito
- Consulta de status de pedido
- Geração de token de cartão

## Suporte

Para mais informações, consulte a [documentação oficial do PagBank](https://docs.pagbank.com.br/).
