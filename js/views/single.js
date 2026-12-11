  function isAmendmentSubtab() {
    return state.speakingSubtab === 'amendment';
  }

  function renderSingleSpeakerView() {
    const t = I18N[state.language] || I18N.en;
    const isAmend = isAmendmentSubtab();
    const titleEl = document.getElementById('single-motion-title');
    if (titleEl) {
      if (isAmend) {
        titleEl.textContent = t.speakingSubtabAmendment || 'Amendment Intro';
      } else if (state.speakingSubtab === 'intro') {
        titleEl.textContent = t.speakingSubtabIntro || 'Draft Intro';
      } else if (state.singleMotionType) {
        titleEl.textContent = formatMotionType(state.singleMotionType);
      } else {
        titleEl.textContent = t.draftIntro;
      }
    }

    const speaker = isAmend ? state.amendmentSpeaker : state.singleSpeaker;
    const topic = isAmend ? state.amendmentTopic : state.singleTopic;
    const remaining = isAmend ? state.amendmentTimeRemaining : state.singleTimeRemaining;
    const running = isAmend ? state.amendmentRunning : state.singleRunning;

    if (speaker) {
      const singleFlag = document.getElementById('single-flag');
      singleFlag.classList.remove('hidden');
      singleFlag.src = getFlagUrl(speaker);
      document.getElementById('single-country-name').textContent = getCountryDisplayName(speaker);
      document.getElementById('single-purpose').textContent = topic || t.designatedSpeaker;
    } else {
      document.getElementById('single-flag').classList.add('hidden');
      document.getElementById('single-country-name').textContent = t.selectDelegate;
      document.getElementById('single-purpose').textContent = topic || t.sponsorPresentation;
    }

    formatTimerDisplay('single-timer-display', remaining);

    const totalDefault = isAmend ? (state.amendmentDefaultTime || 60) : (state.singleDefaultTime || 60);
    const singleBar = document.getElementById('single-progress-bar');
    if (singleBar) {
      const pct = totalDefault > 0 ? Math.max(0, Math.min(100, (remaining / totalDefault) * 100)) : 0;
      singleBar.style.width = `${pct}%`;
    }

    const startBtn = document.getElementById('btn-single-start');
    const pauseBtn = document.getElementById('btn-single-pause');
    if (running) {
      startBtn.classList.add('hidden');
      pauseBtn.classList.remove('hidden');
    } else {
      startBtn.classList.remove('hidden');
      pauseBtn.classList.add('hidden');
    }
  }

  function startSingleTimer() {
    if (!ensureRollCallDone()) return;
    const isAmend = isAmendmentSubtab();
    if (isAmend) {
      state.amendmentRunning = true;
      saveToLocalStorage(true);
      clearInterval(state.amendmentTimerInterval);
      state.amendmentTimerInterval = setInterval(() => {
        if (state.amendmentTimeRemaining > 0) {
          state.amendmentTimeRemaining--;
          saveToLocalStorage(true, true);
          if (state.amendmentTimeRemaining === 10) playAlertChime();
          if (isAmendmentSubtab()) {
            formatTimerDisplay('single-timer-display', state.amendmentTimeRemaining);
          }
        } else {
          pauseSingleTimer('amendment');
          playAlertChime();
          state.speakingSubtab = 'procon';
          saveToLocalStorage(true, true);
          renderAll();
        }
      }, 1000);
    } else {
      state.singleRunning = true;
      saveToLocalStorage(true);
      clearInterval(state.singleTimerInterval);
      state.singleTimerInterval = setInterval(() => {
        if (state.singleTimeRemaining > 0) {
          state.singleTimeRemaining--;
          saveToLocalStorage(true, true);
          if (state.singleTimeRemaining === 10) playAlertChime();
          if (!isAmendmentSubtab()) {
            formatTimerDisplay('single-timer-display', state.singleTimeRemaining);
          }
        } else {
          pauseSingleTimer('intro');
          playAlertChime();
          // Prompt or transition directly to Pro/Con debate
          state.speakingSubtab = 'procon';
          saveToLocalStorage(true, true);
          renderAll();
        }
      }, 1000);
    }
    renderAll();
  }

  function pauseSingleTimer(targetMode) {
    const isAmend = targetMode ? (targetMode === 'amendment') : isAmendmentSubtab();
    if (isAmend) {
      state.amendmentRunning = false;
      clearInterval(state.amendmentTimerInterval);
    } else {
      state.singleRunning = false;
      clearInterval(state.singleTimerInterval);
    }
    saveToLocalStorage(true);
    renderAll();
  }

  function resetSingleTimer() {
    const isAmend = isAmendmentSubtab();
    if (isAmend) {
      pauseSingleTimer('amendment');
      state.amendmentTimeRemaining = state.amendmentDefaultTime || 60;
    } else {
      pauseSingleTimer('intro');
      state.singleTimeRemaining = state.singleDefaultTime || 60;
    }
    saveToLocalStorage(true);
    renderAll();
  }

  // --- MOTIONS VIEW ---