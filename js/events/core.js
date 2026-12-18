  function switchTab(tabId) {
    // 進入投票分頁時，自動清空票數（無需手動點擊清空按鈕）
    if (tabId === 'vote') {
      if (Array.isArray(state.selectedCountries)) {
        state.selectedCountries.forEach(c => {
          c.vote = 'none';
          c.hasRights = false;
        });
      }
      state.voteStage = 'r1';
      state.activeVoterIndex = 0;
      if (Array.isArray(state.sessionVotes) && state.activeSessionId) {
        const curSess = state.sessionVotes.find(s => s.id === state.activeSessionId);
        if (curSess) {
          curSess.favor = 0;
          curSess.against = 0;
          curSess.abstain = 0;
          curSess.status = '';
        }
      }
    }

    state.currentTab = tabId;
    document.querySelectorAll('.view-panel').forEach(p => p.classList.add('hidden'));
    const target = document.getElementById(`view-${tabId}`);
    if (target) {
      target.classList.remove('hidden');
      target.scrollTop = 0;
    }
    // Prevent document / window from drifting or scrolling header out of view
    window.scrollTo(0, 0);
    if (document.body) document.body.scrollTop = 0;
    if (document.documentElement) document.documentElement.scrollTop = 0;

    saveToLocalStorage(true, true);
    renderAll();
  }

  // --- EVENT LISTENERS ---

  function setupCoreEvents() {
    // Universal visual & tactile button press feedback with spring bounce
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('button:not(:disabled), [role="button"]:not(:disabled)');
      if (!btn || btn.closest('#grid-rollcall-delegates')) return;
      btn.classList.remove('btn-spring-release');
      btn.classList.add('btn-pressed-flash');
      clearTimeout(btn._pressFlashTimer);
      clearTimeout(btn._springReleaseTimer);
    }, { passive: true });

    const triggerSpringRelease = (e) => {
      const btn = e.target.closest('button:not(:disabled), [role="button"]:not(:disabled)');
      if (!btn || btn.closest('#grid-rollcall-delegates') || !btn.classList.contains('btn-pressed-flash')) return;
      btn.classList.remove('btn-pressed-flash');
      btn.classList.add('btn-spring-release');
      clearTimeout(btn._springReleaseTimer);
      btn._springReleaseTimer = setTimeout(() => {
        btn.classList.remove('btn-spring-release');
      }, 350);
    };

    document.addEventListener('pointerup', triggerSpringRelease, { passive: true });
    document.addEventListener('pointercancel', triggerSpringRelease, { passive: true });

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof closeDrawer === 'function') closeDrawer();
        const tab = btn.getAttribute('data-tab');
        switchTab(tab);
      });
    });

    window.openDrawer = function openDrawer() {
      const drawer = document.getElementById('main-drawer');
      const backdrop = document.getElementById('drawer-backdrop');
      if (drawer) drawer.classList.remove('-translate-x-full');
      if (backdrop) backdrop.classList.remove('hidden');
    };
    window.closeDrawer = function closeDrawer() {
      const drawer = document.getElementById('main-drawer');
      const backdrop = document.getElementById('drawer-backdrop');
      if (drawer) drawer.classList.add('-translate-x-full');
      if (backdrop) backdrop.classList.add('hidden');
    };
    window.openAppDrawer = window.openDrawer;
    window.closeAppDrawer = window.closeDrawer;
    const backdrop = document.getElementById('drawer-backdrop');
    const openDrawerBtn = document.getElementById('btn-open-drawer');
    const closeDrawerBtn = document.getElementById('btn-close-drawer');
    if (openDrawerBtn) openDrawerBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    // Floating Confetti Cannon Button
    const btnFloatingConfetti = document.getElementById('btn-floating-confetti');
    if (btnFloatingConfetti) {
      btnFloatingConfetti.addEventListener('click', () => {
        launchConfettiCannon();
      });
    }

    // Upload Logo handler
    const uploadLogoBtn = document.getElementById('drawer-btn-upload-logo');
    const inputLogoFile = document.getElementById('input-logo-file');
    if (uploadLogoBtn && inputLogoFile) {
      uploadLogoBtn.addEventListener('click', () => {
        inputLogoFile.click();
      });
      inputLogoFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            const base64 = evt.target.result;
            try {
              localStorage.setItem('mun-custom-logo', base64);
              applyCustomLogo(base64);
              const t = I18N[state.language] || I18N.en;
              showToast(t.logoUpdatedSuccess, 'success');
              closeDrawer();
            } catch (err) {
              console.error('Save logo error:', err);
              showToast(state.language === 'zh' ? '圖片檔案較大，請選擇較小的圖片檔' : 'Image file is too large, please choose a smaller image', 'error');
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }



    const segBtnTemplate = document.getElementById('segment-btn-template');
    if (segBtnTemplate) {
      segBtnTemplate.addEventListener('click', () => {
        state.setupSegment = 'template';
        renderSetupView();
      });
    }

    const segBtnFile = document.getElementById('segment-btn-file');
    if (segBtnFile) {
      segBtnFile.addEventListener('click', () => {
        state.setupSegment = 'file';
        renderSetupView();
      });
    }

    const btnTriggerUpload = document.getElementById('btn-trigger-upload');
    if (btnTriggerUpload) {
      btnTriggerUpload.addEventListener('click', () => {
        let fileInput = document.getElementById('input-import-file');
        if (!fileInput) {
          fileInput = document.createElement('input');
          fileInput.type = 'file';
          fileInput.id = 'input-import-file';
          fileInput.accept = '.json,application/json';
          fileInput.className = 'hidden';
          fileInput.addEventListener('change', (ev) => {
            const file = ev.target.files && ev.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
              try {
                const parsed = JSON.parse(e.target.result);
                if (typeof loadStateFromData === 'function') {
                  loadStateFromData(parsed);
                  if (typeof updateAvailableCountriesPool === 'function') updateAvailableCountriesPool();
                  if (typeof saveToLocalStorage === 'function') saveToLocalStorage(true);
                  if (typeof renderAll === 'function') renderAll();
                  showToast(state.language === 'zh' ? '會議設定已匯入！' : 'Conference data imported!', 'success');
                }
              } catch (err) {
                showToast(state.language === 'zh' ? '匯入失敗：JSON 格式錯誤' : 'Import failed: invalid JSON', 'error');
              }
              fileInput.value = '';
            };
            reader.readAsText(file);
          });
          document.body.appendChild(fileInput);
        }
        fileInput.click();
      });
    }

    const btnStartSession = document.getElementById('btn-start-session');
    if (btnStartSession) {
      btnStartSession.addEventListener('click', () => {
        const t = I18N[state.language] || I18N.en;
        if (state.selectedCountries.length === 0) {
          customAlert(t.sessionSetup, t.addCountryBeforeStartAlert);
          return;
        }
        const stats = computeStats();
        if (stats.presentCount === 0) {
          switchTab('rollcall');
        } else {
          switchTab('gsl');
        }
      });
    }

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-preset');
        applyPreset(preset);
      });
    });

    const headerGaSelect = document.getElementById('header-ga-select');
    if (headerGaSelect) {
      headerGaSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val) {
          applyPreset(val);
          // reset back to default title for next selection
          headerGaSelect.selectedIndex = 0;
        }
      });
    }

    const gaSelect = document.getElementById('select-ga-preset');
    if (gaSelect) {
      gaSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val) {
          applyPreset(val);
        }
      });
    }

    document.getElementById('search-countries').addEventListener('input', () => {
      renderSetupView();
      if (window.lucide) window.lucide.createIcons();
    });

    document.getElementById('btn-clear-selection').addEventListener('click', () => {
      if (!state.selectedCountries || state.selectedCountries.length === 0) return;
      const lang = state.language;
      const title = lang === 'zh' ? '清空已選名冊' : (lang === 'fr' ? 'Effacer la sélection' : 'Clear Selection');
      const msg = lang === 'zh'
        ? '確定要清空所有已選代表名單嗎？'
        : (lang === 'fr' ? 'Êtes-vous sûr de vouloir effacer tous les membres sélectionnés ?' : 'Are you sure you want to clear all selected delegations?');
      customConfirm(title, msg, () => {
        state.selectedCountries = [];
        updateAvailableCountriesPool();
        saveToLocalStorage();
        renderAll();
      });
    });

    const btnAddCustom = document.getElementById('btn-add-custom-country');
    if (btnAddCustom) {
      btnAddCustom.addEventListener('click', () => {
        const input = document.getElementById('input-custom-country');
        const val = input ? input.value.trim() : '';
        if (val) {
          const customObj = {
            id: 'CC_' + Date.now(),
            countryName: val,
            name_en: val,
            name_zh: val,
            name_fr: val,
            countryUrl: 'https://flagcdn.com/w80/un.png',
            attendance: 'uncalled',
            powerStatus: 'observer',
            vote: 'abstain',
            hasRights: false
          };
          state.selectedCountries.push(customObj);
          state.selectedCountries.sort(countrySortCompare);
          if (input) input.value = '';
          saveToLocalStorage();
          renderAll();
        }
      });
    }

    const headerCommInput = document.getElementById('header-committee-input');
    if (headerCommInput) {
      headerCommInput.addEventListener('input', (e) => {
        state.committeeName = e.target.value;
        const commNameInput = document.getElementById('input-committee-name');
        if (commNameInput) commNameInput.value = state.committeeName;
        saveToLocalStorage(true, false);
      });
    }

    const headerAgendaInput = document.getElementById('header-agenda-input');
    if (headerAgendaInput) {
      headerAgendaInput.addEventListener('input', (e) => {
        state.agenda = e.target.value;
        const agendaTitleInput = document.getElementById('input-agenda-title');
        if (agendaTitleInput) agendaTitleInput.value = state.agenda;
        saveToLocalStorage(true, false);
      });
    }

    const commNameInput = document.getElementById('input-committee-name');
    if (commNameInput) {
      commNameInput.addEventListener('input', (e) => {
        state.committeeName = e.target.value;
        const hComm = document.getElementById('header-committee-input');
        if (hComm) hComm.value = state.committeeName;
        saveToLocalStorage(true, false);
      });
    }

    const agendaTitleInput = document.getElementById('input-agenda-title');
    if (agendaTitleInput) {
      agendaTitleInput.addEventListener('input', (e) => {
        state.agenda = e.target.value;
        const hAg = document.getElementById('header-agenda-input');
        if (hAg) hAg.value = state.agenda;
        saveToLocalStorage(true, false);
      });
    }

    const btnEditAgenda = document.getElementById('btn-edit-agenda');
    if (btnEditAgenda) {
      btnEditAgenda.addEventListener('click', () => {
        const t = I18N[state.language] || I18N.en;
        customPrompt(t.editAgenda, t.enterAgendaPrompt, state.agenda, (val) => {
          if (val) {
            state.agenda = val;
            const hAg = document.getElementById('header-agenda-input');
            if (hAg) hAg.value = val;
            saveToLocalStorage();
          }
        });
      });
    }

    const btnQuickRollcall = document.getElementById('btn-quick-rollcall');
    if (btnQuickRollcall) {
      btnQuickRollcall.addEventListener('click', () => {
        state.voteMode = 'rollcall';
        switchTab('vote');
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modalRecess = document.getElementById('modal-recess');
        if (modalRecess && !modalRecess.classList.contains('hidden')) {
          closeRecessScreen();
          return;
        }
      }
      if (e.code === 'Space' || e.key === ' ') {
        const tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) {
          return;
        }
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement) {
        document.body.classList.add('is-fullscreen');
      } else {
        document.body.classList.remove('is-fullscreen');
      }
    });

  }
