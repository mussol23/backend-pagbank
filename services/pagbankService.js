import fetch from 'node-fetch';

class PagbankService {
  constructor(apiKey, baseUrl = 'https://sandbox.api.pagseguro.com') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  async criarPedido(orderData) {
    try {
      const orderPayload = this.prepareOrderPayload(orderData);

      console.log('📦 Criando pedido no PagBank:', orderPayload);

      const response = await fetch(`${this.baseUrl}/orders`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(orderPayload)
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error('❌ PagBank orders error status:', response.status);
        console.error('❌ PagBank orders response:', responseData);
        const errorMessage = responseData.message || 'Erro na API do PagBank';
        const err = new Error(errorMessage);
        err.status = response.status;
        err.details = responseData;
        throw err;
      }

      console.log('✅ Pedido criado com sucesso:', responseData);
      return responseData;
    } catch (error) {
      console.error('❌ Erro ao criar pedido no PagBank:', error);
      throw error;
    }
  }

  async consultarPedido(orderId) {
    try {
      const response = await fetch(`${this.baseUrl}/orders/${orderId}`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData.message || 'Erro ao consultar pedido';
        throw new Error(errorMessage);
      }

      return responseData;
    } catch (error) {
      console.error('❌ Erro ao consultar pedido:', error);
      throw error;
    }
  }

