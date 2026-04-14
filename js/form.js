/**
 * FORM.JS — Lógica de formulário, validação e localStorage
 * COGERH — TR BOT v1.0
 */

var FormManager = (function() {

  var STORAGE_KEY = 'cogerh_tr_bot_draft';

  // Estado do formulário
  var state = {
    tipo: null,  // 'servicos' | 'produtos'
    step: 1,
    data: {
      // Etapa 1 — Identificação
      processo: '',
      unidade: '',
      responsavel: '',
      autoridade: '',
      data_elaboracao: '',
      cidade: 'Fortaleza-CE',

      // Etapa 2 — Objeto
      objeto_descricao: '',
      criterio_julgamento: 'menor_preco',
      regime_execucao: 'empreitada_global',    // serviços
      forma_fornecimento: 'parcelada',          // produtos
      licitacao_por: 'item',

      // Etapa 3 — Itens
      itens: [],
      grupos: [],
      valor_total: 0,
      valor_sigiloso: false,

      // Etapa 4 — Modalidade e Prazo
      modalidade_auto: '',
      modalidade_manual: '',
      modalidade_justificativa: '',
      prazo_vigencia_num: '12',
      prazo_vigencia_unidade: 'meses',
      prazo_execucao_num: '30',
      prazo_execucao_unidade: 'dias',
      servico_continuo: false,
      prazo_receb_prov: '5',
      prazo_receb_def: '5',
      prazo_garantia_prod: '12',

      // Etapa 5 — Necessidade
      necessidade: '',
      etp_anexado: true,
      solucao_descricao: '',

      // Etapa 6 — Requisitos / Cláusulas
      subcontratacao: 'nao',          // 'nao' | 'parcial'
      subcontratacao_pct: '25',
      garantia: 'nao',               // 'nao' | 'sim'
      garantia_pct: '5',
      garantia_momento: 'apos',      // 'apos' | 'antes'
      garantia_prazo: '10',
      indicacao_marca: false,        // produtos
      matriz_risco: false,
      risco_contratante: '',
      risco_contratado: '',
      sustentabilidade_extra: '',

      // Etapa 7 — Gestão
      fiscal: '',
      gestor: '',
      local_entrega: '',
      rotinas_fiscalizacao: '',

      // Etapa 8 — Recursos / Habilitação
      fonte_recursos: 'Fonte 701',
      qualificacao_tecnica: false,
      parcelas_relevancia: [],
      exige_balanco: false,
      permite_consorcio: false,

      // Resultados
      modalidade_resultado: null,
    }
  };

  // ---- Persistência ----

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch(e) { console.warn('Erro ao salvar rascunho:', e); }
  }

  function loadState() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        var parsed = JSON.parse(saved);
        state.tipo = parsed.tipo;
        state.step = parsed.step || 1;
        state.data = Object.assign({}, state.data, parsed.data);
        return true;
      }
    } catch(e) { console.warn('Erro ao carregar rascunho:', e); }
    return false;
  }

  function clearState() {
    localStorage.removeItem(STORAGE_KEY);
    state.tipo = null;
    state.step = 1;
    state.data = {
      processo: '', unidade: '', responsavel: '', autoridade: '',
      data_elaboracao: '', cidade: 'Fortaleza-CE',
      objeto_descricao: '', criterio_julgamento: 'menor_preco',
      regime_execucao: 'empreitada_global', forma_fornecimento: 'parcelada',
      licitacao_por: 'item', itens: [], grupos: [], valor_total: 0,
      valor_sigiloso: false, modalidade_auto: '', modalidade_manual: '',
      modalidade_justificativa: '', prazo_vigencia_num: '12',
      prazo_vigencia_unidade: 'meses', prazo_execucao_num: '30',
      prazo_execucao_unidade: 'dias', servico_continuo: false,
      prazo_receb_prov: '5', prazo_receb_def: '5', prazo_garantia_prod: '12',
      necessidade: '', etp_anexado: true, solucao_descricao: '',
      subcontratacao: 'nao', subcontratacao_pct: '25', garantia: 'nao',
      garantia_pct: '5', garantia_momento: 'apos', garantia_prazo: '10',
      indicacao_marca: false, matriz_risco: false, risco_contratante: '',
      risco_contratado: '', sustentabilidade_extra: '',
      fiscal: '', gestor: '', local_entrega: '', rotinas_fiscalizacao: '',
      fonte_recursos: 'Fonte 701', qualificacao_tecnica: false,
      parcelas_relevancia: [], exige_balanco: false, permite_consorcio: false,
      modalidade_resultado: null,
    };
  }

  function hasDraft() {
    return localStorage.getItem(STORAGE_KEY) !== null;
  }

  // ---- Items management ----

  function addItem(grupo) {
    var newItem = {
      id: Date.now(),
      grupo: grupo || '',
      descricao: '',
      especificacao: '',
      unidade: '',
      quantidade: '',
      valor_unitario: '',
      valor_total: 0
    };
    state.data.itens.push(newItem);
    saveState();
    return newItem;
  }

  function removeItem(id) {
    state.data.itens = state.data.itens.filter(function(i) { return i.id !== id; });
    recalcTotal();
    saveState();
  }

  function updateItem(id, field, value) {
    var item = state.data.itens.find(function(i) { return i.id === id; });
    if (item) {
      item[field] = value;
      if (field === 'quantidade' || field === 'valor_unitario') {
        var qty = parseFloat(item.quantidade) || 0;
        var val = parseMoney(item.valor_unitario);
        item.valor_total = qty * val;
      }
      recalcTotal();
      saveState();
    }
  }

  function recalcTotal() {
    var total = state.data.itens.reduce(function(sum, item) {
      return sum + (parseFloat(item.valor_total) || 0);
    }, 0);
    state.data.valor_total = total;
    return total;
  }

  // ---- Validation ----

  var STEP_RULES = {
    1: [
      { field: 'processo',     label: 'Número do Processo' },
      { field: 'unidade',      label: 'Unidade Requisitante' },
      { field: 'responsavel',  label: 'Responsável pela Unidade' },
      { field: 'autoridade',   label: 'Autoridade Competente' },
      { field: 'data_elaboracao', label: 'Data de Elaboração' },
    ],
    2: [
      { field: 'objeto_descricao', label: 'Descrição do Objeto' },
    ],
    3: [
      { field: 'itens', label: 'Itens da contratação', custom: function(d) {
        return d.itens.length > 0 || 'Adicione pelo menos 1 item';
      }},
    ],
    4: [
      { field: 'prazo_vigencia_num', label: 'Prazo de Vigência' },
    ],
    5: [
      { field: 'necessidade', label: 'Necessidade da Contratação' },
    ],
    7: [
      { field: 'fiscal',        label: 'Fiscal do Contrato' },
      { field: 'gestor',        label: 'Gestor do Contrato' },
      { field: 'local_entrega', label: 'Local de Entrega/Execução' },
    ],
    8: [
      { field: 'fonte_recursos', label: 'Fonte de Recursos' },
    ],
  };

  function validateStep(step) {
    var rules = STEP_RULES[step];
    var errors = [];
    if (!rules) return errors;

    rules.forEach(function(rule) {
      if (rule.custom) {
        var msg = rule.custom(state.data);
        if (msg !== true && msg) errors.push({ field: rule.field, message: msg });
      } else {
        var val = state.data[rule.field];
        if (!val || (typeof val === 'string' && !val.trim())) {
          errors.push({ field: rule.field, message: rule.label + ' é obrigatório.' });
        }
      }
    });
    return errors;
  }

  // ---- Helpers ----

  function parseMoney(str) {
    if (!str) return 0;
    return parseFloat(String(str).replace(/\./g, '').replace(',', '.')) || 0;
  }

  function formatMoney(val) {
    return (parseFloat(val) || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function getState() { return state; }
  function getData()  { return state.data; }
  function setField(field, value) {
    state.data[field] = value;
    saveState();
  }
  function setTipo(tipo) { state.tipo = tipo; saveState(); }
  function setStep(step) { state.step = step; saveState(); }

  return {
    getState:      getState,
    getData:       getData,
    setField:      setField,
    setTipo:       setTipo,
    setStep:       setStep,
    saveState:     saveState,
    loadState:     loadState,
    clearState:    clearState,
    hasDraft:      hasDraft,
    addItem:       addItem,
    removeItem:    removeItem,
    updateItem:    updateItem,
    recalcTotal:   recalcTotal,
    validateStep:  validateStep,
    parseMoney:    parseMoney,
    formatMoney:   formatMoney,
  };

})();
