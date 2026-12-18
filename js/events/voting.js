  function setupVotingEvents() {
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

  }
