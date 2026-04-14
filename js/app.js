/**
 * APP.JS — Controlador principal do TR BOT
 * COGERH — TR BOT v1.0
 */

var App = (function() {

  var TOTAL_STEPS = 8;
  var STEP_TITLES = [
    'Identificação do Processo',
    'Objeto da Contratação',
    'Itens e Valores',
    'Modalidade e Prazos',
    'Necessidade e Justificativa',
    'Requisitos e Cláusulas',
    'Gestão e Fiscalização',
    'Recursos e Habilitação'
  ];

  /* ---- Screens ---- */
  function showScreen(id) {
    ['screen-home','screen-wizard','screen-preview'].forEach(function(s) {
      var el = document.getElementById(s);
      if (el) el.classList.add('hidden');
    });
    var target = document.getElementById(id);
    if (target) target.classList.remove('hidden');
  }

  /* ---- HOME ---- */
  function initHome() {
    // Check for draft
    if (FormManager.hasDraft()) {
      var banner = document.getElementById('draft-banner');
      if (banner) banner.classList.remove('hidden');
    }

    // Type selection cards
    document.querySelectorAll('.type-card').forEach(function(card) {
      card.addEventListener('click', function() {
        document.querySelectorAll('.type-card').forEach(function(c) { c.classList.remove('selected'); });
        card.classList.add('selected');
        FormManager.setTipo(card.dataset.tipo);
        document.getElementById('btn-start').disabled = false;
      });
    });

    document.getElementById('btn-start').addEventListener('click', function() {
      var tipo = FormManager.getState().tipo;
      if (!tipo) { alert('Selecione o tipo de contratação.'); return; }
      showScreen('screen-wizard');
      initWizard();
    });

    document.getElementById('btn-continue-draft').addEventListener('click', function() {
      FormManager.loadState();
      showScreen('screen-wizard');
      initWizard();
    });

    document.getElementById('btn-new-draft').addEventListener('click', function() {
      if (confirm('Deseja iniciar um novo TR? Os dados do rascunho atual serão apagados.')) {
        FormManager.clearState();
        document.getElementById('draft-banner').classList.add('hidden');
        document.querySelectorAll('.type-card').forEach(function(c){ c.classList.remove('selected'); });
        document.getElementById('btn-start').disabled = true;
      }
    });

    var btnNewTR = document.getElementById('btn-new-tr-header');
    if (btnNewTR) {
      btnNewTR.addEventListener('click', function() {
        if (confirm('Iniciar novo TR? Os dados não salvos serão perdidos.')) {
          FormManager.clearState();
          showScreen('screen-home');
          initHome();
        }
      });
    }
  }

  /* ---- WIZARD ---- */
  function initWizard() {
    var state = FormManager.getState();
    renderStep(state.step);
    updateProgress(state.step);

    document.getElementById('btn-prev').addEventListener('click', function() {
      var s = FormManager.getState();
      if (s.step > 1) {
        FormManager.setStep(s.step - 1);
        renderStep(s.step - 1);
        updateProgress(s.step - 1);
      } else {
        showScreen('screen-home');
      }
    });

    document.getElementById('btn-next').addEventListener('click', function() {
      try {
        var s = FormManager.getState();
        collectStepData(s.step);
        
        var errors = FormManager.validateStep(s.step);
        if (errors && errors.length > 0) {
          showStepErrors(errors);
          
          if (s.step === 3) {
            alert('Atenção: ' + errors[0].message);
          }
          return;
        }
        clearStepErrors();
        
        var currentStep = parseInt(s.step, 10);
        if (currentStep < TOTAL_STEPS) {
          FormManager.setStep(currentStep + 1);
          renderStep(currentStep + 1);
          updateProgress(currentStep + 1);
        } else {
          generateAndPreview();
        }
      } catch (e) {
        console.error(e);
        alert('Ocorreu um erro ao avançar: ' + e.message);
      }
    });
  }

  function updateProgress(step) {
    var pct = Math.round((step / TOTAL_STEPS) * 100);
    var fill = document.getElementById('progress-fill');
    if (fill) fill.style.width = pct + '%';

    var label = document.getElementById('step-label');
    if (label) label.innerHTML = 'Etapa <strong>' + step + '</strong> de ' + TOTAL_STEPS;

    var title = document.getElementById('step-title');
    if (title) title.textContent = STEP_TITLES[step-1] || '';

    var btnNext = document.getElementById('btn-next');
    if (btnNext) btnNext.textContent = step === TOTAL_STEPS ? '✅ Gerar TR' : 'Avançar →';

    // Update dots
    document.querySelectorAll('.step-dot').forEach(function(dot, idx) {
      dot.classList.remove('active','done');
      if (idx + 1 === step) dot.classList.add('active');
      else if (idx + 1 < step) dot.classList.add('done');
    });
  }

  function renderStep(step) {
    // Hide all steps
    document.querySelectorAll('.wizard-step').forEach(function(s) { s.classList.remove('active'); });
    var el = document.getElementById('step-' + step);
    if (el) {
      el.classList.add('active');
      // Populate fields from state
      populateStep(step);
      // Special setup per step
      if (step === 3) initItemsTable();
      if (step === 4) updateModalidade();
    }
  }

  function populateStep(step) {
    var data = FormManager.getData();
    var el = document.getElementById('step-' + step);
    if (!el) return;

    // Populate text/select/textarea inputs
    el.querySelectorAll('[data-field]').forEach(function(input) {
      var field = input.dataset.field;
      var val = data[field];
      if (val === undefined || val === null) return;
      if (input.type === 'checkbox') {
        input.checked = !!val;
      } else if (input.tagName === 'SELECT') {
        input.value = val;
      } else {
        input.value = val;
      }
    });
  }

  function collectStepData(step) {
    var el = document.getElementById('step-' + step);
    if (!el) return;
    el.querySelectorAll('[data-field]').forEach(function(input) {
      var field = input.dataset.field;
      if (input.type === 'checkbox') {
        FormManager.setField(field, input.checked);
      } else if (input.type === 'number') {
        FormManager.setField(field, input.value);
      } else {
        FormManager.setField(field, input.value);
      }
    });
    // Recalc total
    if (step === 3) FormManager.recalcTotal();
  }

  /* ---- STEP 3: Items Table ---- */
  function initItemsTable() {
    var data = FormManager.getData();
    // Add initial item if empty
    if (!data.itens || data.itens.length === 0) {
      FormManager.addItem();
    }
    renderItemsTable();

    var btnAdd = document.getElementById('btn-add-item');
    if (btnAdd) {
      btnAdd.onclick = function() {
        FormManager.addItem();
        renderItemsTable();
      };
    }
  }

  function renderItemsTable() {
    var data = FormManager.getData();
    var itens = data.itens || [];
    var tipo = FormManager.getState().tipo;
    var tbody = document.getElementById('items-tbody');
    var thead = document.querySelector('.items-table thead');
    
    if (!tbody || !thead) return;

    var hasGrupo = tipo === 'produtos';

    // Build thead
    thead.innerHTML = '<tr>' +
      '<th class="col-num">#</th>' +
      (hasGrupo ? '<th>Grupo</th>' : '') +
      '<th>Descrição</th>' +
      '<th>Especificação</th>' +
      '<th class="col-unit">UND</th>' +
      '<th class="col-qty">Qtd</th>' +
      '<th class="col-val">Valor</th>' +
      '<th class="col-total">Total</th>' +
      '<th class="col-del">❌</th>' +
      '</tr>';

    tbody.innerHTML = '';
    itens.forEach(function(item) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td class="col-num">' + (itens.indexOf(item)+1) + '</td>' +
        (hasGrupo ? '<td><input type="text" placeholder="Grupo 01" value="' + _esc(item.grupo) + '" onchange="App.updateItemField(' + item.id + ',\'grupo\',this.value)"></td>' : '') +
        '<td><input type="text" placeholder="Nome/Descrição" value="' + _esc(item.descricao) + '" onchange="App.updateItemField(' + item.id + ',\'descricao\',this.value)"></td>' +
        '<td><textarea placeholder="Especificação técnica" onchange="App.updateItemField(' + item.id + ',\'especificacao\',this.value)">' + _esc(item.especificacao) + '</textarea></td>' +
        '<td class="col-unit"><input type="text" placeholder="UND" value="' + _esc(item.unidade) + '" onchange="App.updateItemField(' + item.id + ',\'unidade\',this.value)"></td>' +
        '<td class="col-qty"><input type="number" placeholder="0" min="0" value="' + (item.quantidade||'') + '" oninput="App.updateItemField(' + item.id + ',\'quantidade\',this.value);App.refreshTotal()"></td>' +
        '<td class="col-val"><input type="text" placeholder="R$ 0,00" value="' + (item.valor_unitario||'') + '" onchange="App.updateItemField(' + item.id + ',\'valor_unitario\',this.value);App.refreshTotal()"></td>' +
        '<td class="col-total" id="item-total-' + item.id + '">' + (item.valor_total ? 'R$ ' + FormManager.formatMoney(item.valor_total) : '—') + '</td>' +
        '<td class="col-del"><button class="btn btn-danger btn-icon btn-sm" onclick="App.removeItem(' + item.id + ')" title="Remover">🗑</button></td>';
      tbody.appendChild(tr);
    });

    refreshTotal();
  }

  function refreshTotal() {
    var total = FormManager.recalcTotal();
    var totalEl = document.getElementById('items-total');
    if (totalEl) totalEl.textContent = 'R$ ' + FormManager.formatMoney(total);
    // Update individual totals
    var itens = FormManager.getData().itens || [];
    itens.forEach(function(item) {
      var el = document.getElementById('item-total-' + item.id);
      if (el) el.textContent = item.valor_total ? 'R$ ' + FormManager.formatMoney(item.valor_total) : '—';
    });
    // Trigger modalidade update if on step 4
    var state = FormManager.getState();
    if (state.step === 4) updateModalidade();
  }

  function updateItemField(id, field, value) {
    FormManager.updateItem(id, field, value);
  }

  function removeItem(id) {
    FormManager.removeItem(id);
    renderItemsTable();
  }

  /* ---- STEP 4: Modalidade ---- */
  function updateModalidade() {
    var data = FormManager.getData();
    var tipo = FormManager.getState().tipo;
    var total = data.valor_total || 0;
    var resultado = ModalidadeEngine.calcular(total, tipo);
    var container = document.getElementById('modalidade-result');
    if (!container) return;

    if (!resultado || total <= 0) {
      container.innerHTML = '<div class="alert alert-info"><span class="alert-icon">ℹ️</span><span>Informe os itens e valores na etapa anterior para calcular a modalidade automaticamente.</span></div>';
      return;
    }

    var m = resultado.modalidade;
    var limites = resultado.limites;
    var tipoLabel = tipo === 'servicos' ? 'Serviços' : 'Produtos/Bens';
    var fmtM = function(v){ return 'R$ ' + v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}); };

    container.innerHTML =
      '<div class="modalidade-card ' + m.cor + '">' +
        '<div class="modalidade-badge">' + m.sigla + '</div>' +
        '<div class="modalidade-name">' + m.icone + ' ' + m.nome + '</div>' +
        '<div class="modalidade-legal">' + m.legal + '</div>' +
        '<div class="modalidade-value-range">' + resultado.faixaInfo + '</div>' +
        '<p style="margin-top:10px;font-size:0.83rem;color:var(--text-secondary)">' + m.descricao + '</p>' +
        (m.aviso ? '<div class="alert alert-warning" style="margin-top:10px"><span class="alert-icon">⚠️</span><span>' + m.aviso + '</span></div>' : '') +
      '</div>' +
      '<div style="margin-top:8px;font-size:0.78rem;color:var(--text-muted)">Limites para ' + tipoLabel + ': Dispensa até ' + fmtM(limites.dispensa) + ' · Cotação até ' + fmtM(limites.cotacao) + ' · Pregão acima de ' + fmtM(limites.cotacao) + '</div>';

    // Store result
    FormManager.setField('modalidade_resultado', resultado);
    FormManager.setField('modalidade_auto', m.id);
  }

  /* ---- Validation UI ---- */
  function showStepErrors(errors) {
    clearStepErrors();
    if (!errors) return;
    errors.forEach(function(err) {
      if (err.field === 'itens') return; // itens handled via alert
      var input = document.querySelector('[data-field="' + err.field + '"]');
      if (input) {
        input.classList.add('error');
        var parent = input.closest('.form-group') || input.parentElement;
        var msg = document.createElement('div');
        msg.className = 'field-error';
        msg.innerHTML = '⚠️ ' + err.message;
        parent.appendChild(msg);
      }
    });
    // Scroll to first error
    var first = document.querySelector('.error');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function clearStepErrors() {
    document.querySelectorAll('.error').forEach(function(el) { el.classList.remove('error'); });
    document.querySelectorAll('.field-error').forEach(function(el) { el.remove(); });
  }

  /* ---- GENERATE & PREVIEW ---- */
  function generateAndPreview() {
    collectStepData(FormManager.getState().step);
    var tipo = FormManager.getState().tipo;
    var data = FormManager.getData();
    var html = Generator.generate(tipo, data);

    var content = document.getElementById('tr-document-content');
    if (content) {
      content.innerHTML = html;
      // Injeta IDs para a navegação funcionar
      content.querySelectorAll('.tr-section').forEach(function(sec, i) {
        sec.id = 'sec-' + i;
      });
    }

    // Update nav items
    _updatePreviewNav();

    showScreen('screen-preview');

    // Setup export buttons
    var btnPrint = document.getElementById('btn-print');
    if (btnPrint) btnPrint.onclick = ExportManager.printTR;

    var btnCopy = document.getElementById('btn-copy');
    if (btnCopy) btnCopy.onclick = ExportManager.copyText;

    var btnEdit = document.getElementById('btn-edit');
    if (btnEdit) btnEdit.onclick = function() {
      showScreen('screen-wizard');
      renderStep(FormManager.getState().step);
      updateProgress(FormManager.getState().step);
    };

    var btnNewFinal = document.getElementById('btn-new-final');
    if (btnNewFinal) btnNewFinal.onclick = function() {
      if (confirm('Iniciar novo TR? Os dados atuais serão perdidos.')) {
        FormManager.clearState();
        showScreen('screen-home');
      }
    };
  }

  function _updatePreviewNav() {
    var tipo = FormManager.getState().tipo;
    var sections = tipo === 'servicos'
      ? ['Do Objeto','Especificações','Prazo de Vigência','Necessidade','Solução','Requisitos','Execução','Gestão','Recebimento','Obrigações','Habilitação','Recursos']
      : ['Do Objeto','Especificações','Prazo de Vigência','Necessidade','Solução','Requisitos','Execução','Gestão','Recebimento','Obrigações','Habilitação','Recursos','Sanções','Disposições'];
    var nav = document.getElementById('preview-nav-items');
    if (!nav) return;
    nav.innerHTML = sections.map(function(s,i) {
      return '<a class="preview-nav-item" href="#sec-' + i + '">' + (i+1) + '. ' + s + '</a>';
    }).join('');
  }

  /* ---- Toggle fields ---- */
  function initToggle(toggleId, fieldId) {
    var toggle = document.getElementById(toggleId);
    var field = document.getElementById(fieldId);
    if (!toggle || !field) return;
    toggle.addEventListener('change', function() {
      field.classList.toggle('visible', toggle.checked);
    });
  }

  /* ---- Utilities ---- */
  function _esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ---- INIT ---- */
  function init() {
    showScreen('screen-home');
    initHome();
  }

  // Public API
  return {
    init:            init,
    updateItemField: updateItemField,
    removeItem:      removeItem,
    refreshTotal:    refreshTotal,
    updateModalidade:updateModalidade,
  };

})();

// Bootstrap
document.addEventListener('DOMContentLoaded', function() {
  App.init();
});
