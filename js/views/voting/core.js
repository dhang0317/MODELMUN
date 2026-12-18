  let lastAutoConcludedRes = null;

  // Check if roll call voting for a motion has finished, determine pass/fail, and auto-navigate
  function clearAllSessionVotes() {
    lastAutoConcludedRes = null;
    if (Array.isArray(state.sessionVotes)) {
      state.sessionVotes.forEach(s => {
        s.favor = 0;
        s.against = 0;
        s.abstain = 0;
        s.status = '';
        s.note = '';
      });
    }
    state.selectedCountries.forEach(c => {
      c.vote = 'none';
      c.hasRights = false;
    });
    state.voteStage = 'r1';
    state.activeVoterIndex = 0;
  }
  window.clearAllSessionVotes = clearAllSessionVotes;

  function findMotionIndex(motion) {
    if (!motion || !Array.isArray(state.motions)) return -1;
    if (motion.id != null) {
      const byId = state.motions.findIndex(m => m.id === motion.id);
      if (byId !== -1) return byId;
    }
    if (typeof motion.originalIndex === 'number' && motion.originalIndex >= 0 && motion.originalIndex < state.motions.length) {
      return motion.originalIndex;
    }
    return -1;
  }

  function checkMotionVotingAutoFinish(eligibleVoters, favorCount, againstCount, remainingToVote, requiredMajority) {
    if (state.activeVoteTarget !== 'motion' || state.currentTab !== 'vote') return;
    const curMot = state.votingMotion || (state.motions && state.motions[0]);
    if (!curMot) return;

    // Only auto finish if all eligible voters have cast their votes
    if (remainingToVote > 0 || eligibleVoters.length === 0) return;

    const t = I18N[state.language] || I18N.en;
    let isPassed = false;

    if (state.voteThreshold === 'twothirds') {
      isPassed = (favorCount > 0 && favorCount >= requiredMajority);
    } else {
      isPassed = (favorCount >= requiredMajority && favorCount > againstCount);
    }

    const motName = formatMotionType(curMot.type);
    const motProposer = curMot.proposer || '';
    const targetIdx = findMotionIndex(curMot);

    // Prevent re-triggering during transition
    state.activeVoteTarget = 'resolution';
    state.votingMotion = null;

    if (isPassed) {
      if (typeof showToast === 'function' && curMot && curMot.type !== 'close' && curMot.type !== 'previous_question') {
        const passMsg = state.language === 'zh'
          ? `動議【${motName}】(${motProposer}) 表決通過！`
          : `Motion "${motName}" passed!`;
        showToast(passMsg, 'success', 3500);
      }
      setTimeout(() => {
        executeMotion(curMot, targetIdx);
      }, 500);
    } else {
      if (typeof showToast === 'function') {
        const failMsg = state.language === 'zh'
          ? `動議【${motName}】(${motProposer}) 表決未獲通過（否決）。`
          : `Motion "${motName}" failed.`;
        showToast(failMsg, 'error', 3500);
      }
      setTimeout(() => {
        state.selectedCountries.forEach(c => { c.vote = 'none'; c.hasRights = false; });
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
        const liveIdx = findMotionIndex(curMot);
        if (liveIdx >= 0) {
          if (typeof removeMotion === 'function') {
            removeMotion(liveIdx);
          } else if (state.motions) {
            state.motions.splice(liveIdx, 1);
          }
        }
        switchTab('motions');
      }, 700);
    }
  }

  // Check if roll call voting for a substantive draft resolution has finished, determine pass/fail, and auto-conclude
  function checkResolutionVotingAutoFinish(eligibleVoters, favorCount, againstCount, requiredMajority) {
    if (state.activeVoteTarget === 'motion' || state.currentTab !== 'vote') return;
    const resTitle = (state.voteResolutionTitle || state.resolutionTitle) || 'Draft Resolution 1.1';
    const totalVotesKey = `${resTitle}_${favorCount}_${againstCount}_${eligibleVoters.length}`;
    if (lastAutoConcludedRes === totalVotesKey) return;
    lastAutoConcludedRes = totalVotesKey;

    const t = I18N[state.language] || I18N.en;
    let isPassed = false;

    if (state.voteThreshold === 'consensus') {
      isPassed = (againstCount === 0 && favorCount > 0);
    } else if (state.voteThreshold === 'unsc9') {
      isPassed = (favorCount >= 9);
    } else if (state.voteThreshold === 'twothirds') {
      isPassed = (favorCount > 0 && favorCount >= requiredMajority);
    } else {
      isPassed = (favorCount >= requiredMajority && favorCount > againstCount);
    }

    state.resolutionPassed = isPassed;
    const verdictElem = document.getElementById('vote-verdict');
    if (verdictElem) {
      if (isPassed) {
        verdictElem.textContent = (t.passed || 'PASSED').toUpperCase();
        verdictElem.className = 'text-xs sm:text-sm font-black tracking-wide text-emerald-600';
      } else {
        verdictElem.textContent = (t.failed || 'FAILED').toUpperCase();
        verdictElem.className = 'text-xs sm:text-sm font-black tracking-wide text-rose-600';
      }
    }
    // 結算投票時同步清空所有會期票數
    if (Array.isArray(state.sessionVotes)) {
      state.sessionVotes.forEach(s => {
        s.favor = 0;
        s.against = 0;
        s.abstain = 0;
        s.status = '';
        s.note = '';
      });
    }
    saveToLocalStorage(true, true);
    renderSessionVotesGrid();

    if (isPassed) {
      if (typeof customAlert === 'function') {
        customAlert(
          state.language === 'zh' ? '通過' : 'Passed',
          '',
          () => {
            clearAllSessionVotes();
            saveToLocalStorage(true, true);
            renderResolutionVoteGrid();
            renderSessionVotesGrid();
            updateScoreboardAndVerdict();
          }
        );
      }
    } else {
      if (typeof customAlert === 'function') {
        customAlert(
          state.language === 'zh' ? '未通過' : 'Failed',
          '',
          () => {
            clearAllSessionVotes();
            saveToLocalStorage(true, true);
            renderResolutionVoteGrid();
            renderSessionVotesGrid();
            updateScoreboardAndVerdict();
          }
        );
      }
    }
  }

  function updateActiveVoterCard() {
    const t = I18N[state.language] || I18N.en;
    const eligibleVoters = (state.selectedCountries || []).filter(c => {
      if (state.voteType === 'procedural') {
        return c.attendance === 'present' || c.attendance === 'pv';
      }
      return c.powerStatus !== 'observer' && (c.attendance === 'present' || c.attendance === 'pv');
    });
    let pool = eligibleVoters;
    if (state.voteStage === 'r2') {
      pool = eligibleVoters.filter(c => c.vote === 'pass');
    }
    if (typeof state.activeVoterIndex !== 'number' || state.activeVoterIndex < 0) {
      state.activeVoterIndex = 0;
    }
    if (pool.length > 0 && state.activeVoterIndex > pool.length) {
      state.activeVoterIndex = pool.length;
    }
    const isCompleted = pool.length > 0 && state.activeVoterIndex >= pool.length;
    const currentVoter = (!isCompleted && pool.length > 0) ? (pool[state.activeVoterIndex] || null) : null;
    const flagEl = document.getElementById('active-voter-flag');
    const nameEl = document.getElementById('active-voter-name');
    const statusEl = document.getElementById('active-voter-status');

    if (currentVoter) {
      if (flagEl) {
        flagEl.src = getFlagUrl(currentVoter);
        flagEl.style.display = '';
        flagEl.classList.remove('hidden');
      }
      if (nameEl) nameEl.textContent = getCountryDisplayName(currentVoter);
      if (statusEl) {
        let voteDisplayName = '';
        if (currentVoter.vote === 'favor') voteDisplayName = t.yes || '贊成';
        else if (currentVoter.vote === 'against') voteDisplayName = t.no || '反對';
        else if (currentVoter.vote === 'abstain') voteDisplayName = t.abs || '棄權';
        else if (currentVoter.vote === 'pass') voteDisplayName = t.pass || 'Pass';

        const voteTxt = currentVoter.vote && currentVoter.vote !== 'none'
          ? `${t.voting || 'Vote'}: ${voteDisplayName}${currentVoter.hasRights ? ' ' + (t.withRightsTag || '(+Rights)') : ''}`
          : (currentVoter.attendance === 'pv' ? (t.pv || '出席且投票') : (t.present || '出席'));
        statusEl.textContent = voteTxt;
      }
    } else {
      if (flagEl) {
        flagEl.src = '';
        flagEl.style.display = 'none';
        flagEl.classList.add('hidden');
      }
      if (nameEl) nameEl.textContent = pool.length === 0 && state.voteStage === 'r2' ? (t.noPassInRound1Short || 'No delegates passed in Round 1') : (t.votingComplete || '表決完成');
      if (statusEl) statusEl.textContent = '';
    }

    const actionsEl = document.getElementById('active-voter-actions');
    if (actionsEl) {
      actionsEl.classList.toggle('hidden', !currentVoter);
    }

    const btnAbstainCard = document.getElementById('btn-cast-abstain');
    if (btnAbstainCard) {
      const isPvVoter = !!(currentVoter && currentVoter.attendance === 'pv');
      btnAbstainCard.disabled = !currentVoter || isPvVoter;
      btnAbstainCard.style.opacity = (!currentVoter || isPvVoter) ? '0.35' : '1';
      btnAbstainCard.style.pointerEvents = (!currentVoter || isPvVoter) ? 'none' : '';
    }
  }

  function renderVotingView() {
    // Always render roll call grid so it's ready when viewing rollcall
    renderRollCallGrid();
    // Always update active voter card (flag + country name)
    try {
      updateActiveVoterCard();
    } catch (err) {
      console.error('updateActiveVoterCard error:', err);
    }
    // Always render resolution vote grid so active voter card is never stuck on static placeholder
    try {
      renderResolutionVoteGrid();
    } catch (err) {
      console.error('renderResolutionVoteGrid error:', err);
    }
  }

