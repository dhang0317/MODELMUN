  function setupSpeakingEvents() {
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

  }
