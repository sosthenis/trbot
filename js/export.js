/**
 * EXPORT.JS — Exportação e impressão
 * COGERH — TR BOT v1.0
 */

var ExportManager = (function() {

  function printTR() {
    window.print();
  }

  function copyText() {
    var el = document.getElementById('tr-document-content');
    if (!el) return;
    // Get text content without HTML tags
    var text = el.innerText || el.textContent;
    navigator.clipboard.writeText(text).then(function() {
      _showToast('Texto copiado para a área de transferência!', 'success');
    }).catch(function() {
      // fallback
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      _showToast('Texto copiado!', 'success');
    });
  }

  function _showToast(msg, type) {
    var toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;padding:12px 20px;border-radius:12px;font-family:Inter,sans-serif;font-size:0.875rem;font-weight:600;color:#fff;animation:fadeInUp 0.3s ease;box-shadow:0 8px 32px rgba(0,0,0,0.4);' +
      (type === 'success' ? 'background:linear-gradient(135deg,#00A896,#007d71)' : 'background:linear-gradient(135deg,#e74c3c,#c0392b)');
    toast.textContent = (type === 'success' ? '✅ ' : '❌ ') + msg;
    document.body.appendChild(toast);
    setTimeout(function() {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(function() { document.body.removeChild(toast); }, 300);
    }, 3000);
  }

  return {
    printTR:  printTR,
    copyText: copyText,
  };

})();
