  function renderSessionVotesGrid() {
    const grid = document.getElementById('grid-session-cards');
    const inputCount = document.getElementById('input-session-count');
    if (!grid) return;

    // Ensure sessionVotes array is consistent with sessionCount
    if (!Array.isArray(state.sessionVotes) || state.sessionVotes.length === 0) {
      const count = state.sessionCount || 3;
      state.sessionVotes = [];
      for (let i = 1; i <= count; i++) {
        state.sessionVotes.push({
          id: i,
          name: `Session ${i}`,
          favor: 0,
          against: 0,
          abstain: 0,
          note: ''
        });
      }
    }

    if (inputCount) {
      inputCount.value = state.sessionVotes.length;
    }

    grid.innerHTML = '';
    const t = I18N[state.language] || I18N.en;

    state.sessionVotes.forEach((sess) => {
      const isSelected = (sess.id === state.activeSessionId);
      const totalVotes = (sess.favor || 0) + (sess.against || 0) + (sess.abstain || 0);

      const card = document.createElement('div');
      card.className = `flex-1 min-w-[210px] p-3 sm:p-4 rounded-2xl border transition-all duration-200 shadow-sm flex flex-col justify-between ${
        isSelected
          ? 'bg-white border-primary shadow-md ring-2 ring-primary/20'
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`;

      card.innerHTML = `
        <div class="space-y-3">
          <!-- Pure Counters: Agree / Disagree / Abstain -->
          <div class="space-y-2 pt-1">
            <!-- Agree (Favor) -->
            <div class="p-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-center justify-between gap-2">
              <div class="flex items-center space-x-1.5 shrink-0">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span class="text-xs font-bold text-emerald-600 whitespace-nowrap">${t.yes || '同意'}</span>
              </div>
              <div class="flex items-center space-x-1 shrink-0">
                <button type="button" class="btn-dec-favor w-7 h-7 rounded-lg bg-transparent border border-slate-300 hover:bg-black/5 font-bold text-sm flex items-center justify-center transition cursor-pointer" data-id="${sess.id}">−</button>
                <input type="number" min="0" class="input-val-favor w-11 sm:w-12 h-7 text-center font-bold text-sm bg-white border border-emerald-500/30 rounded-lg text-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-500" value="${sess.favor || 0}" data-id="${sess.id}">
                <button type="button" class="btn-inc-favor w-7 h-7 rounded-lg bg-transparent border border-slate-300 hover:bg-black/5 font-bold text-sm flex items-center justify-center transition cursor-pointer" data-id="${sess.id}">+</button>
              </div>
            </div>

            <!-- Disagree (Against) -->
            <div class="p-2 rounded-xl border border-rose-500/20 bg-rose-500/5 flex items-center justify-between gap-2">
              <div class="flex items-center space-x-1.5 shrink-0">
                <span class="w-2 h-2 rounded-full bg-rose-500"></span>
                <span class="text-xs font-bold text-rose-600 whitespace-nowrap">${t.no || '不同意'}</span>
              </div>
              <div class="flex items-center space-x-1 shrink-0">
                <button type="button" class="btn-dec-against w-7 h-7 rounded-lg bg-transparent border border-slate-300 hover:bg-black/5 font-bold text-sm flex items-center justify-center transition cursor-pointer" data-id="${sess.id}">−</button>
                <input type="number" min="0" class="input-val-against w-11 sm:w-12 h-7 text-center font-bold text-sm bg-white border border-rose-500/30 rounded-lg text-rose-700 focus:outline-none focus:ring-1 focus:ring-rose-500" value="${sess.against || 0}" data-id="${sess.id}">
                <button type="button" class="btn-inc-against w-7 h-7 rounded-lg bg-transparent border border-slate-300 hover:bg-black/5 font-bold text-sm flex items-center justify-center transition cursor-pointer" data-id="${sess.id}">+</button>
              </div>
            </div>

            <!-- Abstain -->
            <div class="p-2 rounded-xl border border-amber-500/20 bg-amber-500/5 flex items-center justify-between gap-2">
              <div class="flex items-center space-x-1.5 shrink-0">
                <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                <span class="text-xs font-bold text-amber-600 whitespace-nowrap">${t.abs || '棄票'}</span>
              </div>
              <div class="flex items-center space-x-1 shrink-0">
                <button type="button" class="btn-dec-abstain w-7 h-7 rounded-lg bg-transparent border border-slate-300 hover:bg-black/5 font-bold text-sm flex items-center justify-center transition cursor-pointer" data-id="${sess.id}">−</button>
                <input type="number" min="0" class="input-val-abstain w-11 sm:w-12 h-7 text-center font-bold text-sm bg-white border border-amber-500/30 rounded-lg text-amber-700 focus:outline-none focus:ring-1 focus:ring-amber-500" value="${sess.abstain || 0}" data-id="${sess.id}">
                <button type="button" class="btn-inc-abstain w-7 h-7 rounded-lg bg-transparent border border-slate-300 hover:bg-black/5 font-bold text-sm flex items-center justify-center transition cursor-pointer" data-id="${sess.id}">+</button>
              </div>
            </div>
          </div>
        </div>
      `;

      // Event Bindings for this session card
      const nameInput = card.querySelector('.session-name-input');
      if (nameInput) {
        nameInput.addEventListener('change', (e) => {
          sess.name = e.target.value.trim() || `Session ${sess.id}`;
          saveToLocalStorage(true, true);
        });
      }

      const noteInput = card.querySelector('.session-note-input');
      if (noteInput) {
        noteInput.addEventListener('change', (e) => {
          sess.note = e.target.value.trim();
          saveToLocalStorage(true, true);
        });
      }

      // Favor
      const btnIncFavor = card.querySelector('.btn-inc-favor');
      const btnDecFavor = card.querySelector('.btn-dec-favor');
      const inputFavor = card.querySelector('.input-val-favor');
      if (btnIncFavor) {
        btnIncFavor.addEventListener('click', (e) => {
          e.stopPropagation();
          sess.favor = (sess.favor || 0) + 1;
          if (inputFavor) inputFavor.value = sess.favor;
          state.activeSessionId = sess.id;
          saveToLocalStorage(true, true);
          updateScoreboardAndVerdict();
        });
      }
      if (btnDecFavor) {
        btnDecFavor.addEventListener('click', (e) => {
          e.stopPropagation();
          if ((sess.favor || 0) > 0) {
            sess.favor--;
            if (inputFavor) inputFavor.value = sess.favor;
            state.activeSessionId = sess.id;
            saveToLocalStorage(true, true);
            updateScoreboardAndVerdict();
          }
        });
      }
      if (inputFavor) {
        inputFavor.addEventListener('change', (e) => {
          sess.favor = Math.max(0, parseInt(e.target.value) || 0);
          inputFavor.value = sess.favor;
          state.activeSessionId = sess.id;
          saveToLocalStorage(true, true);
          updateScoreboardAndVerdict();
        });
      }

      // Against
      const btnIncAgainst = card.querySelector('.btn-inc-against');
      const btnDecAgainst = card.querySelector('.btn-dec-against');
      const inputAgainst = card.querySelector('.input-val-against');
      if (btnIncAgainst) {
        btnIncAgainst.addEventListener('click', (e) => {
          e.stopPropagation();
          sess.against = (sess.against || 0) + 1;
          if (inputAgainst) inputAgainst.value = sess.against;
          state.activeSessionId = sess.id;
          saveToLocalStorage(true, true);
          updateScoreboardAndVerdict();
        });
      }
      if (btnDecAgainst) {
        btnDecAgainst.addEventListener('click', (e) => {
          e.stopPropagation();
          if ((sess.against || 0) > 0) {
            sess.against--;
            if (inputAgainst) inputAgainst.value = sess.against;
            state.activeSessionId = sess.id;
            saveToLocalStorage(true, true);
            updateScoreboardAndVerdict();
          }
        });
      }
      if (inputAgainst) {
        inputAgainst.addEventListener('change', (e) => {
          sess.against = Math.max(0, parseInt(e.target.value) || 0);
          inputAgainst.value = sess.against;
          state.activeSessionId = sess.id;
          saveToLocalStorage(true, true);
          updateScoreboardAndVerdict();
        });
      }

      // Abstain
      const btnIncAbstain = card.querySelector('.btn-inc-abstain');
      const btnDecAbstain = card.querySelector('.btn-dec-abstain');
      const inputAbstain = card.querySelector('.input-val-abstain');
      if (btnIncAbstain) {
        btnIncAbstain.addEventListener('click', (e) => {
          e.stopPropagation();
          sess.abstain = (sess.abstain || 0) + 1;
          if (inputAbstain) inputAbstain.value = sess.abstain;
          state.activeSessionId = sess.id;
          saveToLocalStorage(true, true);
          updateScoreboardAndVerdict();
        });
      }
      if (btnDecAbstain) {
        btnDecAbstain.addEventListener('click', (e) => {
          e.stopPropagation();
          if ((sess.abstain || 0) > 0) {
            sess.abstain--;
            if (inputAbstain) inputAbstain.value = sess.abstain;
            state.activeSessionId = sess.id;
            saveToLocalStorage(true, true);
            updateScoreboardAndVerdict();
          }
        });
      }
      if (inputAbstain) {
        inputAbstain.addEventListener('change', (e) => {
          sess.abstain = Math.max(0, parseInt(e.target.value) || 0);
          inputAbstain.value = sess.abstain;
          state.activeSessionId = sess.id;
          saveToLocalStorage(true, true);
          updateScoreboardAndVerdict();
        });
      }

      // Clear Session
      const btnClear = card.querySelector('.btn-clear-session');
      if (btnClear) {
        btnClear.addEventListener('click', (e) => {
          e.stopPropagation();
          sess.favor = 0;
          sess.against = 0;
          sess.abstain = 0;
          saveToLocalStorage(true, true);
          renderSessionVotesGrid();
          updateScoreboardAndVerdict();
        });
      }

      // Adopt Session
      const btnAdoptSess = card.querySelector('.btn-adopt-session');
      if (btnAdoptSess) {
        btnAdoptSess.addEventListener('click', (e) => {
          e.stopPropagation();
          adoptVotingSession(sess);
        });
      }

      card.addEventListener('click', () => {
        if (state.activeSessionId !== sess.id) {
          state.activeSessionId = sess.id;
          saveToLocalStorage(true, true);
          renderSessionVotesGrid();
          updateScoreboardAndVerdict();
        }
      });

      grid.appendChild(card);
    });
  }

  function evaluateVotePass(favorCount, againstCount, abstainCount) {
    const isSessionMode = state.votingSubtab === 'session';
    const totalVotesCast = favorCount + againstCount + abstainCount;
    if (totalVotesCast === 0) return false;

    const eligibleVoters = state.selectedCountries.filter(c => {
      if (state.voteType === 'procedural') {
        return c.attendance === 'present' || c.attendance === 'pv';
      }
      return c.powerStatus !== 'observer' && (c.attendance === 'present' || c.attendance === 'pv');
    });
    const totalPresent = eligibleVoters.length;
    const substantiveVoters = favorCount + againstCount;

    let requiredMajority = 0;
    if (state.voteThreshold === 'unsc9') {
      requiredMajority = 9;
    } else if (state.voteThreshold === 'twothirds') {
      const base = (state.voteType === 'procedural' || isSessionMode) ? totalPresent : (substantiveVoters > 0 ? substantiveVoters : totalPresent);
      requiredMajority = Math.ceil((base * 2) / 3);
    } else if (state.voteThreshold === 'consensus') {
      requiredMajority = totalPresent;
    } else {
      const base = (state.voteType === 'procedural' || isSessionMode) ? totalPresent : (substantiveVoters > 0 ? substantiveVoters : totalPresent);
      requiredMajority = Math.floor(base / 2) + 1;
    }

    if (state.voteThreshold === 'twothirds') {
      return favorCount > 0 && favorCount >= requiredMajority;
    } else if (state.voteThreshold === 'unsc9') {
      return favorCount >= 9;
    } else if (state.voteThreshold === 'consensus') {
      return againstCount === 0 && favorCount > 0;
    }
    return favorCount >= requiredMajority && favorCount > againstCount;
  }

  function getCurrentVoteCounts() {
    if (state.votingSubtab === 'session' && Array.isArray(state.sessionVotes) && state.sessionVotes.length > 0) {
      return {
        favor: state.sessionVotes.reduce((sum, s) => sum + (s.favor || 0), 0),
        against: state.sessionVotes.reduce((sum, s) => sum + (s.against || 0), 0),
        abstain: state.sessionVotes.reduce((sum, s) => sum + (s.abstain || 0), 0)
      };
    }
    return {
      favor: state.selectedCountries.filter(c => c.vote === 'favor').length,
      against: state.selectedCountries.filter(c => c.vote === 'against').length,
      abstain: state.selectedCountries.filter(c => c.vote === 'abstain').length
    };
  }

  function adoptVotingSession(sess) {
    const t = I18N[state.language] || I18N.en;
    const sessName = sess.name || `Session ${sess.id}`;
    const favor = sess.favor || 0;
    const against = sess.against || 0;
    const abstain = sess.abstain || 0;
    const isPassed = evaluateVotePass(favor, against, abstain);
    const resultLabel = state.language === 'zh' ? (isPassed ? '通過' : '未通過') : (isPassed ? 'Passed' : 'Failed');

    showModal({
      title: state.language === 'zh' ? '確認結算表決' : 'Confirm Settlement',
      message: state.language === 'zh' 
        ? `確定要結算【${sessName}】嗎？\n(贊成: ${favor}，反對: ${against}，棄權: ${abstain})\n結算結果：${resultLabel}`
        : `Settle 【${sessName}】?\n(In Favor: ${favor}, Against: ${against}, Abstain: ${abstain})\nResult: ${resultLabel}`,
      confirmText: state.language === 'zh' ? '確認結算' : 'Settle',
      cancelText: t.cancel || '取消',
      onConfirm: () => {
        if (window.logAction) {
          window.logAction(state.language === 'zh'
            ? `會期表決結算（${resultLabel}）：${sessName}（贊成 ${favor} / 反對 ${against} / 棄權 ${abstain}）`
            : `Session vote settled (${resultLabel}): ${sessName} (Favor ${favor} / Against ${against} / Abstain ${abstain})`);
        }
        clearAllSessionVotes();
        saveToLocalStorage(true, true);
        renderSessionVotesGrid();
        updateScoreboardAndVerdict();
        customAlert(
          state.language === 'zh' ? `表決${resultLabel}` : `Vote ${resultLabel}`,
          state.language === 'zh'
            ? `【${sessName}】結算結果為「${resultLabel}」！會期票數已清空。`
            : `【${sessName}】settled as ${resultLabel}! Session votes cleared.`
        );
      }
    });
  }

  function adoptCurrentVote() {
    const t = I18N[state.language] || I18N.en;
    const isMotion = state.activeVoteTarget === 'motion' || (state.motions && state.motions.length > 0 && state.votingMotion);
    const counts = getCurrentVoteCounts();
    const isPassed = evaluateVotePass(counts.favor, counts.against, counts.abstain);
    const resultLabel = state.language === 'zh' ? (isPassed ? '通過' : '未通過') : (isPassed ? 'Passed' : 'Failed');

    if (isMotion) {
      const curMot = state.votingMotion || (state.motions && state.motions[0]);
      if (curMot) {
        const targetIdx = findMotionIndex(curMot);
        const mTitle = curMot.topic ? `${formatMotionType(curMot.type)}：${curMot.topic}` : formatMotionType(curMot.type);
        clearAllSessionVotes();
        saveToLocalStorage(true, true);
        renderSessionVotesGrid();
        updateScoreboardAndVerdict();
        if (isPassed) {
          if (typeof executeMotion === 'function') {
            executeMotion(curMot, targetIdx);
          }
        } else {
          state.votingMotion = null;
          state.activeVoteTarget = 'resolution';
          state.voteTopic = '';
          if (targetIdx >= 0) {
            if (typeof removeMotion === 'function') {
              removeMotion(targetIdx);
            } else if (Array.isArray(state.motions)) {
              state.motions.splice(targetIdx, 1);
            }
          }
          saveToLocalStorage(true, true);
          renderAll();
          customAlert(
            state.language === 'zh' ? '未通過' : 'Failed',
            state.language === 'zh' ? `動議【${mTitle}】未通過。` : `Motion 【${mTitle}】 failed.`
          );
        }
        return;
      } else {
        // 若當前處於 motion 模式但已無待決動議，自動重設為一般表決並進入會期/決議案結算
        state.activeVoteTarget = 'resolution';
        state.votingMotion = null;
      }
    }

    // Substantive Resolution Vote or Session Vote
    if (state.votingSubtab === 'session') {
      const activeSess = state.sessionVotes.find(s => s.id === state.activeSessionId) || state.sessionVotes[0];
      if (activeSess) {
        adoptVotingSession(activeSess);
        return;
      }
    }

    // Resolution Vote
    const resTitle = (state.voteResolutionTitle || state.resolutionTitle) || 'Draft Resolution 1.1';
    showModal({
      title: state.language === 'zh' ? '宣布決議案結算' : 'Settle Draft Resolution',
      message: state.language === 'zh' 
        ? `確定要結算【${resTitle}】嗎？\n(贊成: ${counts.favor}，反對: ${counts.against}，棄權: ${counts.abstain})\n結算結果：${resultLabel}`
        : `Confirm settlement of 【${resTitle}】?\n(In Favor: ${counts.favor}, Against: ${counts.against}, Abstain: ${counts.abstain})\nResult: ${resultLabel}`,
      confirmText: state.language === 'zh' ? '確認結算' : 'Settle',
      cancelText: t.cancel || '取消',
      onConfirm: () => {
        state.resolutionPassed = isPassed;
        state.voteResolutionTitle = '';
        const titleInput = document.getElementById('vote-resolution-title-input');
        if (titleInput) titleInput.value = '';
        if (window.logAction) {
          window.logAction(state.language === 'zh'
            ? `決議案結算（${resultLabel}）：${resTitle}（贊成 ${counts.favor} / 反對 ${counts.against} / 棄權 ${counts.abstain}）`
            : `Resolution settled (${resultLabel}): ${resTitle}`);
        }
        // 清空所有會期票數與點名選票
        clearAllSessionVotes();
        saveToLocalStorage(true, true);
        renderResolutionVoteGrid();
        renderSessionVotesGrid();
        updateScoreboardAndVerdict();
        const verdictElem = document.getElementById('vote-verdict');
        if (verdictElem) {
          verdictElem.textContent = isPassed ? (t.passed || 'PASSED').toUpperCase() : (t.failed || 'FAILED').toUpperCase();
          verdictElem.className = isPassed
            ? 'text-xs sm:text-sm font-black tracking-wide text-emerald-600'
            : 'text-xs sm:text-sm font-black tracking-wide text-rose-600';
        }
        customAlert(
          resultLabel,
          ''
        );
      }
    });
  }

  // Expose to window for global event handlers
  window.adoptCurrentVote = adoptCurrentVote;
  window.adoptVotingSession = adoptVotingSession;
