/**
 * GENERATOR.JS — Motor de geração do TR
 * COGERH — TR BOT v1.0
 */

var Generator = (function() {

  function generate(tipo, data) {
    // Calcular modalidade antes de gerar
    var resultado = ModalidadeEngine.calcular(data.valor_total, tipo);
    data.modalidade_resultado = resultado;

    var html = '';
    if (tipo === 'servicos') {
      html = TemplateServicos.render(data);
    } else {
      html = TemplateProdutos.render(data);
    }
    return html;
  }

  return { generate: generate };

})();
