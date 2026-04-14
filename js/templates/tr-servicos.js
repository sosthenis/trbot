/**
 * TEMPLATES/TR-SERVICOS.JS — Template do TR de Serviços
 * COGERH — TR BOT v1.0
 * Baseado no modelo oficial: MODELO-DE-TERMO-DE-REFERENCIA-PARA-PREGAO-ELETRONICO-SERVICO.odt
 */

var TemplateServicos = (function() {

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

    var regimeLabel = {
      'empreitada_global':  'EMPREITADA POR PREÇO GLOBAL',
      'empreitada_unitaria':'EMPREITADA POR PREÇO UNITÁRIO'
    }[d.regime_execucao] || 'EMPREITADA POR PREÇO GLOBAL';

    var licitacaoLabel = {
      'item':  'ITEM',
      'grupo': 'GRUPO',
      'lote':  'LOTE'
    }[d.licitacao_por] || 'ITEM';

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
    html += _sec('1. DO OBJETO', [
      '1.1. ' + (d.objeto_descricao || 'Serviços de _______________________, de acordo com as especificações e quantitativos previstos neste Termo.'),
      '1.2. Este objeto será realizado através de licitação na modalidade <strong>' + _getModalidadeTexto(d) + '</strong>, na forma <strong>ELETRÔNICA</strong>, com adoção do critério de julgamento pelo <strong>' + criterioLabel + '</strong>, sob regime de execução indireta <strong>' + regimeLabel + '</strong>.'
    ]);

    // ---- 2. ESPECIFICAÇÕES ----
    var sec2 = '<p class="tr-clause"><strong>2.1.</strong> Havendo divergências entre as especificações deste anexo e as do sistema, prevalecerão as deste anexo.</p>';

    // Tabela de itens
    if (!d.valor_sigiloso) {
      sec2 = _buildTabelaServicos(d.itens, d.licitacao_por, fmtMoney) + sec2;
    } else {
      sec2 = _buildTabelaServicosSimples(d.itens) + sec2;
    }

    // Matriz de risco
    if (d.matriz_risco) {
      sec2 += '<p class="tr-clause"><strong>2.2. Da Matriz de Risco</strong></p>';
      sec2 += '<p class="tr-clause"><strong>2.2.1.</strong> A estimativa de custo levou em consideração o risco envolvido na contratação e sua alocação entre contratante e contratado.</p>';
      sec2 += '<p class="tr-clause"><strong>2.2.2.</strong> Constituem riscos a serem suportados pelo contratante: ' + (d.risco_contratante||'I – …………………..') + '</p>';
      sec2 += '<p class="tr-clause"><strong>2.2.3.</strong> Constituem riscos a serem suportados pelo contratado: ' + (d.risco_contratado||'I – …………………..') + '</p>';
    }

    html += '<div class="tr-section">';
    html += '<div class="tr-section-title">2. DAS ESPECIFICAÇÕES, QUANTITATIVOS E ESTIMATIVA DO VALOR DA CONTRATAÇÃO</div>';
    html += sec2;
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
      : '5.1. ' + (d.solucao_descricao || '…………... (descrever a solução como um todo).');
    html += _sec('5. DESCRIÇÃO DA SOLUÇÃO COMO UM TODO CONSIDERANDO TODO O CICLO DE VIDA DO OBJETO', [solucaoTexto]);

    // ---- 6. REQUISITOS ----
    var sec6 = '';

    // 6.1 Subcontratação
    sec6 += '<p class="tr-clause"><strong>6.1. Subcontratação</strong></p>';
    if (d.subcontratacao === 'nao') {
      sec6 += '<p class="tr-clause"><strong>6.1.1.</strong> Não será admitida a subcontratação do objeto contratual, em razão da devida justificativa exposta no Estudo Técnico Preliminar, neste Termo ou nos autos do processo, conforme Acórdão 2450/2025 – TCU – Plenário.</p>';
    } else {
      var pctSubLabel = d.subcontratacao_pct + '% (' + _numPorExtenso(d.subcontratacao_pct) + ' por cento)';
      sec6 += '<p class="tr-clause"><strong>6.1.1.</strong> Será admitida a subcontratação parcial do objeto, até o limite de <strong>' + pctSubLabel + '</strong> do valor total do contrato.</p>';
      sec6 += '<p class="tr-clause"><strong>6.1.1.1.</strong> É vedada a subcontratação integral ou da parcela principal da obrigação.</p>';
      sec6 += '<p class="tr-clause"><strong>6.1.2.</strong> Em qualquer hipótese de subcontratação, permanece a responsabilidade integral do contratado pela perfeita execução contratual, cabendo-lhe realizar a supervisão e coordenação das atividades do subcontratado, bem como responder perante o contratante pelo rigoroso cumprimento das obrigações contratuais correspondentes ao objeto da subcontratação.</p>';
      sec6 += '<p class="tr-clause"><strong>6.1.3.</strong> A subcontratação depende de autorização prévia do contratante, a quem incumbe avaliar se o subcontratado cumpre os requisitos de qualificação técnica necessários para a execução do objeto.</p>';
    }

    // 6.2 Garantia
    sec6 += '<p class="tr-clause"><strong>6.2. Garantia Contratual</strong></p>';
    if (d.garantia === 'nao') {
      sec6 += '<p class="tr-clause"><strong>6.2.1.</strong> Não haverá exigência de garantia contratual da execução.</p>';
    } else {
      var pctGarLabel = d.garantia_pct + '% (' + _numPorExtenso(d.garantia_pct) + ' por cento)';
      var momentoLabel = d.garantia_momento === 'apos' ? 'até ' + d.garantia_prazo + ' (' + _numPorExtenso(d.garantia_prazo) + ') dias úteis a contar da assinatura do contrato' : 'até ' + d.garantia_prazo + ' (' + _numPorExtenso(d.garantia_prazo) + ') dias úteis até a celebração do contrato';
      sec6 += '<p class="tr-clause"><strong>6.2.1.</strong> A contratação conta com garantia de execução, nos moldes do art. 70 da Lei Federal nº 13.303/2016, em valor correspondente a <strong>' + pctGarLabel + '</strong> do valor contratual, que deverá ser prestada <strong>' + momentoLabel + '</strong>.</p>';
      sec6 += '<p class="tr-clause"><strong>6.2.2.</strong> Utilizada a modalidade de seguro-garantia, a apólice deverá ter validade durante a vigência do contrato e por mais 90 (noventa) dias após término deste prazo de vigência, permanecendo em vigor mesmo que o Contratado não pague o prêmio nas datas convencionadas.</p>';
      sec6 += '<p class="tr-clause"><strong>6.2.3.</strong> A garantia somente será liberada ou restituída após a fiel execução do contrato ou após a sua extinção por culpa exclusiva da Administração e, quando em dinheiro, será atualizada monetariamente.</p>';
    }

    // 6.3 Sustentabilidade
    sec6 += '<p class="tr-clause"><strong>6.3. Sustentabilidade</strong></p>';
    sec6 += '<p class="tr-clause"><strong>6.3.1.</strong> Além dos critérios de sustentabilidade eventualmente inseridos na descrição do objeto, devem ser atendidos os seguintes requisitos, que se baseiam no Guia Nacional de Contratações Sustentáveis: I – Utilização de produtos com certificação ambiental; II – Embalagens recicláveis ou retornáveis; III – Redução do impacto ambiental na execução dos serviços.' + (d.sustentabilidade_extra ? ' IV – ' + d.sustentabilidade_extra : '') + '</p>';

    html += '<div class="tr-section"><div class="tr-section-title">6. REQUISITOS DA CONTRATAÇÃO</div>' + sec6 + '</div>';

    // ---- 7. EXECUÇÃO ----
    var sec7 = '';
    if (!d.servico_continuo) {
      sec7 += '<p class="tr-clause"><strong>7.1.</strong> O prazo de execução do objeto contratual é de <strong>' + prazoExecLabel + '</strong>, contado a partir do recebimento da primeira ordem de serviço ou instrumento equivalente.</p>';
      sec7 += '<p class="tr-clause"><strong>7.1.1.</strong> O prazo de execução poderá ser prorrogado, nos termos da Lei Federal n° 13.303/2016.</p>';
    }
    sec7 += '<p class="tr-clause"><strong>' + (d.servico_continuo ? '7.1' : '7.2') + '. Condições de Execução</strong></p>';
    sec7 += '<p class="tr-clause"><strong>' + (d.servico_continuo ? '7.1.1' : '7.2.1') + '.</strong> A descrição detalhada dos métodos, rotinas, etapas, tecnologias, procedimentos, frequência e periodicidade de execução do trabalho, obedecerá ao seguinte: I – Conforme especificações técnicas constantes neste Termo; II – Conforme orientações do fiscal do contrato.</p>';
    sec7 += '<p class="tr-clause"><strong>' + (d.servico_continuo ? '7.2' : '7.2.5') + '. Especificação da garantia do serviço</strong></p>';
    sec7 += '<p class="tr-clause"><strong>' + (d.servico_continuo ? '7.2.1' : '7.2.5.1') + '.</strong> O prazo de garantia dos serviços será de, no mínimo, <strong>' + prazoGarantia + '</strong>, contado a partir do recebimento definitivo do objeto.</p>';
    html += '<div class="tr-section"><div class="tr-section-title">7. DA EXECUÇÃO DO OBJETO</div>' + sec7 + '</div>';

    // ---- 8. GESTÃO ----
    html += '<div class="tr-section"><div class="tr-section-title">8. MODELO DE GESTÃO DO CONTRATO</div>';
    html += _clausesGestao(d);
    if (d.rotinas_fiscalizacao) {
      html += '<p class="tr-clause"><strong>8.13.</strong> Além do disposto acima, a fiscalização contratual obedecerá às seguintes rotinas: ' + d.rotinas_fiscalizacao + '</p>';
    }
    html += '</div>';

    // ---- 9. RECEBIMENTO E PAGAMENTO ----
    html += '<div class="tr-section"><div class="tr-section-title">9. CONDIÇÕES DE RECEBIMENTO E DE PAGAMENTO</div>';
    html += _clausesPagamento(d, 'servico', prazoProv, prazoDef);
    html += '</div>';

    // ---- 10 e 11. OBRIGAÇÕES ----
    html += '<div class="tr-section"><div class="tr-section-title">10. DAS OBRIGAÇÕES DO CONTRATANTE</div>';
    html += _obrigacoesContratante();
    html += '</div>';

    html += '<div class="tr-section"><div class="tr-section-title">11. DAS OBRIGAÇÕES DO CONTRATADO</div>';
    html += _obrigacoesContratadoServico();
    html += '</div>';

    // ---- 12. HABILITAÇÃO ----
    html += '<div class="tr-section"><div class="tr-section-title">12. CRITÉRIOS DE SELEÇÃO DO FORNECEDOR</div>';
    html += _habilitacao(d);
    html += '</div>';

    // ---- 13. RECURSOS ----
    html += _sec('13. DOS RECURSOS ORÇAMENTÁRIOS', [
      '13.1. As despesas decorrentes da contratação serão provenientes dos recursos, <strong>' + (d.fonte_recursos||'Fonte 701') + '</strong>.'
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
    var html = '<div class="tr-section">';
    html += '<div class="tr-section-title">' + title + '</div>';
    clauses.forEach(function(c) {
      html += '<p class="tr-clause">' + c + '</p>';
    });
    html += '</div>';
    return html;
  }

  function _getModalidadeTexto(d) {
    if (d.modalidade_resultado) return d.modalidade_resultado.modalidade.nome.toUpperCase();
    return 'PREGÃO';
  }

  function _buildTabelaServicos(itens, licitacaoPor, fmtMoney) {
    var html = '<table class="tr-table">';
    html += '<thead><tr>';
    if (licitacaoPor === 'grupo') html += '<th>GRUPO</th>';
    html += '<th>ITEM</th><th>ESPECIFICAÇÃO</th><th>UNIDADE DE MEDIDA</th><th>QUANTIDADE</th><th>VALOR UNITÁRIO/MENSAL</th><th>VALOR GLOBAL/ANUAL</th>';
    html += '</tr></thead><tbody>';

    (itens||[]).forEach(function(item, idx) {
      html += '<tr>';
      if (licitacaoPor === 'grupo') html += '<td>' + (item.grupo||'') + '</td>';
      html += '<td style="text-align:center">' + (idx+1) + '</td>';
      html += '<td>' + (item.descricao||'') + (item.especificacao ? '<br><small>' + item.especificacao + '</small>' : '') + '</td>';
      html += '<td style="text-align:center">' + (item.unidade||'') + '</td>';
      html += '<td style="text-align:center">' + (item.quantidade||'') + '</td>';
      html += '<td style="text-align:right">' + (item.valor_unitario ? fmtMoney(item.valor_unitario) : '') + '</td>';
      html += '<td style="text-align:right">' + (item.valor_total ? fmtMoney(item.valor_total) : '') + '</td>';
      html += '</tr>';
    });

    var total = (itens||[]).reduce(function(s,i){ return s+(parseFloat(i.valor_total)||0); }, 0);
    html += '<tr style="font-weight:700;background:rgba(0,168,150,0.08)">';
    html += '<td colspan="' + (licitacaoPor==='grupo'?5:4) + '" style="text-align:right">VALOR TOTAL ESTIMADO:</td>';
    html += '<td colspan="2" style="text-align:right">' + fmtMoney(total) + '</td>';
    html += '</tr>';
    html += '</tbody></table>';
    return html;
  }

  function _buildTabelaServicosSimples(itens) {
    var html = '<table class="tr-table">';
    html += '<thead><tr><th>ITEM</th><th>ESPECIFICAÇÃO</th><th>UNIDADE DE MEDIDA</th><th>QUANTIDADE</th></tr></thead><tbody>';
    (itens||[]).forEach(function(item, idx) {
      html += '<tr>';
      html += '<td style="text-align:center">' + (idx+1) + '</td>';
      html += '<td>' + (item.descricao||'') + '</td>';
      html += '<td style="text-align:center">' + (item.unidade||'') + '</td>';
      html += '<td style="text-align:center">' + (item.quantidade||'') + '</td>';
      html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  function _clausesGestao(d) {
    var fiscal = d.fiscal || '_________________';
    var gestor = d.gestor || '_________________';
    return [
      '8.1. O contrato deverá ser executado fielmente pelas partes, de acordo com as cláusulas avençadas e as normas da Lei Federal nº 13.303/2016, e cada parte responderá pelas consequências de sua inexecução total ou parcial.',
      '8.2. Em caso de impedimento, ordem de paralisação ou suspensão do contrato, o cronograma de execução será prorrogado automaticamente pelo tempo correspondente, anotadas tais circunstâncias mediante simples apostila.',
      '8.3. As comunicações entre contratante e contratado devem ser realizadas por escrito sempre que o ato exigir tal formalidade, admitindo-se o uso de mensagem eletrônica para esse fim.',
      '8.6. A execução do contrato será acompanhada e fiscalizada pelo servidor denominado <strong>' + fiscal + '</strong>, especialmente designado como fiscal do contrato, e gerida pelo servidor <strong>' + gestor + '</strong>, gestor do contrato, ou pelo respectivo substituto.',
      '8.7. A fiscalização se responsabilizará pelo acompanhamento da execução do objeto contratual, para que sejam cumpridas todas as condições estabelecidas no contrato, de modo a assegurar os melhores resultados para a Administração.',
      '8.7.1. O fiscal do contrato anotará no histórico de gerenciamento do contrato todas as ocorrências relacionadas à execução do contrato, com a descrição do que for necessário para a regularização das faltas ou dos defeitos observados.',
      '8.8. O gestor do contrato coordenará a atualização do processo de acompanhamento e fiscalização do contrato contendo todos os registros formais da execução no histórico de gerenciamento do contrato, elaborando relatório com vistas à verificação da necessidade de adequações do contrato para fins de atendimento da finalidade da administração.',
      '8.12. O gestor do contrato tomará providências para a formalização de processo administrativo de responsabilização para fins de aplicação de sanções.'
    ].map(function(c){ return '<p class="tr-clause">' + c + '</p>'; }).join('');
  }

  function _clausesPagamento(d, tipo, prazoProv, prazoDef) {
    var html = '';
    html += '<p class="tr-clause"><strong>9.1. Recebimento</strong></p>';
    html += '<p class="tr-clause"><strong>9.1.1.</strong> O recebimento do objeto será <strong>PROVISÓRIO</strong>, no prazo de <strong>' + prazoProv + '</strong> dias úteis ' + (tipo==='servico' ? 'pela fiscalização, mediante termos detalhados, quando verificado o cumprimento das exigências de caráter técnico' : 'no ato da entrega, para verificação da conformidade com a Nota Fiscal e quantidades solicitadas') + '.</p>';
    html += '<p class="tr-clause"><strong>9.1.' + (tipo==='servico'?'5':'2') + '.</strong> O recebimento <strong>DEFINITIVO</strong> ocorrerá no prazo de <strong>' + prazoDef + '</strong> dias úteis após o recebimento provisório, por servidor ou comissão designada pela autoridade competente, após a verificação da qualidade e quantidade do ' + (tipo==='servico'?'serviço':'material') + '.</p>';
    html += '<p class="tr-clause"><strong>9.2. Liquidação</strong></p>';
    html += '<p class="tr-clause"><strong>9.2.1.</strong> Recebida a nota fiscal ou documento de cobrança equivalente, correrá o prazo de 10 (dez) dias úteis para fins de liquidação, prorrogáveis por igual período.</p>';
    html += '<p class="tr-clause"><strong>9.3. Prazo de Pagamento</strong></p>';
    html += '<p class="tr-clause"><strong>9.3.1.</strong> O pagamento será efetuado no prazo de até 30 (trinta) dias corridos, contados da finalização da liquidação da despesa.</p>';
    html += '<p class="tr-clause"><strong>9.3.2.</strong> No caso de atraso pelo contratante, os valores devidos ao contratado serão atualizados monetariamente entre o termo final do prazo de pagamento até a data de sua efetiva realização, mediante aplicação do índice oficial de correção monetária.</p>';
    html += '<p class="tr-clause"><strong>9.4. Forma de Pagamento</strong></p>';
    html += '<p class="tr-clause"><strong>9.4.1.</strong> O pagamento será realizado mediante crédito em conta corrente do contratado, preferencialmente no Banco do Brasil S/A, ou outro banco indicado pelo contratante.</p>';
    html += '<p class="tr-clause"><strong>9.4.3.</strong> Quando do pagamento, será efetuada a retenção tributária prevista na legislação aplicável.</p>';
    var totalVal = d.valor_total || 0;
    if (totalVal <= 4800000) {
      html += '<p class="tr-clause"><strong>9.4.4.</strong> O contratado regularmente optante pelo Simples Nacional, nos termos da Lei Complementar nº 123/2006, não sofrerá a retenção tributária quanto aos impostos e contribuições abrangidos por aquele regime. No entanto, o pagamento ficará condicionado à apresentação de comprovação, por meio de documento oficial, de que faz jus ao tratamento tributário favorecido previsto na referida Lei Complementar.</p>';
    }
    html += '<p class="tr-clause"><strong>9.5.</strong> É vedada a realização de pagamento antes da execução do objeto ou se o mesmo não estiver de acordo com as especificações deste instrumento, nos termos do art. 81, inciso V, da Lei nº 13.303/2016.</p>';
    return html;
  }

  function _obrigacoesContratante() {
    var items = [
      '10.1. Exigir o cumprimento de todas as obrigações assumidas pelo contratado, de acordo com este instrumento e seus anexos;',
      '10.2. Receber o objeto no prazo e condições estabelecidas neste Termo;',
      '10.3. Notificar o contratado, por escrito, sobre vícios, defeitos ou incorreções verificadas no objeto contratado, para que seja por ele substituído, reparado ou corrigido, no total ou em parte, às suas expensas;',
      '10.4. Acompanhar e fiscalizar a execução do contrato e o cumprimento das obrigações pelo contratado;',
      '10.6. Efetuar o pagamento ao contratado do valor correspondente à execução do objeto, no prazo, forma e condições estabelecidas neste Termo;',
      '10.7. Aplicar as sanções previstas na lei e edital, quando do descumprimento de obrigações pelo contratado;',
      '10.8.1. A Administração terá o prazo de 30 (trinta) dias, a contar da data do protocolo do requerimento para decidir, admitida a prorrogação motivada, por igual período.',
      '10.10. Não responder por quaisquer compromissos assumidos pelo contratado com terceiros, ainda que vinculados à execução do contrato.',
    ];
    return items.map(function(c){ return '<p class="tr-clause">' + c + '</p>'; }).join('');
  }

  function _obrigacoesContratadoServico() {
    var items = [
      '11.1. O contratado deve cumprir todas as obrigações constantes do edital e seus anexos, assumindo como exclusivamente seus os riscos e as despesas decorrentes da boa e perfeita execução do objeto.',
      '11.2. Responsabilizar-se pelos vícios e danos decorrentes do objeto, de acordo com o Código de Defesa do Consumidor.',
      '11.3. Comunicar ao contratante, no prazo máximo de 24 (vinte e quatro) horas que antecede a data da conclusão do serviço, os motivos que impossibilitem o cumprimento do prazo previsto, com a devida comprovação.',
      '11.4. Atender às determinações regulares emitidas pelo fiscal ou gestor do contrato ou autoridade superior e prestar todo esclarecimento ou informação por eles solicitados.',
      '11.5. Reparar, corrigir, remover, reconstruir ou substituir, às suas expensas, no total ou em parte, o objeto do contrato em que se verificarem vícios, defeitos ou incorreções resultantes da execução ou de materiais empregados, conforme art. 76 da Lei Federal nº 13.303/2016.',
      '11.7. Responsabilizar-se pelos encargos trabalhistas, previdenciários, fiscais e comerciais resultantes da execução do contrato, cuja inadimplência do contratado não transferirá à Administração a responsabilidade pelo seu pagamento, conforme art. 77 da Lei Federal nº 13.303/2016.',
      '11.11. Manter durante toda a vigência do contrato, em compatibilidade com as obrigações assumidas, todas as condições exigidas para habilitação na licitação.',
      '11.12. Guardar sigilo sobre todas as informações obtidas em decorrência do cumprimento do contrato.',
      '11.14. Alocar os empregados necessários, com habilitação e conhecimento adequados, ao perfeito cumprimento das cláusulas do contrato.',
      '11.16. Não permitir a utilização de qualquer trabalho do menor de dezesseis anos, exceto na condição de aprendiz para os maiores de quatorze anos.',
      '11.19. Respeitar os princípios de proteção de dados pessoais elencados na Lei Geral de Proteção de Dados, Lei nº 13.709 de 14 de agosto de 2018 e suas alterações.',
    ];
    return items.map(function(c){ return '<p class="tr-clause">' + c + '</p>'; }).join('');
  }

  function _habilitacao(d) {
    var html = '';
    html += '<p class="tr-clause"><strong>12.1.</strong> Para fins de habilitação, deverá o licitante comprovar os seguintes requisitos:</p>';
    html += '<p class="tr-clause"><strong>12.2. Habilitação Jurídica</strong> – A documentação relativa à habilitação jurídica consistirá em: inscrição no Registro Público de Empresas Mercantis para empresários individuais e sociedades empresárias; inscrição do ato constitutivo no Registro Civil de Pessoas Jurídicas para sociedades simples; ato constitutivo e demais documentos exigidos para cooperativas; Certificado da Condição de Microempreendedor Individual – CCMEI.</p>';

    if (d.qualificacao_tecnica) {
      html += '<p class="tr-clause"><strong>12.3. Qualificação Técnica</strong> – A documentação relativa à qualificação técnico-operacional, nos termos do art. 67 da Lei Federal nº 14.133/2021, consistirá em: Comprovação de aptidão para execução de serviço de complexidade tecnológica e operacional equivalente ou superior ao objeto desta contratação por meio da apresentação de certidões ou atestados emitidos por pessoas jurídicas de direito público ou privado.</p>';
      if (d.parcelas_relevancia && d.parcelas_relevancia.length) {
        html += '<p class="tr-clause"><strong>12.3.1.</strong> Para fins da comprovação, os atestados ou certidões deverão dizer respeito às seguintes parcelas de maior relevância ou valor significativo do objeto:</p>';
        html += _buildTabelaParcelas(d.parcelas_relevancia);
      }
    }

    html += '<p class="tr-clause"><strong>12.' + (d.qualificacao_tecnica ? '4' : '3') + '. Habilitações Fiscal, Social e Trabalhista</strong> – As habilitações fiscal, social e trabalhista serão aferidas mediante: inscrição no CPF ou CNPJ; inscrição no cadastro de contribuintes estadual e/ou municipal; regularidade perante a fazenda federal, estadual e/ou municipal; regularidade relativa à seguridade social e ao FGTS; regularidade perante a Justiça do Trabalho (CNDT); cumprimento do disposto no art. 7°, XXXIII da Constituição Federal.</p>';

    var n = d.qualificacao_tecnica ? 5 : 4;
    html += '<p class="tr-clause"><strong>12.' + n + '. Habilitação Econômico-Financeira</strong> – Será aferida mediante: Certidão negativa de feitos sobre falência expedida pelo distribuidor da sede do licitante.</p>';

    if (d.exige_balanco) {
      html += '<p class="tr-clause"><strong>12.' + n + '.1.</strong> Apresentação do Balanço Patrimonial e as Demonstrações Contábeis do último exercício social, conforme exigido por lei. Apresentação dos Índices de Liquidez Geral (ILG), Liquidez Corrente (LC) e Solvência Geral (SG).</p>';
    }

    var totalVal = d.valor_total || 0;
    if (totalVal <= 4800000) {
      html += '<p class="tr-clause">As microempresas e empresas de pequeno porte deverão encaminhar a documentação de habilitação, ainda que haja alguma restrição de regularidade fiscal e trabalhista, nos termos do art. 43, §1º da Lei Complementar nº 123, de 2006.</p>';
    }

    return html;
  }

  function _buildTabelaParcelas(parcelas) {
    var html = '<table class="tr-table"><thead><tr><th>ITEM</th><th>SERVIÇOS</th><th>UNIDADE</th><th>QUANTIDADE MÍNIMA</th></tr></thead><tbody>';
    (parcelas||[]).forEach(function(p, idx) {
      html += '<tr><td>' + (idx+1) + '</td><td>' + (p.descricao||'') + '</td><td>' + (p.unidade||'') + '</td><td>' + (p.quantidade||'') + '</td></tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  function _assinatura(d) {
    var dataFormatada = d.data_elaboracao
      ? new Date(d.data_elaboracao + 'T12:00:00').toLocaleDateString('pt-BR', {day:'numeric',month:'long',year:'numeric'})
      : '_____de________________de______';
    var html = '<div class="tr-signature" style="margin-top:30pt">';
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
