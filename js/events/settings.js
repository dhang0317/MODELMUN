  function setupSettingsEvents() {
    // Global Page-Wide Content Scale Slider
    function setupGlobalScaleSlider() {
      const slider = document.getElementById('slider-global-scale');
      const label = document.getElementById('label-global-scale');
      const mainEl = document.querySelector('main');
      if (!slider || !label || !mainEl) return;

      function applyGlobalScale(val) {
        const num = parseFloat(val) || 1;
        const percent = Math.round(num * 100);
        label.textContent = `${percent}%`;

        // 將縮放變數作用在 main，卡片內部所有元件（國旗、字體、Padding、按鈕等）同步縮放
        mainEl.style.setProperty('--content-scale', num);

        // 自適應點名卡片欄數 (縮放極大時自動調整為單欄，極小時可多欄)
        const rcGrid = document.getElementById('grid-rollcall-delegates');
        if (rcGrid) {
          rcGrid.className = rcGrid.className.replace(/grid-cols-\d+|md:grid-cols-\d+|xl:grid-cols-\d+/g, '').trim();
          if (num >= 1.25) {
            rcGrid.className += ' grid-cols-1';
          } else if (num <= 0.8) {
            rcGrid.className += ' grid-cols-1 md:grid-cols-2 xl:grid-cols-3';
          } else {
            rcGrid.className += ' grid-cols-1 md:grid-cols-2';
          }
        }

        // 自適應投票卡片欄數
        const voteGrid = document.getElementById('grid-substantive-ballots');
        if (voteGrid) {
          voteGrid.className = voteGrid.className.replace(/grid-cols-\d+|md:grid-cols-\d+|xl:grid-cols-\d+/g, '').trim();
          if (num >= 1.25) {
            voteGrid.className += ' grid-cols-1';
          } else if (num <= 0.8) {
            voteGrid.className += ' grid-cols-1 md:grid-cols-2 xl:grid-cols-3';
          } else {
            voteGrid.className += ' grid-cols-1 md:grid-cols-2';
          }
        }

        try {
          localStorage.setItem('MUN_GLOBAL_CONTENT_SCALE', val);
        } catch (e) {}
      }

      const savedVal = localStorage.getItem('MUN_GLOBAL_CONTENT_SCALE') || '0.95';
      slider.value = savedVal;
      applyGlobalScale(savedVal);

      slider.addEventListener('input', (e) => {
        applyGlobalScale(e.target.value);
      });
    }

    setupGlobalScaleSlider();

    // Modal Close Buttons (General & Settings)
    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetModal = btn.closest('#modal-add-speaker, #modal-define-time, #modal-mod-config, #modal-add-motion, #modal-configure-voting');
        if (targetModal) {
          targetModal.classList.add('hidden');
          targetModal.style.display = 'none';
        }
      });
    });

    const doneSpeakerBtn = document.getElementById('btn-done-add-speaker');
    if (doneSpeakerBtn) {
      doneSpeakerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const modal = document.getElementById('modal-add-speaker');
        if (modal) {
          modal.classList.add('hidden');
          modal.style.display = 'none';
        }
      });
    }

    ['modal-add-speaker', 'modal-define-time', 'modal-mod-config', 'modal-add-motion', 'modal-configure-voting'].forEach(id => {
      const modalEl = document.getElementById(id);
      if (modalEl) {
        modalEl.addEventListener('click', (e) => {
          if (e.target === modalEl) {
            modalEl.classList.add('hidden');
            modalEl.style.display = 'none';
          }
        });
      }
    });

    // Language selection dialog with custom UI (English, 繁體中文, Français)
    const langBtn = document.getElementById('drawer-btn-language');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        closeDrawer();
        openLanguageModal();
      });
    }

    const headerLangBtn = document.getElementById('btn-header-lang');
    if (headerLangBtn) {
      headerLangBtn.addEventListener('click', () => {
        openLanguageModal();
      });
    }

    // Header Theme Toggle Button
    const headerThemeBtn = document.getElementById('btn-header-theme');
    if (headerThemeBtn) {
      headerThemeBtn.addEventListener('click', () => {
        const drawerThemeBtn = document.getElementById('btn-toggle-theme');
        if (drawerThemeBtn) {
          drawerThemeBtn.click();
        } else {
          const isLight = document.body.classList.toggle('light-mode');
          localStorage.setItem('mun-theme', isLight ? 'light' : 'dark');
        }
      });
    }

    // Unified Settings Center Modal Openers
    const openSettingsBtn = document.getElementById('btn-open-settings');
    if (openSettingsBtn) {
      openSettingsBtn.addEventListener('click', () => {
        // 漢堡按鈕：開啟左側抽屜選單（設定、操作紀錄等皆在其中）
        openDrawer();
      });
    }

    const drawerSettingsBtn = document.getElementById('drawer-btn-settings');
    if (drawerSettingsBtn) {
      drawerSettingsBtn.addEventListener('click', () => {
        closeDrawer();
        if (typeof openUnifiedSettingsModal === 'function') openUnifiedSettingsModal('conference');
      });
    }

    // Custom Color Scheme Picker Dialog
    const customColorBtn = document.getElementById('btn-custom-color');
    if (customColorBtn) {
      customColorBtn.addEventListener('click', () => {
        closeDrawer();
        openCustomColorModal();
      });
    }

    // 防止 iOS 手勢縮放 (雙指 pinch zoom)
    document.addEventListener('gesturestart', (e) => {
      e.preventDefault();
    });
    document.addEventListener('gesturechange', (e) => {
      e.preventDefault();
    });
    document.addEventListener('gestureend', (e) => {
      e.preventDefault();
    });
    document.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
      }
    }, { passive: false });
    document.addEventListener('wheel', (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    }, { passive: false });

    // 點兩下空白處切換全螢幕 (支援桌機 dblclick 與觸控雙擊，排除按鈕與輸入框)
    function toggleFullscreenSafe() {
      const doc = document;
      const el = document.documentElement;
      const isFs = !!(doc.fullscreenElement || doc.webkitFullscreenElement);
      if (!isFs) {
        if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      } else {
        if (doc.exitFullscreen) doc.exitFullscreen().catch(() => {});
        else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
      }
    }

    const fsExcludeSelector = 'button, input, select, textarea, a, label, [role="button"], .cursor-pointer, [data-tab], #list-available-countries, #list-selected-countries, #list-selectable-speakers, #grid-rollcall-delegates, #grid-substantive-ballots, #panel-session-votes-container, #modal-recess';

    document.addEventListener('dblclick', (e) => {
      if (e.target && e.target.closest && e.target.closest(fsExcludeSelector)) return;
      toggleFullscreenSafe();
    });

    let lastBgTap = 0;
    document.addEventListener('touchend', (e) => {
      if (e.target && e.target.closest && e.target.closest(fsExcludeSelector)) {
        lastBgTap = 0;
        return;
      }
      const now = Date.now();
      if (now - lastBgTap < 320 && now - lastBgTap > 40) {
        lastBgTap = 0;
        toggleFullscreenSafe();
      } else {
        lastBgTap = now;
      }
    }, { passive: true });

  }
