/**
 * TEMPLATES/TR-PRODUTOS.JS — Template do TR de Produtos/Bens
 * COGERH — TR BOT v1.0
 * Baseado no TR NOVO.odt (exemplo real de aquisição de materiais)
 */

var TemplateProdutos = (function() {

  function render(d, opts) {
    opts = opts || {};
    var fmtMoney = function(v) {
      return 'R$ ' + (parseFloat(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
    };

    var criterioLabel = {
      'menor_preco':       'MENOR PREÇO',
      'maior_desconto':    'MAIOR DESCONTO',
      'menor_preco_lote':  'MENOR PREÇO POR LOTE'
    }[d.criterio_julgamento] || 'MENOR PREÇO';

    var fornecimentoLabel = {
      'integral':  'INTEGRAL',
      'parcelada': 'PARCELADA'
    }[d.forma_fornecimento] || 'PARCELADA';

    var prazoVigLabel = d.prazo_vigencia_num + ' (' + _numPorExtenso(d.prazo_vigencia_num) + ') ' + d.prazo_vigencia_unidade;
    var prazoExecLabel = d.prazo_execucao_num + ' (' + _numPorExtenso(d.prazo_execucao_num) + ') ' + d.prazo_execucao_unidade;
    var prazoProv = d.prazo_receb_prov + ' (' + _numPorExtenso(d.prazo_receb_prov) + ')';
    var prazoDef = d.prazo_receb_def + ' (' + _numPorExtenso(d.prazo_receb_def) + ')';
    var prazoGarantia = d.prazo_garantia_prod + ' (' + _numPorExtenso(d.prazo_garantia_prod) + ') meses';

    var html = '<table class="tr-print-layout" style="width:100%; border:none; border-collapse:collapse;">';
    html += '<thead><tr><td style="border:none; padding-bottom:30px;">';
    html += '<div style="display:flex; justify-content:space-between; align-items:flex-start;">';
    html += '<img src="assets/logo-cogerh.png" alt="COGERH" style="height:60px; object-fit:contain;" onerror="this.style.display=\'none\'">';
    html += '<img src="assets/logo-ceara.png" alt="Governo do Estado" style="height:70px; object-fit:contain;" onerror="this.style.display=\'none\'">';
    html += '</div>';
    html += '</td></tr></thead>';
    html += '<tbody><tr><td style="border:none;">';

    // ---- CABEÇALHO ----
    html += '<div class="tr-print-header" style="text-align:center; margin-bottom: 24pt;">';
    html += '<div class="tr-print-title" style="font-size: 14pt; font-weight: bold; margin-bottom: 4pt;">TERMO DE REFERÊNCIA</div>';
    html += '<div class="tr-print-process" style="font-size: 11pt; margin-bottom: 2pt;">Processo n° <strong><span style="background-color:yellow;">' + (d.processo||'_________________') + '</span></strong></div>';
    html += '<div class="tr-print-unit" style="font-size: 11pt; font-weight: bold; text-transform: uppercase;">UNIDADE REQUISITANTE: <strong>' + (d.unidade||'_________________') + '</strong></div>';
    html += '</div>';

    // ---- 1. OBJETO ----
    var licitacaoPor = d.licitacao_por || 'item';
    var licitacaoLabel = { 'item':'ITEM','grupo':'GRUPO','lote':'LOTE' }[licitacaoPor] || 'ITEM';
    var objHtml = '<div class="tr-section"><div class="tr-section-title">1. DO OBJETO</div>';
    objHtml += '<p class="tr-clause"><strong>1.1.</strong> ' + (d.objeto_descricao || 'Aquisição de _______________________, de acordo com as especificações e quantitativos previstos neste Termo de Referência.') + '</p>';

    // Grupos (se houver)
    var grupos = _extractGrupos(d.itens);
    if (grupos.length > 1) {
      objHtml += '<p class="tr-clause"><strong>1.2.</strong> Para fins de organização, os itens objeto desta contratação foram segmentados em <strong>' + grupos.length + '</strong> grupos distintos, conforme a natureza dos materiais e o mercado fornecedor:</p>';
      grupos.forEach(function(g, idx) {
        objHtml += '<p class="tr-clause"><strong>1.2.' + (idx+1) + '. GRUPO 0' + (idx+1) + ' (' + g.nome + '):</strong> Compreende o fornecimento dos seguintes itens: ' + g.itens.map(function(i){ return i.descricao; }).join(', ') + '.</p>';
      });
      objHtml += '<p class="tr-clause"><strong>1.3.</strong> O fornecimento deverá obedecer rigorosamente às especificações técnicas, quantitativos, normas da ABNT e condições de entrega estabelecidas neste Termo de Referência.</p>';
      objHtml += '<p class="tr-clause"><strong>1.4.</strong> Este objeto será realizado através de licitação na modalidade <strong>' + _getModalidadeTexto(d) + '</strong>, na forma <strong>ELETRÔNICA</strong>, com adoção do critério de julgamento pelo <strong>' + criterioLabel + ' POR LOTE</strong>, com a forma de fornecimento <strong>' + fornecimentoLabel + '</strong>.</p>';
    } else {
      objHtml += '<p class="tr-clause"><strong>1.2.</strong> Este objeto será realizado através de licitação na modalidade <strong>' + _getModalidadeTexto(d) + '</strong>, na forma <strong>ELETRÔNICA</strong>, com adoção do critério de julgamento pelo <strong>' + criterioLabel + '</strong>, com a forma de fornecimento <strong>' + fornecimentoLabel + '</strong>.</p>';
    }
    objHtml += '</div>';
    html += objHtml;

    // ---- 2. ESPECIFICAÇÕES ----
    html += '<div class="tr-section"><div class="tr-section-title">2. DAS ESPECIFICAÇÕES, QUANTITATIVOS E ESTIMATIVA DO VALOR DA CONTRATAÇÃO</div>';
    html += _buildTabelaProdutos(d.itens, licitacaoPor, d.valor_sigiloso, fmtMoney);
    html += '<p class="tr-clause"><strong>2.1.</strong> Havendo divergências entre as especificações deste anexo e as do sistema, prevalecerão as deste anexo.</p>';
    html += '<p class="tr-clause"><strong>2.2.</strong> O objeto desta contratação não se enquadra como sendo de bem de luxo, conforme Decreto Estadual nº 34.450/2021.</p>';
    html += '<p class="tr-clause"><strong>2.3.</strong> Os bens objeto desta contratação são caracterizados como comuns nos termos do inciso IV do art. 32 da Lei Federal nº 13.303/2016.</p>';

    if (d.matriz_risco) {
      html += '<p class="tr-clause"><strong>2.4. Da Matriz de Risco</strong></p>';
      html += '<p class="tr-clause"><strong>2.4.1.</strong> A estimativa de custo levou em consideração o risco envolvido na contratação e sua alocação entre contratante e contratado.</p>';
      html += '<p class="tr-clause"><strong>2.4.2.</strong> Constituem riscos a serem suportados pelo contratante: ' + (d.risco_contratante || 'variações cambiais, alterações tributárias e mudanças regulatórias supervenientes à contratação.') + '</p>';
      html += '<p class="tr-clause"><strong>2.4.3.</strong> Constituem riscos a serem suportados pelo contratado: ' + (d.risco_contratado || 'oscilações de preços de insumos, custos logísticos, variações de mão de obra e demais custos operacionais.') + '</p>';
    }
    html += '</div>';

    // ---- 3. PRAZO DE VIGÊNCIA ----
    html += _sec('3. DO PRAZO DE VIGÊNCIA E DA ALTERAÇÃO CONTRATUAL', [
      '3.1. O prazo de vigência do contrato é de <strong>' + prazoVigLabel + '</strong>, contado a partir de sua celebração, observando o disposto no art. 71 da Lei Federal n° 13.303/2016.',
      '3.2. O contrato poderá ser alterado nos casos previstos nos arts. 72 e 81 da Lei Federal n° 13.303/2016 e conforme dispuser o Regulamento Interno de Licitações e Contratos da COGERH – 2022.'
    ]);

    // ---- 4. NECESSIDADE ----
    html += _sec('4. DA DESCRIÇÃO DA NECESSIDADE DA CONTRATAÇÃO', [
      '4.1. ' + (d.necessidade || '…………...'),
      '4.2. O objeto da contratação está previsto no plano de negócios e investimentos e com as diretrizes de logística sustentável, além de outros instrumentos de planejamento da Administração, definidos em regulamento do Poder Executivo Estadual, conforme art. 6º do Decreto Estadual nº 35.283/2023.'
    ]);

    // ---- 5. SOLUÇÃO ----
    var solucaoTexto = d.etp_anexado
      ? '5.1. A descrição da solução como um todo se encontra pormenorizada em tópico específico do Estudo Técnico Preliminar (ETP), documento constitutivo da primeira etapa do planejamento de contratação, anexado a este Termo.'
      : '5.1. ' + (d.solucao_descricao || '…………...');
    html += _sec('5. DESCRIÇÃO DA SOLUÇÃO COMO UM TODO CONSIDERANDO TODO O CICLO DE VIDA DO OBJETO', [solucaoTexto]);

    // ---- 6. REQUISITOS ----
    var sec6 = '';
    sec6 += '<p class="tr-clause"><strong>6.1. Subcontratação</strong></p>';
    if (d.subcontratacao === 'nao') {
      sec6 += '<p class="tr-clause"><strong>6.1.1.</strong> Não será admitida a subcontratação do objeto contratual, em razão da devida justificativa exposta no Estudo Técnico Preliminar, neste Termo ou nos autos do processo, conforme Acórdão 2450/2025 – TCU – Plenário.</p>';
    } else {
      var pctSubLabel = d.subcontratacao_pct + '% (' + _numPorExtenso(d.subcontratacao_pct) + ' por cento)';
      sec6 += '<p class="tr-clause"><strong>6.1.1.</strong> Será admitida a subcontratação parcial do objeto, até o limite de <strong>' + pctSubLabel + '</strong> do valor total do contrato.</p>';
    }

    sec6 += '<p class="tr-clause"><strong>6.2. Garantia Contratual</strong></p>';
    if (d.garantia === 'nao') {
      sec6 += '<p class="tr-clause"><strong>6.2.1.</strong> Não haverá exigência de garantia contratual da execução.</p>';
    } else {
      var pctGarLabel = d.garantia_pct + '% (' + _numPorExtenso(d.garantia_pct) + ' por cento)';
      sec6 += '<p class="tr-clause"><strong>6.2.1.</strong> A contratação conta com garantia de execução, nos moldes do art. 70 da Lei Federal nº 13.303/2016, em valor correspondente a <strong>' + pctGarLabel + '</strong> do valor contratual.</p>';
    }

    if (d.indicacao_marca) {
      sec6 += '<p class="tr-clause"><strong>6.3. Indicação ou Vedação de Marca ou Modelo</strong></p>';
      sec6 += '<p class="tr-clause"><strong>6.3.1.</strong> As marcas de referência indicadas nas especificações técnicas servem apenas como parâmetro de qualidade, sendo aceitos produtos similares de qualidade equivalente ou superior, desde que comprovada essa equivalência.</p>';
    }

    sec6 += '<p class="tr-clause"><strong>' + (d.indicacao_marca ? '6.4' : '6.3') + '. Sustentabilidade</strong></p>';
    sec6 += '<p class="tr-clause"><strong>' + (d.indicacao_marca ? '6.4.1' : '6.3.1') + '.</strong> Além dos critérios de sustentabilidade eventualmente inseridos na descrição do objeto, devem ser atendidos os seguintes requisitos: I – Preferência por produtos com certificação ambiental ou de baixo impacto ambiental; II – Embalagens recicláveis ou retornáveis; III – Produtos com menor emissão de compostos orgânicos voláteis (COV).' + (d.sustentabilidade_extra ? ' IV – ' + d.sustentabilidade_extra : '') + '</p>';

    html += '<div class="tr-section"><div class="tr-section-title">6. REQUISITOS DA CONTRATAÇÃO</div>' + sec6 + '</div>';

    // ---- 7. EXECUÇÃO / ENTREGA ----
    var sec7 = '';
    sec7 += '<p class="tr-clause"><strong>7.1.</strong> O prazo de entrega do objeto contratual é de até <strong>' + prazoExecLabel + '</strong> corridos, contado a partir do recebimento da primeira ordem de fornecimento ou instrumento equivalente.</p>';
    sec7 += '<p class="tr-clause"><strong>7.1.1.</strong> O prazo de entrega poderá ser prorrogado, nos termos da Lei Federal n° 13.303/2016.</p>';
    sec7 += '<p class="tr-clause"><strong>7.2. Condições de Entrega</strong></p>';
    sec7 += '<p class="tr-clause"><strong>7.2.1.</strong> O objeto contratual deverá ser entregue em <strong>' + (d.local_entrega||'local a ser definido pela COGERH') + '</strong>, em conformidade com as especificações e condições estabelecidas neste Termo.</p>';
    sec7 += '<p class="tr-clause"><strong>7.2.2.</strong> A quantidade ou prazo da entrega excepcionalmente poderão sofrer alterações por parte do contratante, devendo o contratado ser informado de forma antecipada de no mínimo 5 (cinco) dias antes do prazo previsto para entrega.</p>';
    sec7 += '<p class="tr-clause"><strong>7.2.3.</strong> Caso não seja possível a entrega na data assinalada, o contratado deverá comunicar as razões respectivas com pelo menos 5 (cinco) dias de antecedência para que qualquer pleito de prorrogação de prazo seja analisado, ressalvadas situações de caso fortuito e força maior.</p>';
    sec7 += '<p class="tr-clause"><strong>7.3. Da Garantia, Manutenção e Assistência Técnica</strong></p>';
    sec7 += '<p class="tr-clause"><strong>7.3.1.</strong> O prazo de garantia do bem objeto da contratação é de, no mínimo, <strong>' + prazoGarantia + '</strong> a contar da data de entrega na COGERH.</p>';
    sec7 += '<p class="tr-clause"><strong>7.3.2.</strong> A garantia será prestada com vistas a manter os bens ou produtos fornecidos em perfeitas condições de uso, sem qualquer ônus ou custo adicional para o contratante.</p>';
    sec7 += '<p class="tr-clause"><strong>7.3.5.</strong> Uma vez notificado, o contratado realizará a reparação ou substituição dos bens que apresentarem vício ou defeito no prazo de até 2 (dois) dias úteis, contados a partir da data de retirada do equipamento das dependências do contratante.</p>';
    html += '<div class="tr-section"><div class="tr-section-title">7. DA EXECUÇÃO DO OBJETO</div>' + sec7 + '</div>';

    // ---- 8. GESTÃO ----
    html += '<div class="tr-section"><div class="tr-section-title">8. MODELO DE GESTÃO DO CONTRATO</div>';
    html += _clausesGestao(d);
    html += '</div>';

    // ---- 9. RECEBIMENTO E PAGAMENTO ----
    html += '<div class="tr-section"><div class="tr-section-title">9. DA FORMA DE RECEBIMENTO, LIQUIDAÇÃO E PAGAMENTO</div>';
    html += _clausesPagamento(d, 'produto', prazoProv, prazoDef);
    html += '</div>';

    // ---- 10, 11. OBRIGAÇÕES ----
    html += '<div class="tr-section"><div class="tr-section-title">10. DAS OBRIGAÇÕES DO CONTRATANTE</div>';
    html += _obrigacoesContratante();
    html += '</div>';

    html += '<div class="tr-section"><div class="tr-section-title">11. DAS OBRIGAÇÕES DO CONTRATADO</div>';
    html += _obrigacoesContratadoProduto();
    html += '</div>';

    // ---- 12. HABILITAÇÃO ----
    html += '<div class="tr-section"><div class="tr-section-title">12. CRITÉRIOS DE SELEÇÃO DO FORNECEDOR</div>';
    html += _habilitacaoProduto(d);
    html += '</div>';

    // ---- 13. RECURSOS ----
    html += _sec('13. DOS RECURSOS ORÇAMENTÁRIOS', [
      '13.1. As despesas decorrentes da contratação serão provenientes dos recursos, <strong>' + (d.fonte_recursos||'Fonte 701') + '</strong>.'
    ]);

    // ---- 14. SANÇÕES ----
    html += _sec('14. DAS SANÇÕES ADMINISTRATIVAS', [
      '14.1. Pela inexecução total ou parcial das obrigações assumidas, garantida a prévia defesa, a Contratada estará sujeita às sanções previstas no art. 156 da Lei nº 14.133/2021, sendo elas: advertência; multa; impedimento de licitar e contratar; e declaração de inidoneidade para licitar ou contratar.',
      '14.2. As sanções previstas neste item poderão ser aplicadas cumulativamente, de acordo com a gravidade da infração, facultada a defesa prévia do interessado, no respectivo processo, no prazo de 15 (quinze) dias úteis.'
    ]);

    // ---- 15. DISPOSIÇÕES GERAIS ----
    html += _sec('15. DISPOSIÇÕES GERAIS', [
      '15.1. A Contratada obriga-se a aceitar, nas mesmas condições contratuais, os acréscimos ou supressões que se fizerem necessários, até o limite de 25% (vinte e cinco por cento) do valor inicial atualizado do contrato.',
      '15.2. Os casos omissos serão resolvidos com base na Lei nº 14.133/2021, Lei nº 13.303/2016 e demais legislações aplicáveis.'
    ]);

    // ---- ASSINATURA ----
    html += _assinatura(d);

    html += '</td></tr></tbody>';
    html += '<tfoot><tr><td style="border:none; padding-top:40px;">';
    html += '<div style="position:relative; width:100%; border-top:1px solid #ddd; padding-top:15px;">';
    html += '<div style="color:#999; font-size:8pt; line-height:1.4; text-align:left; margin-bottom:8px;">';
    html += 'Companhia de Gestão dos Recursos Hídricos (COGERH)<br>';
    html += 'Rua Adualdo Batista, 1550 \u2013 Parque Iracema. CEP: 60824-140<br>';
    html += 'Fortaleza/CE \u2013 Fone: (85) 3513-9099';
    html += '</div>';
    html += '<div style="text-align: right; width: 100%;">';
    html += '<img src="assets/logo-barra.png" alt="Rodapé COGERH" style="max-width:100%; max-height:40px; object-fit:contain;" onerror="this.style.display=\'none\'">';
    html += '</div>';
    html += '</div>';
    html += '</td></tr></tfoot></table>';

    return html;
  }

  // ---------- HELPERS INTERNOS ----------

  function _sec(title, clauses) {
    var html = '<div class="tr-section"><div class="tr-section-title">' + title + '</div>';
    clauses.forEach(function(c){ html += '<p class="tr-clause">' + c + '</p>'; });
    return html + '</div>';
  }

  function _getModalidadeTexto(d) {
    if (d.modalidade_resultado) return d.modalidade_resultado.modalidade.nome.toUpperCase();
    return 'PREGÃO';
  }

  function _extractGrupos(itens) {
    if (!itens || !itens.length) return [];
    var gruposMap = {};
    itens.forEach(function(item) {
      var g = item.grupo || 'GRUPO 01';
      if (!gruposMap[g]) gruposMap[g] = { nome: g, itens: [] };
      gruposMap[g].itens.push(item);
    });
    return Object.values(gruposMap);
  }

  function _buildTabelaProdutos(itens, licitacaoPor, sigiloso, fmtMoney) {
    if (!itens || !itens.length) return '';
    var grupos = _extractGrupos(itens);
    var html = '';

    grupos.forEach(function(grupo) {
      if (grupos.length > 1) {
        html += '<p class="tr-clause"><strong>' + grupo.nome + '</strong></p>';
      }
      html += '<table class="tr-table"><thead><tr>';
      html += '<th>ITEM</th><th>DESCRIÇÃO</th><th>UND</th><th>ESPECIFICAÇÃO TÉCNICA</th><th>QTDE</th>';
      if (!sigiloso) html += '<th>VALOR UNIT.</th><th>VALOR TOTAL</th>';
      html += '</tr></thead><tbody>';

      grupo.itens.forEach(function(item, idx) {
        html += '<tr>';
        html += '<td style="text-align:center">' + (idx+1) + '</td>';
        html += '<td>' + (item.descricao||'') + '</td>';
        html += '<td style="text-align:center">' + (item.unidade||'') + '</td>';
        html += '<td><small>' + (item.especificacao||'') + '</small></td>';
        html += '<td style="text-align:center">' + (item.quantidade||'') + '</td>';
        if (!sigiloso) {
          html += '<td style="text-align:right">' + (item.valor_unitario ? fmtMoney(item.valor_unitario) : '') + '</td>';
          html += '<td style="text-align:right;font-weight:600">' + (item.valor_total ? fmtMoney(item.valor_total) : '') + '</td>';
        }
        html += '</tr>';
      });

      if (!sigiloso) {
        var subtotal = grupo.itens.reduce(function(s,i){ return s+(parseFloat(i.valor_total)||0); }, 0);
        if (grupos.length > 1) {
          html += '<tr style="font-weight:700;background:rgba(0,168,150,0.08)">';
          html += '<td colspan="6" style="text-align:right">SUBTOTAL ' + grupo.nome + ':</td>';
          html += '<td style="text-align:right">' + fmtMoney(subtotal) + '</td>';
          html += '</tr>';
        }
      }
      html += '</tbody></table>';
    });

    if (!sigiloso) {
      var total = (itens||[]).reduce(function(s,i){ return s+(parseFloat(i.valor_total)||0); }, 0);
      html += '<div style="text-align:right;padding:8pt;font-weight:700;font-size:1.1em;color:var(--primary)">';
      html += 'VALOR TOTAL ESTIMADO: ' + fmtMoney(total);
      html += '</div>';
    }
    return html;
  }

  function _clausesGestao(d) {
    var fiscal = d.fiscal || '_________________';
    var gestor = d.gestor || '_________________';
    return [
      '<strong>8.1.</strong> O contrato deverá ser executado fielmente pelas partes, de acordo com as cláusulas avençadas e as normas da Lei Federal nº 13.303/2016, e cada parte responderá pelas consequências de sua inexecução total ou parcial.',
      '<strong>8.3.</strong> As comunicações entre o contratante e o contratado devem ser realizadas por escrito sempre que o ato exigir tal formalidade, admitindo-se o uso de mensagem eletrônica para esse fim.',
      '<strong>8.6.</strong> A execução do contrato será acompanhada e fiscalizada pelo servidor <strong>' + fiscal + '</strong>, designado fiscal do contrato, e gerida pelo servidor <strong>' + gestor + '</strong>, gestor do contrato, ou pelo respectivo substituto.',
      '<strong>8.7.</strong> A fiscalização se responsabilizará pelo acompanhamento da execução do objeto contratual, para que sejam cumpridas todas as condições estabelecidas no contrato.',
      '<strong>8.8.</strong> O gestor do contrato coordenará a atualização do processo de acompanhamento e fiscalização do contrato contendo todos os registros formais da execução no histórico de gerenciamento do contrato.',
    ].map(function(c){ return '<p class="tr-clause">' + c + '</p>'; }).join('');
  }

  function _clausesPagamento(d, tipo, prazoProv, prazoDef) {
    var html = '';
    html += '<p class="tr-clause"><strong>9.1. Recebimento do Objeto</strong></p>';
    html += '<p class="tr-clause"><strong>9.1.1.</strong> O recebimento do objeto será <strong>PROVISÓRIO</strong>, no prazo de <strong>' + prazoProv + '</strong> dias úteis, no ato da entrega, para verificação da conformidade com a Nota Fiscal e quantidades solicitadas, e <strong>DEFINITIVO</strong>, após a verificação da qualidade e das especificações técnicas, no prazo de até <strong>' + prazoDef + '</strong> dias úteis após o recebimento provisório.</p>';
    html += '<p class="tr-clause"><strong>9.2. Liquidação</strong></p>';
    html += '<p class="tr-clause"><strong>9.2.1.</strong> Recebida a nota fiscal ou documento de cobrança equivalente, correrá o prazo de 10 (dez) dias úteis para fins de liquidação, prorrogáveis por igual período.</p>';
    html += '<p class="tr-clause"><strong>9.3. Prazo de Pagamento</strong></p>';
    html += '<p class="tr-clause"><strong>9.3.1.</strong> O pagamento será efetuado no prazo de até 30 (trinta) dias corridos, contados da finalização da liquidação da despesa.</p>';
    html += '<p class="tr-clause"><strong>9.4. Forma de Pagamento</strong></p>';
    html += '<p class="tr-clause"><strong>9.4.1.</strong> O pagamento será realizado mediante crédito em conta corrente do contratado, preferencialmente no Banco do Brasil S/A, ou outro banco indicado pelo contratante.</p>';
    html += '<p class="tr-clause"><strong>9.4.3.</strong> Quando do pagamento, será efetuada a retenção tributária prevista na legislação aplicável.</p>';
    var totalVal = d.valor_total || 0;
    if (totalVal <= 4800000) {
      html += '<p class="tr-clause"><strong>9.4.4.</strong> O contratado regularmente optante pelo Simples Nacional, nos termos da Lei Complementar nº 123/2006, não sofrerá a retenção tributária quanto aos impostos e contribuições abrangidos por aquele regime.</p>';
    }
    return html;
  }

  function _obrigacoesContratante() {
    var items = [
      '10.1. Exigir o cumprimento de todas as obrigações assumidas pelo contratado, de acordo com este instrumento e seus anexos;',
      '10.2. Receber o objeto no prazo e condições estabelecidas neste Termo;',
      '10.3. Notificar o contratado, por escrito, sobre vícios, defeitos ou incorreções verificadas no objeto contratado, para que seja por ele substituído, reparado ou corrigido, às suas expensas;',
      '10.4. Acompanhar e fiscalizar a execução do contrato e o cumprimento das obrigações pelo contratado;',
      '10.6. Efetuar o pagamento ao contratado do valor correspondente à execução do objeto, no prazo, forma e condições estabelecidas neste Termo;',
      '10.10. Não responder por quaisquer compromissos assumidos pelo contratado com terceiros.',
    ];
    return items.map(function(c){ return '<p class="tr-clause">' + c + '</p>'; }).join('');
  }

  function _obrigacoesContratadoProduto() {
    var items = [
      '11.1. O contratado deve cumprir todas as obrigações constantes do edital e seus anexos, assumindo como exclusivamente seus os riscos e as despesas decorrentes da boa e perfeita execução do objeto.',
      '11.2. Entregar o objeto, quando for o caso, acompanhado do manual do usuário, com uma versão em português, e da relação da rede de assistência técnica autorizada.',
      '11.3. Responsabilizar-se pelos vícios e danos decorrentes do objeto, de acordo com o Código de Defesa do Consumidor.',
      '11.4. Comunicar ao contratante, no prazo máximo de 24 (vinte e quatro) horas que antecede a data da entrega, os motivos que impossibilitem o cumprimento do prazo previsto.',
      '11.6. Reparar, corrigir, remover, reconstruir ou substituir, às suas expensas, no total ou em parte, o objeto do contrato em que se verificarem vícios, defeitos ou incorreções, conforme art. 76 da Lei Federal nº 13.303/2016.',
      '11.8. Responsabilizar-se pelos encargos trabalhistas, previdenciários, fiscais e comerciais resultantes da execução do contrato, conforme art. 77 da Lei Federal nº 13.303/2016.',
      '11.9. Além dos critérios de sustentabilidade eventualmente inseridos na descrição do objeto, atender ainda os seguintes requisitos: preferência por produtos com certificação ambiental; utilização de embalagens recicláveis ou retornáveis.',
      '11.12. Manter durante toda a vigência do contrato, em compatibilidade com as obrigações assumidas, todas as condições exigidas para habilitação na licitação.',
      '11.13. Guardar sigilo sobre todas as informações obtidas em decorrência do cumprimento do contrato.',
      '11.15. Não permitir a utilização de qualquer trabalho do menor de dezesseis anos, exceto na condição de aprendiz para os maiores de quatorze anos.',
      '11.18. Respeitar os princípios de proteção de dados pessoais elencados na Lei Geral de Proteção de Dados, Lei nº 13.709 de 14 de agosto de 2018 e suas alterações.',
    ];
    return items.map(function(c){ return '<p class="tr-clause">' + c + '</p>'; }).join('');
  }

  function _habilitacaoProduto(d) {
    var html = '';
    html += '<p class="tr-clause"><strong>12.1.</strong> Para fins de habilitação, deverá o licitante comprovar os seguintes requisitos:</p>';
    html += '<p class="tr-clause"><strong>12.2. Habilitação Jurídica</strong> – A documentação relativa à habilitação jurídica consistirá em: inscrição no Registro Público de Empresas Mercantis para empresários individuais e sociedades empresárias; Certificado da Condição de Microempreendedor Individual – CCMEI para MEI; inscrição do ato constitutivo no Registro Civil de Pessoas Jurídicas para sociedades simples.</p>';
    html += '<p class="tr-clause"><strong>12.3. Qualificação Técnica</strong> – A documentação relativa à qualificação técnico-operacional, nos termos do art. 67 da Lei Federal nº 14.133/2021, consistirá em: Comprovação de aptidão para o fornecimento de bens similares, em características e quantidade com o objeto da licitação, por meio da apresentação de certidão(ões) ou atestado(s) emitido(s) por pessoa(s) jurídica(s) de direito público ou privado.</p>';
    html += '<p class="tr-clause"><strong>12.3.1.</strong> Para fins da comprovação de quantidade, os atestados deverão demonstrar o fornecimento mínimo de 50% (cinquenta por cento) do objeto licitado.</p>';
    html += '<p class="tr-clause"><strong>12.4. Habilitações Fiscal, Social e Trabalhista</strong> – Serão aferidas mediante: inscrição no CPF ou CNPJ; inscrição no cadastro de contribuintes estadual e/ou municipal; regularidade perante a fazenda federal, estadual e/ou municipal; regularidade relativa à seguridade social e ao FGTS; regularidade perante a Justiça do Trabalho (CNDT); cumprimento do disposto no art. 7°, XXXIII da CF.</p>';
    html += '<p class="tr-clause"><strong>12.5. Habilitação Econômico-Financeira</strong> – Será aferida mediante: Certidão negativa de feitos sobre falência expedida pelo distribuidor da sede do licitante, exceto as sociedades cooperativas.</p>';
    var totalVal = d.valor_total || 0;
    if (totalVal <= 4800000) {
      html += '<p class="tr-clause">As microempresas e empresas de pequeno porte deverão encaminhar a documentação de habilitação, ainda que haja alguma restrição de regularidade fiscal e trabalhista, nos termos do art. 43, §1º da Lei Complementar nº 123/2006.</p>';
    }
    return html;
  }

  function _assinatura(d) {
    var dataFormatada = d.data_elaboracao
      ? new Date(d.data_elaboracao + 'T12:00:00').toLocaleDateString('pt-BR', {day:'numeric',month:'long',year:'numeric'})
      : '_____de________________de______';
    var html = '<div style="margin-top:20pt">';
    html += '<p class="tr-clause"><strong>' + (d.cidade||'Fortaleza-Ce') + ', ' + dataFormatada + '</strong></p>';
    html += '</div>';
    html += '<div style="display:flex;gap:40pt;justify-content:space-between;margin-top:30pt">';
    html += '<div class="tr-signature-block"><strong>________________________________</strong><br>' + (d.responsavel||'Responsável pela Unidade Demandante') + '<br>' + (d.unidade||'') + '</div>';
    html += '<div class="tr-signature-block"><strong>________________________________</strong><br><strong>Aprovado:</strong><br>' + (d.autoridade||'Autoridade Competente') + '</div>';
    html += '</div>';
    html += '<p class="tr-clause" style="margin-top:20pt;font-size:0.8em;color:#666"><em>NOTA: Os nomes dos responsáveis pela unidade demandante e da autoridade competente deverão estar devidamente identificados nos campos indicados acima.</em></p>';
    return html;
  }

  function _numPorExtenso(n) {
    var map = {
      '1':'um','2':'dois','3':'três','4':'quatro','5':'cinco',
      '6':'seis','7':'sete','8':'oito','9':'nove','10':'dez',
      '12':'doze','15':'quinze','18':'dezoito','20':'vinte',
      '24':'vinte e quatro','25':'vinte e cinco','30':'trinta',
      '36':'trinta e seis','48':'quarenta e oito','60':'sessenta'
    };
    return map[String(n)] || String(n);
  }

  return { render: render };

})();
