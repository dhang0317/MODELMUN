  function setupMotionsEvents() {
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
        if (labelTotalMins) labelTotalMins.textContent = state.language === 'zh' ? '休會時間（選填）' : (state.language === 'fr' ? 'Durée de la suspension (facultatif)' : 'Suspension Time (Optional)');
        if (inputTotalM) inputTotalM.value = '';
        if (inputTotalS) inputTotalS.value = '';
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
      const defaultMins = (type === 'adjourn_day' || type === 'adjourn' || type === 'adjourn_session' || type === 'suspend' ? 0 : ((type === 'singlespeaker' || type === 'amendment' || type === 'intro_amendment') ? 1 : 10));
      const speakerSecs = parseInt(document.getElementById('input-motion-speaker-secs').value) || 60;
      let rawTotal = parseInt(document.getElementById('input-motion-total-mins').value);
      if (isNaN(rawTotal)) rawTotal = defaultMins * 60;
      // 將秒數換算為儲存的 totalMins（相容計時器計算）；休會動議可留空（0）
      const totalMins = (type === 'adjourn_day' || type === 'adjourn' || type === 'adjourn_session' || type === 'close')
        ? 0
        : (type === 'suspend' && rawTotal <= 0)
          ? 0
          : (type === 'amendment' || type === 'intro_amendment'
            ? Math.max(1, Math.ceil(speakerSecs / 60))
            : (rawTotal >= 60 ? Math.round(rawTotal / 60) : Math.max(1, Math.ceil(rawTotal / 60))));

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

  }