  async cancelarPedido(orderId) {
    try {
      const response = await fetch(`${this.baseUrl}/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: this.getHeaders()
      });

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData.message || 'Erro ao cancelar pedido';
        throw new Error(errorMessage);
      }

      return responseData;
    } catch (error) {
      console.error('❌ Erro ao cancelar pedido:', error);
      throw error;
    }
  }

  prepareOrderPayload(orderData) {
    // Preparar dados do cliente para PagBank
    const customer = {
      name: orderData.customer.name,
      email: orderData.customer.email,
      tax_id: String(orderData.customer.document).replace(/\D/g, ''),
      phones: orderData.customer.phones || [
        {
          country: "55",
          area: "11", 
          number: "999999999",
          type: "MOBILE"
        }
      ]
    };

    // Preparar itens para PagBank
    const items = (orderData.items || []).map(item => ({
      name: item.description || item.name || 'Item',
      quantity: Number(item.quantity || 1),
      unit_amount: Number(item.amount)
    }));

    // Preparar pagamentos para PagBank
    const payments = this.preparePagbankPayments(orderData);

    const payload = {
      reference_id: orderData.reference_id || orderData.code || `order-${Date.now()}`,
      customer,
      items,
      ...payments
    };

    // Adicionar shipping se fornecido
    if (orderData.shipping || orderData.billing_address) {
      payload.shipping = this.prepareShipping(orderData.shipping || orderData.billing_address);
    }

    // Adicionar notification_urls se fornecido
    if (orderData.notification_urls) {
      payload.notification_urls = orderData.notification_urls;
    }

    return payload;
  }

  preparePagbankPayments(orderData) {
    const payments = orderData.payments || [];
    const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0) || orderData.amount;
    
    // Para PagBank, precisamos determinar o método de pagamento principal
    const primaryPayment = payments.find(p => p.payment_method) || payments[0];
    
    if (!primaryPayment) {
      throw new Error('Método de pagamento não especificado');
    }

    const result = {};

    switch (primaryPayment.payment_method) {
      case 'pix':
        result.qr_codes = [{
          amount: {
            value: totalAmount
          },
          expiration_date: this.getExpirationDate(primaryPayment.pix?.expires_in)
        }];
        break;
        
      case 'credit_card':
        result.charges = [{
          reference_id: `charge-${Date.now()}`,
          description: primaryPayment.description || "Pagamento com cartão de crédito",
          amount: {
            value: totalAmount,
            currency: "BRL"
          },
          payment_method: {
            type: "CREDIT_CARD",
            installments: primaryPayment.credit_card?.installments || 1,
            capture: primaryPayment.credit_card?.capture !== false,
            soft_descriptor: primaryPayment.credit_card?.soft_descriptor || "PulaKatraca",
            card: this.prepareCreditCardPayload(primaryPayment.credit_card)
          },
          notification_urls: orderData.notification_urls || []
        }];
        break;
        
      case 'debit_card':
        result.charges = [{
          reference_id: `charge-${Date.now()}`,
          description: primaryPayment.description || "Pagamento com cartão de débito",
          amount: {
            value: totalAmount,
            currency: "BRL"
          },
          payment_method: {
            type: "DEBIT_CARD",
            card: this.prepareDebitCardPayload(primaryPayment.debit_card)
          },
          notification_urls: orderData.notification_urls || []
        }];
        break;
        
      case 'boleto':
        result.charges = [{
          reference_id: `charge-${Date.now()}`,
          description: primaryPayment.description || "Pagamento com boleto",
          amount: {
            value: totalAmount,
            currency: "BRL"
          },
          payment_method: {
            type: "BOLETO",
            boleto: this.prepareBoletoPayload(primaryPayment.boleto)
          },
          notification_urls: orderData.notification_urls || []
        }];
        break;
        
      default:
        throw new Error(`Método de pagamento não suportado: ${primaryPayment.payment_method}`);
    }

    return result;
  }

  prepareShipping(shippingData) {
    return {
      address: {
        street: shippingData.street || shippingData.address?.street || 'Rua não informada',
        number: shippingData.number || shippingData.address?.number || 'S/N',
        complement: shippingData.complement || shippingData.address?.complement,
        locality: shippingData.locality || shippingData.address?.locality || shippingData.neighborhood,
        city: shippingData.city || shippingData.address?.city,
        region_code: shippingData.region_code || shippingData.address?.region_code || shippingData.state,
        country: shippingData.country || shippingData.address?.country || 'BRA',
        postal_code: shippingData.postal_code || shippingData.address?.postal_code || shippingData.zipcode
      }
    };
  }

  getExpirationDate(expiresIn) {
    const now = new Date();
    const expirationTime = expiresIn || 3600; // 1 hora por padrão
    now.setSeconds(now.getSeconds() + expirationTime);
    return now.toISOString();
  }

  prepareCreditCardPayload(creditCard) {
    // Para PagBank, o cartão vai dentro do payment_method
    if (creditCard.card_token || creditCard.token) {
      return {
        id: creditCard.card_token || creditCard.token
      };
    } else if (creditCard.card_id) {
      return {
        id: creditCard.card_id
      };
    } else if (creditCard.card && creditCard.card.number) {
      return {
        number: creditCard.card.number.replace(/\s/g, ''),
        exp_month: String(creditCard.card.exp_month).padStart(2, '0'),
        exp_year: String(creditCard.card.exp_year),
        security_code: creditCard.card.cvv,
        holder: {
          name: creditCard.card.holder_name,
          tax_id: creditCard.card.holder_tax_id || creditCard.card.tax_id
        }
      };
    }

    throw new Error('Dados do cartão de crédito não fornecidos');
  }

  prepareDebitCardPayload(debitCard) {
    // Para PagBank, o cartão de débito usa a mesma estrutura do crédito
    if (debitCard.card_token || debitCard.token) {
      return {
        id: debitCard.card_token || debitCard.token
      };
    } else if (debitCard.card_id) {
      return {
        id: debitCard.card_id
      };
    } else if (debitCard.card && debitCard.card.number) {
      return {
        number: debitCard.card.number.replace(/\s/g, ''),
        exp_month: String(debitCard.card.exp_month).padStart(2, '0'),
        exp_year: String(debitCard.card.exp_year),
        security_code: debitCard.card.cvv,
        holder: {
          name: debitCard.card.holder_name
        }
      };
    }

    throw new Error('Dados do cartão de débito não fornecidos');
  }

  prepareBoletoPayload(boleto) {
    return {
      due_date: boleto?.due_date || this.getDefaultDueDate(),
      instruction_lines: {
        line_1: boleto?.instructions || 'Pagamento referente ao pedido PulaKatraca'
      }
    };
  }

  getDefaultDueDate() {
    const date = new Date();
    date.setDate(date.getDate() + 3);
    return date.toISOString().split('T')[0];
  }
}

export default PagbankService;
