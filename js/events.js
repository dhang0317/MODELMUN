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
  function setupEventListeners() {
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

    const drawer = document.getElementById('main-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    function openDrawer() {
      drawer.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
    }
    function closeDrawer() {
      if (drawer) drawer.classList.add('-translate-x-full');
      if (backdrop) backdrop.classList.add('hidden');
    }
    window.closeAppDrawer = closeDrawer;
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

    // GSL
    document.getElementById('btn-gsl-start').addEventListener('click', startGslTimer);
    document.getElementById('btn-gsl-pause').addEventListener('click', pauseGslTimer);
    document.getElementById('btn-gsl-reset').addEventListener('click', resetGslTimer);
    document.getElementById('btn-gsl-next').addEventListener('click', nextGslSpeaker);

    document.getElementById('btn-yield-chair').addEventListener('click', () => {
      const t = I18N[state.language] || I18N.en;
      const name = getCountryDisplayName(state.currentGslSpeaker);
      customAlert(t.yieldRemaining, `${name} ${t.yieldChairAlert}`);
      nextGslSpeaker();
    });
    document.getElementById('btn-yield-questions').addEventListener('click', () => {
      const t = I18N[state.language] || I18N.en;
      const name = getCountryDisplayName(state.currentGslSpeaker);
      customAlert(t.yieldRemaining, `${name} ${t.yieldQuestionsAlert}`);
    });
    document.getElementById('btn-yield-delegate').addEventListener('click', () => {
      const t = I18N[state.language] || I18N.en;
      openAddSpeakerModal((country) => {
        const fromName = getCountryDisplayName(state.currentGslSpeaker);
        const toName = getCountryDisplayName(country);
        customAlert(t.yieldRemaining, `${fromName} ${t.yieldToAlert} ${toName}.`);
        setGslSpeaker(country);
        renderAll();
      });
    });

    document.getElementById('btn-open-add-speaker').addEventListener('click', () => {
      openAddSpeakerModal((c) => {
        state.gslQueue.push(c);
        renderGslView();
        saveToLocalStorage();
      }, true, 'gsl');
    });

    const defineTimeModal = document.getElementById('modal-define-time');
    document.getElementById('btn-gsl-set-time').addEventListener('click', () => {
      defineTimeModal.classList.remove('hidden');
      defineTimeModal.style.display = 'flex';
      const m = Math.floor(state.gslDefaultTime / 60);
      const s = state.gslDefaultTime % 60;
      document.getElementById('input-time-minutes').value = m;
      document.getElementById('input-time-seconds').value = s;
    });
    const btnGslSetTimeCtrl = document.getElementById('btn-gsl-set-time-ctrl');
    if (btnGslSetTimeCtrl) {
      btnGslSetTimeCtrl.addEventListener('click', () => {
        document.getElementById('btn-gsl-set-time').click();
      });
    }
    document.getElementById('btn-save-speaking-time').addEventListener('click', () => {
      const m = parseInt(document.getElementById('input-time-minutes').value) || 0;
      const s = parseInt(document.getElementById('input-time-seconds').value) || 0;
      state.gslDefaultTime = m * 60 + s;
      state.gslRemainingTime = state.gslDefaultTime;
      defineTimeModal.classList.add('hidden');
      defineTimeModal.style.display = 'none';
      saveToLocalStorage();
      renderAll();
    });

    // Mod
    document.getElementById('btn-mod-start').addEventListener('click', startModTimer);
    document.getElementById('btn-mod-pause').addEventListener('click', pauseModTimer);
    document.getElementById('btn-mod-reset').addEventListener('click', resetModTimer);
    document.getElementById('btn-mod-next').addEventListener('click', nextModSpeaker);
    const btnModSetTimeCtrl = document.getElementById('btn-mod-set-time-ctrl');
    if (btnModSetTimeCtrl) {
      btnModSetTimeCtrl.addEventListener('click', () => {
        const t = I18N[state.language] || I18N.en;
        customPrompt(t.mod || '主持磋商', state.language === 'zh' ? '請輸入個別代表發言時間（秒）：' : 'Enter individual speaking time (seconds):', String(state.modSpeakerSecs || 60), (val) => {
          if (val) {
            const secs = parseInt(val, 10) || 60;
            state.modSpeakerSecs = secs;
            state.modSpeakerSecsRemaining = secs;
            saveToLocalStorage(true, true);
            renderAll();
          }
        });
      });
    }

    document.getElementById('btn-mod-add-speaker').addEventListener('click', () => {
      openAddSpeakerModal((c) => {
        state.modQueue.push(c);
        renderModView();
        saveToLocalStorage();
      }, true, 'mod');
    });

    const modConfigModal = document.getElementById('modal-mod-config');
    const btnModConfig = document.getElementById('btn-mod-config');
    if (btnModConfig) {
      btnModConfig.addEventListener('click', () => {
        if (modConfigModal) {
          modConfigModal.classList.remove('hidden');
          modConfigModal.style.display = 'flex';
          document.getElementById('input-mod-topic').value = state.modTopic;
          document.getElementById('input-mod-total-mins').value = state.modTotalMins;
          document.getElementById('input-mod-speaker-secs').value = state.modSpeakerSecs;
        }
      });
    }
    const btnSaveModConfig = document.getElementById('btn-save-mod-config');
    if (btnSaveModConfig) {
      btnSaveModConfig.addEventListener('click', () => {
        state.modTopic = document.getElementById('input-mod-topic').value;
        state.modTotalMins = parseInt(document.getElementById('input-mod-total-mins').value) || 10;
        state.modTotalSecsRemaining = state.modTotalMins * 60;
        state.modSpeakerSecs = parseInt(document.getElementById('input-mod-speaker-secs').value) || 60;
        state.modSpeakerSecsRemaining = state.modSpeakerSecs;
        if (modConfigModal) {
          modConfigModal.classList.add('hidden');
          modConfigModal.style.display = 'none';
        }
        saveToLocalStorage();
        renderAll();
      });
    }

    // Unmod
    document.getElementById('btn-unmod-start').addEventListener('click', startUnmodTimer);
    document.getElementById('btn-unmod-pause').addEventListener('click', pauseUnmodTimer);
    document.getElementById('btn-unmod-reset').addEventListener('click', resetUnmodTimer);
    const btnUnmodSetTimeCtrl = document.getElementById('btn-unmod-set-time-ctrl');
    if (btnUnmodSetTimeCtrl) {
      btnUnmodSetTimeCtrl.addEventListener('click', () => {
        const t = I18N[state.language] || I18N.en;
        customPrompt(t.unmod, t.enterUnmodTimePrompt, Math.round((state.unmodTotalSecs || state.unmodSecsRemaining) / 60), (val) => {
          if (val) {
            const total = (parseInt(val) || 15) * 60;
            state.unmodTotalSecs = total;
            state.unmodSecsRemaining = total;
            saveToLocalStorage();
            renderAll();
          }
        });
      });
    }
    const btnUnmodSetup = document.getElementById('btn-unmod-setup');
    if (btnUnmodSetup) {
      btnUnmodSetup.addEventListener('click', () => {
        const t = I18N[state.language] || I18N.en;
        customPrompt(t.unmod, t.enterUnmodTimePrompt, Math.round((state.unmodTotalSecs || state.unmodSecsRemaining) / 60), (val) => {
          if (val) {
            const total = (parseInt(val) || 15) * 60;
            state.unmodTotalSecs = total;
            state.unmodSecsRemaining = total;
            saveToLocalStorage();
            renderAll();
          }
        });
      });
    }
    document.querySelectorAll('.btn-extend-unmod').forEach(btn => {
      btn.addEventListener('click', () => {
        const add = parseInt(btn.getAttribute('data-add')) || 60;
        state.unmodSecsRemaining += add;
        if (state.unmodSecsRemaining > (state.unmodTotalSecs || 900)) {
          state.unmodTotalSecs = state.unmodSecsRemaining;
        }
        saveToLocalStorage();
        renderAll();
      });
    });

    // Speaking Subtabs Switching (GSL, MOD, INTRO, PROCON)
    const btnSubGsl = document.getElementById('btn-speaking-subtab-gsl');
    if (btnSubGsl) {
      btnSubGsl.addEventListener('click', () => {
        state.speakingSubtab = 'gsl';
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    const btnSubMod = document.getElementById('btn-speaking-subtab-mod');
    if (btnSubMod) {
      btnSubMod.addEventListener('click', () => {
        state.speakingSubtab = 'mod';
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    const btnSubIntro = document.getElementById('btn-speaking-subtab-intro');
    if (btnSubIntro) {
      btnSubIntro.addEventListener('click', () => {
        state.speakingSubtab = 'intro';
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    const btnSubAmendment = document.getElementById('btn-speaking-subtab-amendment');
    if (btnSubAmendment) {
      btnSubAmendment.addEventListener('click', () => {
        state.speakingSubtab = 'amendment';
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    const btnSubProcon = document.getElementById('btn-speaking-subtab-procon');
    if (btnSubProcon) {
      btnSubProcon.addEventListener('click', () => {
        state.speakingSubtab = 'procon';
        saveToLocalStorage(true, true);
        renderAll();
      });
    }

    // Pro / Con Debate Controls
    const btnProSide = document.getElementById('btn-procon-side-pro');
    if (btnProSide) {
      btnProSide.addEventListener('click', () => {
        state.currentProConSide = 'pro';
        saveToLocalStorage(true, true);
        renderGslView();
      });
    }
    const btnConSide = document.getElementById('btn-procon-side-con');
    if (btnConSide) {
      btnConSide.addEventListener('click', () => {
        state.currentProConSide = 'con';
        saveToLocalStorage(true, true);
        renderGslView();
      });
    }
    const btnProconStart = document.getElementById('btn-procon-start');
    if (btnProconStart) btnProconStart.addEventListener('click', startProConTimer);
    const btnProconPause = document.getElementById('btn-procon-pause');
    if (btnProconPause) btnProconPause.addEventListener('click', pauseProConTimer);
    const btnProconReset = document.getElementById('btn-procon-reset');
    if (btnProconReset) btnProconReset.addEventListener('click', resetProConTimer);
    const btnProconNext = document.getElementById('btn-procon-next');
    if (btnProconNext) btnProconNext.addEventListener('click', nextProConSpeaker);

    const btnProconSetTime = document.getElementById('btn-procon-set-time');
    if (btnProconSetTime) {
      btnProconSetTime.addEventListener('click', () => {
        customPrompt('Pro / Con Debate', state.language === 'zh' ? '請輸入個別代表發言時間（秒）：' : 'Enter individual speaking time (seconds):', String(state.proConSpeakerSecs || 60), (val) => {
          if (val) {
            const secs = parseInt(val, 10) || 60;
            state.proConSpeakerSecs = secs;
            state.proConSecsRemaining = secs;
            saveToLocalStorage(true, true);
            renderAll();
          }
        });
      });
    }

    const btnProconSetTimeCtrl = document.getElementById('btn-procon-set-time-ctrl');
    if (btnProconSetTimeCtrl && btnProconSetTime) {
      btnProconSetTimeCtrl.addEventListener('click', () => {
        btnProconSetTime.click();
      });
    }
    function setupDirectTimerInput(inputId, getSecs, onApply) {
      const input = document.getElementById(inputId);
      if (!input) return;

      let initialVal = '';
      let cancelled = false;

      input.addEventListener('focus', () => {
        cancelled = false;
        const secs = getSecs();
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        initialVal = `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
        input.value = initialVal;
        input.select();
      });

      const apply = () => {
        if (cancelled) {
          cancelled = false;
          return;
        }
        const val = input.value.trim();
        if (val === initialVal) return;
        let totalSecs = 0;
        if (val.includes(':')) {
          const parts = val.split(':');
          const min = parseInt(parts[0], 10) || 0;
          const sec = parseInt(parts[1], 10) || 0;
          totalSecs = min * 60 + sec;
        } else {
          const num = parseInt(val, 10);
          if (!isNaN(num)) {
            // If user enters seconds (e.g. 60, 90) or minutes (e.g. 1, 2)
            totalSecs = num > 59 ? num : num * 60;
          }
        }
        if (totalSecs > 0) {
          onApply(totalSecs);
        } else {
          const secs = getSecs();
          const m = Math.floor(secs / 60);
          const s = secs % 60;
          input.value = `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
        }
      };

      input.addEventListener('blur', apply);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          input.blur();
        } else if (e.key === 'Escape') {
          cancelled = true;
          const secs = getSecs();
          const m = Math.floor(secs / 60);
          const s = secs % 60;
          input.value = `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
          input.blur();
        }
      });
    }

    // 1. GSL Timer Direct Input
    setupDirectTimerInput('gsl-timer-input', 
      () => state.gslRemainingTime,
      (secs) => {
        state.gslDefaultTime = secs;
        state.gslRemainingTime = secs;
        saveToLocalStorage(true, true);
        renderAll();
      }
    );

    // 2. Mod Speaker Timer Direct Input
    setupDirectTimerInput('mod-speaker-timer-input',
      () => state.modSpeakerSecsRemaining,
      (secs) => {
        state.modSpeakerSecs = secs;
        state.modSpeakerSecsRemaining = secs;
        saveToLocalStorage(true, true);
        renderAll();
      }
    );

    // 3. Pro / Con Timer Direct Input
    setupDirectTimerInput('procon-timer-input',
      () => state.proConSecsRemaining,
      (secs) => {
        state.proConSpeakerSecs = secs;
        state.proConSecsRemaining = secs;
        saveToLocalStorage(true, true);
        renderAll();
      }
    );

    // 4. Single Speaker (Intro / Amendment) Timer Direct Input
    setupDirectTimerInput('single-timer-input',
      () => state.speakingSubtab === 'amendment' ? state.amendmentTimeRemaining : state.singleTimeRemaining,
      (secs) => {
        if (state.speakingSubtab === 'amendment') {
          state.amendmentDefaultTime = secs;
          state.amendmentTimeRemaining = secs;
        } else {
          state.singleDefaultTime = secs;
          state.singleTimeRemaining = secs;
        }
        saveToLocalStorage(true, true);
        renderAll();
      }
    );

    // 5. Unmod Caucus Timer Direct Input
    setupDirectTimerInput('unmod-timer-input',
      () => state.unmodSecsRemaining,
      (secs) => {
        state.unmodTotalSecs = secs;
        state.unmodSecsRemaining = secs;
        saveToLocalStorage(true, true);
        renderAll();
      }
    );

    const btnAddPro = document.getElementById('btn-procon-add-pro');
    if (btnAddPro) {
      btnAddPro.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAddSpeakerModal((c) => {
          if (!state.proQueue) state.proQueue = [];
          state.proQueue.push(c);
          saveToLocalStorage(true, true);
          renderAll();
        }, true, 'pro');
      });
    }

    const btnAddCon = document.getElementById('btn-procon-add-con');
    if (btnAddCon) {
      btnAddCon.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAddSpeakerModal((c) => {
          if (!state.conQueue) state.conQueue = [];
          state.conQueue.push(c);
          saveToLocalStorage(true, true);
          renderAll();
        }, true, 'con');
      });
    }

    // Single Speaker (Intro)
    document.getElementById('btn-single-start').addEventListener('click', startSingleTimer);
    document.getElementById('btn-single-pause').addEventListener('click', pauseSingleTimer);
    document.getElementById('btn-single-reset').addEventListener('click', resetSingleTimer);
    const btnIntroToProcon = document.getElementById('btn-intro-to-procon');
    if (btnIntroToProcon) {
      btnIntroToProcon.addEventListener('click', () => {
        state.speakingSubtab = 'procon';
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    document.getElementById('btn-single-select-country').addEventListener('click', () => {
      openAddSpeakerModal((c) => {
        if (state.speakingSubtab === 'amendment') {
          state.amendmentSpeaker = c;
        } else {
          state.singleSpeaker = c;
        }
        saveToLocalStorage(true, true);
        renderAll();
      });
    });
    document.getElementById('btn-single-set-time').addEventListener('click', () => {
      const t = I18N[state.language] || I18N.en;
      customPrompt(t.singleSpeaker, t.enterSingleTimePrompt, '3', (val) => {
        if (val) {
          const newSecs = (parseFloat(val) || 3) * 60;
          if (state.speakingSubtab === 'amendment') {
            state.amendmentDefaultTime = newSecs;
            state.amendmentTimeRemaining = newSecs;
          } else {
            state.singleDefaultTime = newSecs;
            state.singleTimeRemaining = newSecs;
          }
          saveToLocalStorage(true, true);
          renderAll();
        }
      });
    });

    // Motions
    const btnClearMotions = document.getElementById('btn-clear-motions');
    if (btnClearMotions) {
      btnClearMotions.addEventListener('click', () => {
        state.motions = [];
        saveToLocalStorage();
        renderAll();
      });
    }

    const addMotionModal = document.getElementById('modal-add-motion');
    const selectMotionType = document.getElementById('select-motion-type');
    const fieldTopic = document.getElementById('motion-field-topic');
    const fieldDrSelect = document.getElementById('motion-field-dr-select');
    const selectMotionDr = document.getElementById('select-motion-dr');
    const inputMotionDrCustom = document.getElementById('input-motion-dr-custom');
    const fieldAmendmentSelect = document.getElementById('motion-field-amendment-select');
    const selectMotionAmendment = document.getElementById('select-motion-amendment');
    const inputMotionAmendmentCustom = document.getElementById('input-motion-amendment-custom');
    const fieldTimeContainer = document.getElementById('motion-time-fields');
    const fieldTotalMins = document.getElementById('motion-field-total-mins');
    const inputTotalMins = document.getElementById('input-motion-total-mins');
    const labelTotalMins = document.getElementById('label-motion-total-mins');
    const inputTotalM = document.getElementById('input-motion-total-m');
    const inputTotalS = document.getElementById('input-motion-total-s');
    const fieldSpeakerSecs = document.getElementById('motion-field-speaker-secs');
    const inputSpeakerSecs = document.getElementById('input-motion-speaker-secs');
    const labelSpeakerSecs = document.getElementById('label-motion-speaker-secs');
    const inputSpeakerM = document.getElementById('input-motion-speaker-m');
    const inputSpeakerS = document.getElementById('input-motion-speaker-s');

    function syncMotionTimeInputs() {
      if (inputTotalM && inputTotalS && inputTotalMins) {
        const m = parseInt(inputTotalM.value, 10) || 0;
        const s = parseInt(inputTotalS.value, 10) || 0;
        inputTotalMins.value = m * 60 + s;
      }
      if (inputSpeakerM && inputSpeakerS && inputSpeakerSecs) {
        const m = parseInt(inputSpeakerM.value, 10) || 0;
        const s = parseInt(inputSpeakerS.value, 10) || 0;
        inputSpeakerSecs.value = m * 60 + s;
      }
    }

    [inputTotalM, inputTotalS, inputSpeakerM, inputSpeakerS].forEach(inp => {
      if (inp) {
        inp.addEventListener('input', syncMotionTimeInputs);
        inp.addEventListener('change', syncMotionTimeInputs);
      }
    });

    if (selectMotionDr) {
      selectMotionDr.addEventListener('change', () => {
        if (selectMotionDr.value === 'custom') {
          if (inputMotionDrCustom) {
            inputMotionDrCustom.classList.remove('hidden');
            inputMotionDrCustom.focus();
          }
        } else {
          if (inputMotionDrCustom) inputMotionDrCustom.classList.add('hidden');
        }
      });
    }

    let motionAmendmentNum = 1;
    const labelAmendmentNum = document.getElementById('label-motion-amendment-num');
    const btnAmendmentDec = document.getElementById('btn-amendment-num-dec');
    const btnAmendmentInc = document.getElementById('btn-amendment-num-inc');

    if (btnAmendmentDec) {
      btnAmendmentDec.addEventListener('click', () => {
        if (motionAmendmentNum > 1) {
          motionAmendmentNum--;
          if (labelAmendmentNum) labelAmendmentNum.textContent = motionAmendmentNum;
        }
      });
    }

    if (btnAmendmentInc) {
      btnAmendmentInc.addEventListener('click', () => {
        if (motionAmendmentNum < 100) {
          motionAmendmentNum++;
          if (labelAmendmentNum) labelAmendmentNum.textContent = motionAmendmentNum;
        }
      });
    }

    function updateMotionModalFields() {
      const type = selectMotionType ? selectMotionType.value : 'mod';
      const t = I18N[state.language] || I18N.en;

      if (type === 'mod') {
        if (fieldTopic) fieldTopic.classList.remove('hidden');
        if (fieldDrSelect) fieldDrSelect.classList.add('hidden');
        if (fieldAmendmentSelect) fieldAmendmentSelect.classList.add('hidden');
        if (fieldTimeContainer) {
          fieldTimeContainer.classList.remove('hidden');
          fieldTimeContainer.className = 'grid grid-cols-2 gap-3';
        }
        if (fieldTotalMins) fieldTotalMins.classList.remove('hidden');
        if (labelTotalMins) labelTotalMins.textContent = state.language === 'zh' ? '磋商總時間' : (t.totalCaucusTime || 'Total Time');
        if (inputTotalM) inputTotalM.value = 10;
        if (inputTotalS) inputTotalS.value = 0;
        if (fieldSpeakerSecs) fieldSpeakerSecs.classList.remove('hidden');
        if (labelSpeakerSecs) labelSpeakerSecs.textContent = state.language === 'zh' ? '個別發言時間' : (t.speakingTimeSecs || 'Speaker Time');
        if (inputSpeakerM) inputSpeakerM.value = 1;
        if (inputSpeakerS) inputSpeakerS.value = 0;
      } else if (type === 'unmod') {
        if (fieldTopic) fieldTopic.classList.remove('hidden');
        if (fieldDrSelect) fieldDrSelect.classList.add('hidden');
        if (fieldAmendmentSelect) fieldAmendmentSelect.classList.add('hidden');
        if (fieldTimeContainer) {
          fieldTimeContainer.classList.remove('hidden');
          fieldTimeContainer.className = 'grid grid-cols-1 gap-3';
        }
        if (fieldTotalMins) fieldTotalMins.classList.remove('hidden');
        if (labelTotalMins) labelTotalMins.textContent = state.language === 'zh' ? '磋商總時間' : (t.durationMins || 'Duration');
        if (inputTotalM) inputTotalM.value = 10;
        if (inputTotalS) inputTotalS.value = 0;
        if (fieldSpeakerSecs) fieldSpeakerSecs.classList.add('hidden');
      } else if (type === 'singlespeaker') {
        if (fieldTopic) fieldTopic.classList.add('hidden');
        if (fieldDrSelect) fieldDrSelect.classList.remove('hidden');
        if (fieldAmendmentSelect) fieldAmendmentSelect.classList.add('hidden');
        if (fieldTimeContainer) {
          fieldTimeContainer.classList.remove('hidden');
          fieldTimeContainer.className = 'grid grid-cols-1 gap-3';
        }
        if (fieldTotalMins) fieldTotalMins.classList.remove('hidden');
        if (labelTotalMins) labelTotalMins.textContent = state.language === 'zh' ? '發言時間' : 'Speaking Time';
        if (inputTotalM) inputTotalM.value = 1;
        if (inputTotalS) inputTotalS.value = 0;
        if (fieldSpeakerSecs) fieldSpeakerSecs.classList.add('hidden');
      } else if (type === 'amendment' || type === 'intro_amendment') {
        if (fieldTopic) fieldTopic.classList.add('hidden');
        if (fieldDrSelect) fieldDrSelect.classList.add('hidden');
        if (fieldAmendmentSelect) fieldAmendmentSelect.classList.remove('hidden');
        if (fieldTimeContainer) {
          fieldTimeContainer.classList.remove('hidden');
          fieldTimeContainer.className = 'grid grid-cols-1 gap-3';
        }
        if (fieldTotalMins) fieldTotalMins.classList.add('hidden');
        if (fieldSpeakerSecs) fieldSpeakerSecs.classList.remove('hidden');
        if (labelSpeakerSecs) labelSpeakerSecs.textContent = state.language === 'zh' ? '發言時間' : 'Speaking Time';
        if (inputSpeakerM) inputSpeakerM.value = 1;
        if (inputSpeakerS) inputSpeakerS.value = 0;
      } else if (type === 'suspend') {
        if (fieldTopic) fieldTopic.classList.add('hidden');
        if (fieldDrSelect) fieldDrSelect.classList.add('hidden');
        if (fieldAmendmentSelect) fieldAmendmentSelect.classList.add('hidden');
        if (fieldTimeContainer) {
          fieldTimeContainer.classList.remove('hidden');
          fieldTimeContainer.className = 'grid grid-cols-1 gap-3';
        }
        if (fieldTotalMins) fieldTotalMins.classList.remove('hidden');
        if (labelTotalMins) labelTotalMins.textContent = state.language === 'zh' ? '休會時間' : 'Suspension Time';
        if (inputTotalM) inputTotalM.value = 15;
        if (inputTotalS) inputTotalS.value = 0;
        if (fieldSpeakerSecs) fieldSpeakerSecs.classList.add('hidden');
      } else if (type === 'gsl') {
        if (fieldTopic) fieldTopic.classList.add('hidden');
        if (fieldDrSelect) fieldDrSelect.classList.add('hidden');
        if (fieldAmendmentSelect) fieldAmendmentSelect.classList.add('hidden');
        if (fieldTimeContainer) {
          fieldTimeContainer.classList.remove('hidden');
          fieldTimeContainer.className = 'grid grid-cols-1 gap-3';
        }
        if (fieldTotalMins) fieldTotalMins.classList.add('hidden');
        if (fieldSpeakerSecs) fieldSpeakerSecs.classList.remove('hidden');
        if (labelSpeakerSecs) labelSpeakerSecs.textContent = state.language === 'zh' ? '發言時間' : 'Speaking Time';
        if (inputSpeakerM) inputSpeakerM.value = 1;
        if (inputSpeakerS) inputSpeakerS.value = 0;
      } else if (type === 'adjourn_day' || type === 'adjourn' || type === 'adjourn_session' || type === 'close') {
        if (fieldTopic) fieldTopic.classList.add('hidden');
        if (fieldDrSelect) fieldDrSelect.classList.add('hidden');
        if (fieldAmendmentSelect) fieldAmendmentSelect.classList.add('hidden');
        if (fieldTimeContainer) fieldTimeContainer.classList.add('hidden');
      }
      syncMotionTimeInputs();
    }

    if (selectMotionType) {
      selectMotionType.addEventListener('change', updateMotionModalFields);
    }

    document.getElementById('btn-add-motion').addEventListener('click', () => {
      if (!state.selectedCountries || state.selectedCountries.length === 0) {
        const t = I18N[state.language] || I18N.en;
        customAlert(
          state.language === 'zh' ? '尚未設定代表國' : (t.sessionSetup || 'Setup Required'),
          state.language === 'zh' ? '名冊內尚無出席代表國家，請先於「設定名冊」選取或匯入國家代表！' : (t.addCountryBeforeStartAlert || 'Please add countries before creating a motion.')
        );
        return;
      }
      const setMotionProposer = (c) => {
        const input = document.getElementById('select-motion-proposer');
        const label = document.getElementById('label-motion-proposer-picked');
        if (!c) return;
        const name = getCountryDisplayName(c);
        if (input) input.value = name;
        if (label) {
          label.innerHTML = `<img src="${getFlagUrl(c)}" class="w-5 h-3.5 object-cover rounded shadow-sm border border-slate-200 inline-block mr-2 shrink-0"><span>${escapeHtml(name)}</span>`;
        }
      };
      if (state.selectedCountries.length > 0) {
        setMotionProposer(state.selectedCountries[0]);
      }
      updateMotionModalFields();
      addMotionModal.classList.remove('hidden');
      addMotionModal.style.display = 'flex';
    });

    const btnPickMotionProposer = document.getElementById('btn-pick-motion-proposer');
    if (btnPickMotionProposer) {
      btnPickMotionProposer.addEventListener('click', () => {
        openAddSpeakerModal((c) => {
          const input = document.getElementById('select-motion-proposer');
          const label = document.getElementById('label-motion-proposer-picked');
          const name = getCountryDisplayName(c);
          if (input) input.value = name;
          if (label) {
            label.innerHTML = `<img src="${getFlagUrl(c)}" class="w-5 h-3.5 object-cover rounded shadow-sm border border-slate-200 inline-block mr-2 shrink-0"><span>${escapeHtml(name)}</span>`;
          }
        }, false, 'motion');
      });
    }

    document.getElementById('btn-submit-motion').addEventListener('click', () => {
      syncMotionTimeInputs();
      const proposer = document.getElementById('select-motion-proposer').value;
      const type = document.getElementById('select-motion-type').value;
      let topic = document.getElementById('input-motion-topic').value.trim();
      if (type === 'singlespeaker') {
        const selectDr = document.getElementById('select-motion-dr');
        const customDr = document.getElementById('input-motion-dr-custom');
        if (selectDr && selectDr.value === 'custom' && customDr && customDr.value.trim()) {
          topic = customDr.value.trim();
        } else if (selectDr) {
          topic = selectDr.value;
        }
      } else if (type === 'amendment' || type === 'intro_amendment') {
        topic = `Clause ${motionAmendmentNum}`;
      }
      const defaultMins = (type === 'adjourn_day' || type === 'adjourn' || type === 'adjourn_session' ? 0 : (type === 'suspend' ? 15 : ((type === 'singlespeaker' || type === 'amendment' || type === 'intro_amendment') ? 1 : 10)));
      const speakerSecs = parseInt(document.getElementById('input-motion-speaker-secs').value) || 60;
      let rawTotal = parseInt(document.getElementById('input-motion-total-mins').value);
      if (isNaN(rawTotal)) rawTotal = defaultMins * 60;
      // 將秒數換算為儲存的 totalMins（相容計時器計算）
      const totalMins = (type === 'adjourn_day' || type === 'adjourn' || type === 'adjourn_session' || type === 'close') ? 0 : (type === 'amendment' || type === 'intro_amendment' ? Math.max(1, Math.ceil(speakerSecs / 60)) : (rawTotal >= 60 ? Math.round(rawTotal / 60) : Math.max(1, Math.ceil(rawTotal / 60))));

      const motion = {
        id: 'M_' + Date.now(),
        proposer,
        type,
        topic,
        totalMins,
        totalSecs: rawTotal,
        speakerSecs,
        precedence: PRECEDENCE[type] || 50
      };

      state.motions.push(motion);
      addMotionModal.classList.add('hidden');
      addMotionModal.style.display = 'none';
      document.getElementById('input-motion-topic').value = '';

      // 提動議後自動跳轉至表決頁面（預設進入 Session 表決）
      state.motions.sort((a, b) => {
        if (b.precedence !== a.precedence) return b.precedence - a.precedence;
        return (b.totalMins || 0) - (a.totalMins || 0);
      });
      const topIdx = state.motions.findIndex(m => m.id === motion.id);
      sendMotionToVotingTab(motion, topIdx >= 0 ? topIdx : 0);
    });

    const btnHeroSecond = document.getElementById('btn-hero-motion-second');
    if (btnHeroSecond) {
      btnHeroSecond.addEventListener('click', () => {
        if (state.motions.length > 0) executeMotion(state.motions[0], 0);
      });
    }

    const btnHeroPassLegacy = document.getElementById('btn-hero-motion-pass');
    if (btnHeroPassLegacy) {
      btnHeroPassLegacy.addEventListener('click', () => {
        if (state.motions.length > 0) executeMotion(state.motions[0], 0);
      });
    }

    const btnHeroVote = document.getElementById('btn-hero-motion-vote');
    if (btnHeroVote) {
      btnHeroVote.addEventListener('click', () => {
        if (state.motions.length > 0) {
          sendMotionToVotingTab(state.motions[0], 0);
        }
      });
    }

    const btnHeroFail = document.getElementById('btn-hero-motion-fail');
    if (btnHeroFail) {
      btnHeroFail.addEventListener('click', () => {
        if (state.motions.length > 0) removeMotion(0);
      });
    }

    const btnVotingSecond = document.getElementById('btn-voting-motion-second');
    if (btnVotingSecond) {
      btnVotingSecond.addEventListener('click', () => {
        const activeMotion = state.votingMotion || (state.motions && state.motions[0]) || null;
        if (!activeMotion) return;
        const idx = state.motions.indexOf(activeMotion);
        state.votingMotion = null;
        state.activeVoteTarget = 'resolution';
        state.voteTopic = '';
        executeMotion(activeMotion, idx >= 0 ? idx : 0);
      });
    }

    const btnVotingFail = document.getElementById('btn-voting-motion-fail');
    if (btnVotingFail) {
      btnVotingFail.addEventListener('click', () => {
        const activeMotion = state.votingMotion || (state.motions && state.motions[0]) || null;
        if (!activeMotion) return;
        const idx = state.motions.indexOf(activeMotion);
        state.votingMotion = null;
        state.activeVoteTarget = 'resolution';
        state.voteTopic = '';
        if (idx >= 0) {
          removeMotion(idx);
        } else {
          renderAll();
        }
      });
    }

    // Recess modal click to close/reconvene
    const modalRecess = document.getElementById('modal-recess');
    if (modalRecess) {
      modalRecess.addEventListener('click', (e) => {
        const btnClose = document.getElementById('btn-close-recess-modal');
        const card = document.getElementById('modal-recess-card');
        // 點擊關閉按鈕、點擊外圍背景、或點擊中央卡片均可直接退出復會
        if (e.target === modalRecess || (btnClose && (e.target === btnClose || btnClose.contains(e.target))) || (card && (e.target === card || card.contains(e.target)))) {
          closeRecessScreen();
        }
      });
      modalRecess.addEventListener('dblclick', () => {
        closeRecessScreen();
      });
    }

    // Roll Call Lock
    const btnRollcallLock = document.getElementById('btn-rollcall-lock');
    if (btnRollcallLock) {
      btnRollcallLock.addEventListener('click', () => {
        state.rollcallLocked = !state.rollcallLocked;
        saveToLocalStorage(true, true);
        renderRollCallGrid();
      });
    }

    // Roll Call Bulk Actions
    const btnSetAllUncalled = document.getElementById('btn-set-all-uncalled');
    if (btnSetAllUncalled) {
      btnSetAllUncalled.addEventListener('click', () => {
        state.selectedCountries.forEach(c => c.attendance = 'uncalled');
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    const btnSetAllPresent = document.getElementById('btn-set-all-present');
    if (btnSetAllPresent) {
      btnSetAllPresent.addEventListener('click', () => {
        state.selectedCountries.forEach(c => c.attendance = 'present');
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    const btnSetAllAbsent = document.getElementById('btn-set-all-absent');
    if (btnSetAllAbsent) {
      btnSetAllAbsent.addEventListener('click', () => {
        state.selectedCountries.forEach(c => c.attendance = 'absent');
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    const btnResetVotes = document.getElementById('btn-reset-votes');
    if (btnResetVotes) {
      btnResetVotes.addEventListener('click', () => {
        if (typeof window.clearAllSessionVotes === 'function') {
          window.clearAllSessionVotes();
        } else {
          state.selectedCountries.forEach(c => {
            c.vote = 'none';
            c.hasRights = false;
          });
          state.voteStage = 'r1';
          state.activeVoterIndex = 0;
          if (Array.isArray(state.sessionVotes)) {
            state.sessionVotes.forEach(s => {
              s.favor = 0;
              s.against = 0;
              s.abstain = 0;
              s.status = '';
            });
          }
        }
        saveToLocalStorage(true, true);
        renderAll();
      });
    }
    document.getElementById('select-vote-threshold')?.addEventListener('change', (e) => {
      state.voteThreshold = e.target.value;
      saveToLocalStorage(true, true);
      renderAll();
    });

    const titleInputRes = document.getElementById('vote-resolution-title-input');
    if (titleInputRes) {
      titleInputRes.addEventListener('input', (e) => {
        state.voteResolutionTitle = e.target.value;
        saveToLocalStorage(true, true);
      });
    }

    const inputVoteTopic = document.getElementById('input-vote-topic');
    if (inputVoteTopic) {
      inputVoteTopic.addEventListener('input', (e) => {
        state.voteTopic = e.target.value;
        saveToLocalStorage(true, true);
      });
    }

    const btnStageR1 = document.getElementById('vote-stage-r1');
    if (btnStageR1) {
      btnStageR1.addEventListener('click', () => {
        state.voteStage = 'r1';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }
    const btnStageR2 = document.getElementById('vote-stage-r2');
    if (btnStageR2) {
      btnStageR2.addEventListener('click', () => {
        state.voteStage = 'r2';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }
    const btnStageRights = document.getElementById('vote-stage-rights');
    if (btnStageRights) {
      btnStageRights.addEventListener('click', () => {
        state.voteStage = 'rights';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    // Adopt / Pass Vote
    const btnAdoptVote = document.getElementById('btn-adopt-vote');
    if (btnAdoptVote) {
      btnAdoptVote.addEventListener('click', () => {
        if (typeof window.adoptCurrentVote === 'function') {
          window.adoptCurrentVote();
        }
      });
    }

    const btnQuickPass = document.getElementById('btn-quick-pass');
    if (btnQuickPass) {
      btnQuickPass.addEventListener('click', () => {
        if (typeof window.adoptCurrentVote === 'function') {
          window.adoptCurrentVote();
        }
      });
    }

    // Consensus vote with Custom Modal (if element exists)
    const btnConsensusVote = document.getElementById('btn-consensus-vote');
    if (btnConsensusVote) {
      btnConsensusVote.addEventListener('click', () => {
        const t = I18N[state.language] || I18N.en;
        showModal({
          title: t.consensusVote,
          message: t.consensusConfirm,
          confirmText: t.consensusPassConfirm,
          cancelText: t.consensusObjectionCancel,
          onConfirm: () => {
            // Adopt by consensus & clear session votes
            if (typeof window.clearAllSessionVotes === 'function') {
              window.clearAllSessionVotes();
            }
            saveToLocalStorage(true, true);
            renderAll();
            customAlert(t.consensusVote, t.consensusAdoptedAlert);
          }
        });
      });
    }

    // Vote Target Switcher (Resolution vs Motion)
    const btnTargetRes = document.getElementById('btn-vote-target-resolution');
    if (btnTargetRes) {
      btnTargetRes.addEventListener('click', () => {
        state.activeVoteTarget = 'resolution';
        state.votingMotion = null;
        state.voteType = 'substantive';
        state.voteThreshold = state.settings?.rules?.defaultVoteThreshold || 'simple';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    const btnTargetMot = document.getElementById('btn-vote-target-motion');
    if (btnTargetMot) {
      btnTargetMot.addEventListener('click', () => {
        state.activeVoteTarget = 'motion';
        state.voteType = 'procedural';
        state.votingSubtab = 'session';
        if (state.motions && state.motions.length > 0 && !state.votingMotion) {
          state.votingMotion = { ...state.motions[0], originalIndex: 0 };
        }
        if (state.votingMotion) {
          const rule = (typeof MOTION_RULES !== 'undefined' && MOTION_RULES[state.votingMotion.type]) ? MOTION_RULES[state.votingMotion.type] : { threshold: 'simple' };
          state.voteThreshold = rule.threshold || 'simple';
          if (typeof getMotionAutoTopicText === 'function') {
            state.voteTopic = getMotionAutoTopicText(state.votingMotion);
          }
        }
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    // Execute Motion from Vote Tab when passed
    const btnMotionExecute = document.getElementById('btn-motion-vote-execute');
    if (btnMotionExecute) {
      btnMotionExecute.addEventListener('click', () => {
        const curMot = state.votingMotion || (state.motions && state.motions[0]);
        if (!curMot) return;
        const targetIdx = (typeof curMot.originalIndex === 'number') ? curMot.originalIndex : 0;
        executeMotion(curMot, targetIdx);
      });
    }

    // Voting Mode & Configure Modal Handlers
    const modalConfigureVote = document.getElementById('modal-configure-voting');
    const btnConfigureVote = document.getElementById('btn-configure-vote');
    if (btnConfigureVote && modalConfigureVote) {
      btnConfigureVote.addEventListener('click', () => {
        // Init radio values
        const typeRadios = modalConfigureVote.querySelectorAll('input[name="modal-vote-type"]');
        typeRadios.forEach(r => {
          r.checked = (r.value === (state.voteType || 'substantive'));
        });
        const threshRadios = modalConfigureVote.querySelectorAll('input[name="modal-vote-threshold"]');
        threshRadios.forEach(r => {
          r.checked = (r.value === (state.voteThreshold || 'simple'));
        });
        modalConfigureVote.classList.remove('hidden');
        modalConfigureVote.style.display = 'flex';
      });
    }

    const btnSaveVoteConfig = document.getElementById('btn-save-vote-config');
    if (btnSaveVoteConfig && modalConfigureVote) {
      btnSaveVoteConfig.addEventListener('click', () => {
        const checkedType = modalConfigureVote.querySelector('input[name="modal-vote-type"]:checked');
        if (checkedType) state.voteType = checkedType.value;
        const checkedThresh = modalConfigureVote.querySelector('input[name="modal-vote-threshold"]:checked');
        if (checkedThresh) state.voteThreshold = checkedThresh.value;
        modalConfigureVote.classList.add('hidden');
        modalConfigureVote.style.display = 'none';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    // Voting Subtabs Switching (Rollcall Calling Card vs Session)
    const btnSubtabRollcall = document.getElementById('btn-voting-subtab-rollcall');
    if (btnSubtabRollcall) {
      btnSubtabRollcall.addEventListener('click', () => {
        state.votingSubtab = 'rollcall';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }
    const btnSubtabSession = document.getElementById('btn-voting-subtab-session');
    if (btnSubtabSession) {
      btnSubtabSession.addEventListener('click', () => {
        // Guard: check if current motion vote prohibits quick session
        if (state.activeVoteTarget === 'motion') {
          const curMot = state.votingMotion || (state.motions && state.motions[0]);
          if (curMot && typeof canMotionUseQuickSession === 'function' && !canMotionUseQuickSession(curMot.type)) {
            const t = I18N[state.language] || I18N.en;
            showToast(state.language === 'zh' ? '此動議依議事規則強制正式唱名表決，禁止快速表決帶過！' : 'This motion requires formal roll call vote!', 'warning');
            return;
          }
        }
        state.votingSubtab = 'session';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    const btnSwitchRollcallInline = document.getElementById('btn-switch-to-rollcall-inline');
    if (btnSwitchRollcallInline) {
      btnSwitchRollcallInline.addEventListener('click', () => {
        state.votingSubtab = 'rollcall';
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    // Session Subtab Controls
    const btnSessionInc = document.getElementById('btn-session-inc');
    if (btnSessionInc) {
      btnSessionInc.addEventListener('click', () => {
        state.sessionCount = (state.sessionCount || 3) + 1;
        if (!state.sessionVotes) state.sessionVotes = [];
        state.sessionVotes.push({
          id: state.sessionCount,
          name: `Session ${state.sessionCount}`,
          favor: 0,
          against: 0,
          abstain: 0,
          note: ''
        });
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    const btnSessionDec = document.getElementById('btn-session-dec');
    if (btnSessionDec) {
      btnSessionDec.addEventListener('click', () => {
        if ((state.sessionCount || 1) <= 1) return;
        state.sessionCount--;
        if (state.sessionVotes && state.sessionVotes.length > state.sessionCount) {
          state.sessionVotes = state.sessionVotes.slice(0, state.sessionCount);
        }
        if (state.activeSessionId > state.sessionCount) {
          state.activeSessionId = state.sessionCount;
        }
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    const inputSessionCount = document.getElementById('input-session-count');
    if (inputSessionCount) {
      inputSessionCount.addEventListener('change', (e) => {
        let val = parseInt(e.target.value) || 1;
        if (val < 1) val = 1;
        if (val > 50) val = 50;
        state.sessionCount = val;
        if (!state.sessionVotes) state.sessionVotes = [];
        while (state.sessionVotes.length < val) {
          const nextId = state.sessionVotes.length + 1;
          state.sessionVotes.push({
            id: nextId,
            name: `Session ${nextId}`,
            favor: 0,
            against: 0,
            abstain: 0,
            note: ''
          });
        }
        if (state.sessionVotes.length > val) {
          state.sessionVotes = state.sessionVotes.slice(0, val);
        }
        if (state.activeSessionId > val) {
          state.activeSessionId = val;
        }
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    const btnAddNewSession = document.getElementById('btn-add-new-session');
    if (btnAddNewSession) {
      btnAddNewSession.addEventListener('click', () => {
        state.sessionCount = (state.sessionCount || 3) + 1;
        if (!state.sessionVotes) state.sessionVotes = [];
        state.sessionVotes.push({
          id: state.sessionCount,
          name: `Session ${state.sessionCount}`,
          favor: 0,
          against: 0,
          abstain: 0,
          note: ''
        });
        state.activeSessionId = state.sessionCount;
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

    const btnResetCurrentSession = document.getElementById('btn-reset-current-session');
    if (btnResetCurrentSession) {
      btnResetCurrentSession.addEventListener('click', () => {
        const curSession = (state.sessionVotes || []).find(s => s.id === state.activeSessionId);
        if (curSession) {
          curSession.favor = 0;
          curSession.against = 0;
          curSession.abstain = 0;
          saveToLocalStorage(true, true);
          renderResolutionVoteGrid();
        }
      });
    }

    const btnResetAllSessions = document.getElementById('btn-reset-all-sessions');
    if (btnResetAllSessions) {
      btnResetAllSessions.addEventListener('click', () => {
        if (Array.isArray(state.sessionVotes)) {
          state.sessionVotes.forEach(s => {
            s.favor = 0;
            s.against = 0;
            s.abstain = 0;
          });
          saveToLocalStorage(true, true);
          renderResolutionVoteGrid();
        }
      });
    }

    // Timer for detecting single click vs double click on Active Voter Card buttons
    let activeVoterClickTimer = null;
    let lastActiveAction = null;

    // Helper function for active voter buttons with single-click (vote & next) vs double-click (+Rights)
    function handleActiveVoterClick(action) {
      const eligible = state.selectedCountries.filter(c => {
        if (state.voteType === 'procedural') {
          return c.attendance === 'present' || c.attendance === 'pv';
        }
        return c.powerStatus !== 'observer' && (c.attendance === 'present' || c.attendance === 'pv');
      });
      const pool = state.voteStage === 'r2' ? eligible.filter(c => c.vote === 'pass') : eligible;
      const idx = state.activeVoterIndex || 0;
      const voter = pool[idx];
      if (!voter) return;

      // If clicked again within 300ms for favor/against, treat as double click (+Rights)
      if (activeVoterClickTimer && lastActiveAction === action && (action === 'favor' || action === 'against')) {
        clearTimeout(activeVoterClickTimer);
        activeVoterClickTimer = null;
        lastActiveAction = null;

        // Double Click Triggered:
        // Set to Favor / Against with Rights, then advance to next country
        voter.vote = action;
        voter.hasRights = true;
        state.activeVoterIndex = idx + 1;
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
        if (state.activeVoterIndex >= pool.length && typeof window.adoptCurrentVote === 'function') {
          window.adoptCurrentVote();
        }
        return;
      }

      // If there was a pending timer for a different action, flush it first
      if (activeVoterClickTimer) {
        clearTimeout(activeVoterClickTimer);
        activeVoterClickTimer = null;
      }

      lastActiveAction = action;

      if (action === 'favor' || action === 'against') {
        // Wait 280ms to see if user double-clicks for (+Rights)
        activeVoterClickTimer = setTimeout(() => {
          activeVoterClickTimer = null;
          lastActiveAction = null;

          // Single Click: vote normally and advance to next country
          voter.vote = action;
          voter.hasRights = false;
          state.activeVoterIndex = idx + 1;
          saveToLocalStorage(true, true);
          renderResolutionVoteGrid();
          if (state.activeVoterIndex >= pool.length && typeof window.adoptCurrentVote === 'function') {
            window.adoptCurrentVote();
          }
        }, 280);
      } else {
        // Abstain / Pass - immediate single click action and advance
        lastActiveAction = null;
        voter.vote = action;
        voter.hasRights = false;
        state.activeVoterIndex = idx + 1;
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
        if (state.activeVoterIndex >= pool.length && typeof window.adoptCurrentVote === 'function') {
          window.adoptCurrentVote();
        }
      }
    }

    const btnCastFavor = document.getElementById('btn-cast-favor');
    if (btnCastFavor) {
      btnCastFavor.addEventListener('click', () => handleActiveVoterClick('favor'));
    }
    const btnCastAgainst = document.getElementById('btn-cast-against');
    if (btnCastAgainst) {
      btnCastAgainst.addEventListener('click', () => handleActiveVoterClick('against'));
    }
    const btnCastAbstain = document.getElementById('btn-cast-abstain');
    if (btnCastAbstain) {
      btnCastAbstain.addEventListener('click', () => handleActiveVoterClick('abstain'));
    }
    const btnCastPass = document.getElementById('btn-cast-pass');
    if (btnCastPass) {
      btnCastPass.addEventListener('click', () => handleActiveVoterClick('pass'));
    }
    const btnPrevVoter = document.getElementById('btn-prev-voter');
    if (btnPrevVoter) {
      btnPrevVoter.addEventListener('click', () => {
        if (typeof state.activeVoterIndex === 'number' && state.activeVoterIndex > 0) {
          state.activeVoterIndex--;
          renderResolutionVoteGrid();
        }
      });
    }
    const btnNextVoter = document.getElementById('btn-next-voter');
    if (btnNextVoter) {
      btnNextVoter.addEventListener('click', () => {
        const eligible = state.selectedCountries.filter(c => {
          if (state.voteType === 'procedural') {
            return c.attendance === 'present' || c.attendance === 'pv';
          }
          return c.powerStatus !== 'observer' && (c.attendance === 'present' || c.attendance === 'pv');
        });
        const pool = state.voteStage === 'r2' ? eligible.filter(c => c.vote === 'pass') : eligible;
        if (typeof state.activeVoterIndex === 'number' && state.activeVoterIndex < pool.length) {
          state.activeVoterIndex++;
          renderResolutionVoteGrid();
        }
      });
    }

    const btnToggleResults = document.getElementById('btn-toggle-results');
    if (btnToggleResults) {
      btnToggleResults.addEventListener('click', () => {
        state.showResults = !state.showResults;
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
      });
    }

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

  // Celebratory Confetti / Ribbon Burst Animation (Simpler & Elegant for Session Adjournment)