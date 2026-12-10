  // --- HTML ESCAPE HELPER ---
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  window.escapeHtml = escapeHtml;

  // --- CUSTOM UI MODAL HELPER (NO BROWSER ALERT / PROMPT) ---
  function showModal({ title, message, showInput = false, inputDefault = '', inputPlaceholder = '', confirmText = null, cancelText = null, onConfirm = null }) {
    const backdrop = document.createElement('div');
    backdrop.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fade-in custom-dialog-backdrop';
    
    const box = document.createElement('div');
    box.className = 'custom-dialog-box bg-[#3E2723] text-[#F7F4EE] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 transform transition-all scale-100 border border-[#5D4037]';

    const t = I18N[state.language] || I18N.en;
    const okBtnText = confirmText || t.confirm;
    const noBtnText = cancelText || t.cancel;

    box.innerHTML = `
      <div class="flex items-center justify-between border-b border-[#5D4037] pb-3">
        <h3 class="modal-title font-bold text-lg text-[#F7F4EE]"></h3>
        <button type="button" class="modal-close-icon p-1.5 text-[#D7CCC8] hover:text-white transition cursor-pointer">✕</button>
      </div>
      ${message ? `<div class="modal-message text-sm text-[#EFEBE9] leading-relaxed font-medium whitespace-pre-line"></div>` : ''}
      ${showInput ? `<input type="text" class="modal-input w-full px-3 py-2 bg-[#2D1B18] border border-[#6D4C41] text-[#F7F4EE] placeholder-[#A1887F] rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#F7F4EE] font-medium">` : ''}
      <div class="flex items-center justify-end space-x-2 pt-2">
        ${cancelText !== false ? `<button type="button" class="modal-btn-cancel min-w-[6rem] inline-flex items-center justify-center px-4 py-2 border border-[#6D4C41] bg-[#4E342E] hover:bg-[#5D4037] text-[#F7F4EE] rounded-xl text-xs font-semibold cursor-pointer"></button>` : ''}
        <button type="button" class="modal-btn-confirm min-w-[6rem] inline-flex items-center justify-center px-4 py-2 bg-[#F7F4EE] hover:bg-white text-[#3E2723] rounded-xl text-xs font-bold shadow border border-[#F7F4EE] cursor-pointer"></button>
      </div>
    `;

    const titleEl = box.querySelector('.modal-title');
    if (titleEl) titleEl.textContent = title || '';
    const msgEl = box.querySelector('.modal-message');
    if (msgEl) msgEl.textContent = message || '';
    const cancelEl = box.querySelector('.modal-btn-cancel');
    if (cancelEl) cancelEl.textContent = noBtnText || '';
    const confirmEl = box.querySelector('.modal-btn-confirm');
    if (confirmEl) confirmEl.textContent = okBtnText || '';

    const inputField = box.querySelector('.modal-input');
    if (inputField) {
      inputField.value = inputDefault ?? '';
      inputField.placeholder = inputPlaceholder || '';
    }

    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
    if (window.lucide) window.lucide.createIcons();

    if (inputField) {
      setTimeout(() => {
        inputField.focus();
        inputField.select();
      }, 50);
    }

    function cleanup() {
      backdrop.remove();
    }

    box.querySelector('.modal-close-icon').onclick = cleanup;
    const cancelBtn = box.querySelector('.modal-btn-cancel');
    if (cancelBtn) cancelBtn.onclick = cleanup;

    box.querySelector('.modal-btn-confirm').onclick = () => {
      const val = inputField ? inputField.value : true;
      cleanup();
      if (onConfirm) onConfirm(val);
    };

    if (inputField) {
      inputField.onkeydown = (e) => {
        if (e.key === 'Enter') {
          const val = inputField.value;
          cleanup();
          if (onConfirm) onConfirm(val);
        } else if (e.key === 'Escape') {
          cleanup();
        }
      };
    }
  }

  function showToast(message, type = 'success', duration = 2500) {
    let container = document.getElementById('mun-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'mun-toast-container';
      container.className = 'fixed top-2 right-3 z-[99999] flex flex-col items-end space-y-1.5 pointer-events-none overflow-hidden';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-slide-in px-3 py-1.5 rounded-lg shadow-lg border text-xs font-semibold flex items-center space-x-1.5 max-w-[280px] pointer-events-auto ${
      type === 'success' ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-900/20' :
      type === 'error' ? 'bg-rose-600 text-white border-rose-500 shadow-rose-900/20' :
      'bg-slate-900 text-white border-slate-700 shadow-slate-950/30'
    }`;
    
    const icon = type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-circle' : 'info');
    toast.innerHTML = `<i data-lucide="${icon}" class="w-3.5 h-3.5 flex-shrink-0"></i><span class="toast-msg truncate"></span>`;
    const msgSpan = toast.querySelector('.toast-msg');
    if (msgSpan) msgSpan.textContent = message || '';

    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    // Auto dismiss: slide smoothly out to right
    setTimeout(() => {
      toast.classList.remove('toast-slide-in');
      toast.classList.add('toast-slide-out');
      setTimeout(() => toast.remove(), 320);
    }, duration);
  }

  function customAlert(title, message, onConfirm = null) {
    showModal({ title, message, cancelText: false, onConfirm });
  }

  function customPrompt(title, message, defaultVal, callback) {
    showModal({ title, message, showInput: true, inputDefault: defaultVal, onConfirm: callback });
  }

  function customConfirm(title, message, callback) {
    showModal({ title, message, onConfirm: callback });
  }