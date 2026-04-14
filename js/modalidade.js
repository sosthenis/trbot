/**
 * MODALIDADE.JS — Motor de cálculo da modalidade licitatória
 * COGERH — TR BOT v1.0
 * Base legal: Lei Federal nº 13.303/2016 + Regulamento COGERH 2022
 *             Decreto Estadual CE nº 35.067/2022
 */

var ModalidadeEngine = (function() {

  // Limiares em reais (atualizar conforme decreto vigente)
  var LIMITES = {
    servicos: {
      dispensa:  57120.00,   // Até este valor: Dispensa
      cotacao:   350000.00,  // Até este valor: Cotação Eletrônica
                             // Acima: Pregão Eletrônico
    },
    produtos: {
      dispensa:  28560.00,
      cotacao:   176000.00,
    }
  };

  var MODALIDADES = {
    DISPENSA: {
      id: 'dispensa',
      nome: 'Dispensa de Licitação',
      subtipo: 'Compra Direta',
      sigla: 'DL',
      cor: 'dispensa',
      icone: '📋',
      legal: 'Art. 29, I da Lei Federal nº 13.303/2016 c/c Regulamento COGERH 2022',
      descricao: 'Para contratações com valor abaixo do limite de dispensa, é possível realizar a compra direta, mediante justificativa de preço.',
      aviso: '⚠️ Certifique-se de elaborar a devida Justificativa de Preço e enquadramento legal na hipótese de dispensa.',
    },
    COTACAO: {
      id: 'cotacao',
      nome: 'Cotação Eletrônica',
      subtipo: 'Procedimento Auxiliar',
      sigla: 'CE',
      cor: 'cotacao',
      icone: '🔖',
      legal: 'Art. 78, IV da Lei Federal nº 13.303/2016 c/c Decreto Estadual CE nº 35.067/2022',
      descricao: 'Para bens e serviços comuns de menor valor, com ampla cotação eletrônica de preços no mercado.',
      aviso: null,
    },
    PREGAO: {
      id: 'pregao',
      nome: 'Pregão Eletrônico',
      subtipo: 'Forma Eletrônica',
      sigla: 'PE',
      cor: 'pregao',
      icone: '⚖️',
      legal: 'Art. 32, IV da Lei Federal nº 13.303/2016 c/c Decreto Estadual CE nº 35.067/2022',
      descricao: 'Modalidade obrigatória para bens e serviços comuns com valor acima do limite de cotação eletrônica.',
      aviso: null,
    }
  };

  function calcular(valor, tipo) {
    tipo = tipo || 'servicos';
    var limites = LIMITES[tipo] || LIMITES.servicos;

    if (valor <= 0) return null;

    var modalidade;
    if (valor <= limites.dispensa) {
      modalidade = MODALIDADES.DISPENSA;
    } else if (valor <= limites.cotacao) {
      modalidade = MODALIDADES.COTACAO;
    } else {
      modalidade = MODALIDADES.PREGAO;
    }

    return {
      modalidade: modalidade,
      valor: valor,
      tipo: tipo,
      limites: limites,
      faixaInfo: _getFaixaInfo(valor, tipo, limites)
    };
  }

  function _getFaixaInfo(valor, tipo, limites) {
    var tipoLabel = tipo === 'servicos' ? 'serviços' : 'produtos/bens';
    if (valor <= limites.dispensa) {
      return 'Valor (R$ ' + _fmt(valor) + ') está abaixo do limite de dispensa para ' + tipoLabel + ' (R$ ' + _fmt(limites.dispensa) + ').';
    } else if (valor <= limites.cotacao) {
      return 'Valor (R$ ' + _fmt(valor) + ') está entre o limite de dispensa (R$ ' + _fmt(limites.dispensa) + ') e o limite de cotação eletrônica (R$ ' + _fmt(limites.cotacao) + ') para ' + tipoLabel + '.';
    } else {
      return 'Valor (R$ ' + _fmt(valor) + ') está acima do limite de cotação eletrônica (R$ ' + _fmt(limites.cotacao) + ') para ' + tipoLabel + '.';
    }
  }

  function _fmt(v) {
    return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getLimites(tipo) {
    return LIMITES[tipo] || LIMITES.servicos;
  }

  function getModalidadeById(id) {
    for (var key in MODALIDADES) {
      if (MODALIDADES[key].id === id) return MODALIDADES[key];
    }
    return null;
  }

  return {
    calcular: calcular,
    getLimites: getLimites,
    getModalidadeById: getModalidadeById,
    MODALIDADES: MODALIDADES
  };

})();
