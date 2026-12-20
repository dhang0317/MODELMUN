  function renderMotionsView() {
    const t = I18N[state.language] || I18N.en;
    state.motions.sort((a, b) => {
      if (b.precedence !== a.precedence) return b.precedence - a.precedence;
      return (b.totalMins || 0) - (a.totalMins || 0);
    });

    const heroCard = document.getElementById('hero-motion-card');
    const listContainer = document.getElementById('list-motions');
    listContainer.innerHTML = '';

    if (state.motions.length === 0) {
      heroCard.classList.add('hidden');
      listContainer.innerHTML = '';
      return;
    }

    function formatMotionDetails(m) {
      const fmtSecs = (sec) => {
        const mins = Math.floor(sec / 60);
        const remSec = sec % 60;
        if (mins > 0 && remSec > 0) return `${mins}m ${remSec}s`;
        if (mins > 0) return `${mins}m`;
        return `${remSec}s`;
      };

      if (m.type === 'gsl') {
        const s = m.speakerSecs || 60;
        if (state.language === 'zh') return `發言時間：${fmtSecs(s)}`;
        return `Speaking Time: ${fmtSecs(s)}`;
      }
      if (!m.totalMins && !m.totalSecs) return t.proceduralAction || 'Procedural Action';
      const totalSec = m.totalSecs || ((m.totalMins || 10) * 60);

      if (m.type === 'mod') {
        const spkSec = m.speakerSecs || 60;
        if (state.language === 'zh') {
          return `總時間：${fmtSecs(totalSec)} • 個別：${fmtSecs(spkSec)}`;
        }
        return `Duration: ${fmtSecs(totalSec)} • Individual: ${fmtSecs(spkSec)}`;
      } else if (m.type === 'singlespeaker' || m.type === 'amendment' || m.type === 'intro_amendment') {
        const s = (m.type === 'amendment' || m.type === 'intro_amendment') ? (m.speakerSecs || 60) : totalSec;
        if (state.language === 'zh') return `發言時間：${fmtSecs(s)}`;
        if (state.language === 'fr') return `Temps de parole : ${fmtSecs(s)}`;
        return `Speaking Time: ${fmtSecs(s)}`;
      } else if (m.type === 'suspend') {
        if (state.language === 'zh') return `暫停時間：${fmtSecs(totalSec)}`;
        if (state.language === 'fr') return `Durée de la suspension : ${fmtSecs(totalSec)}`;
        return `Suspension Duration: ${fmtSecs(totalSec)}`;
      } else if (m.type === 'adjourn_session') {
        return t.motionAdjournSession;
      } else if (m.type === 'adjourn_day' || m.type === 'adjourn') {
        return t.motionAdjournDay;
      } else {
        // unmod or others
        if (state.language === 'zh') return `磋商時長：${fmtSecs(totalSec)}`;
        if (state.language === 'fr') return `Durée du caucus : ${fmtSecs(totalSec)}`;
        return `Duration: ${fmtSecs(totalSec)}`;
      }
    }

    heroCard.classList.remove('hidden');
    const top = state.motions[0];
    const topRule = (typeof MOTION_RULES !== 'undefined' && MOTION_RULES[top.type]) ? MOTION_RULES[top.type] : { requiresVote: false, threshold: 'simple', voteType: 'procedural', canSecond: true };

    const getMotionDisplayTopic = (m) => {
      if (m.topic && m.topic.trim()) return m.topic.trim();
      if (m.type === 'mod') return t.generalDiscussion || '一般議題磋商';
      return '';
    };

    const topDisplayTopic = getMotionDisplayTopic(top);
    document.getElementById('hero-motion-type').textContent = formatMotionType(top.type);
    document.getElementById('hero-motion-proposer').textContent = top.proposer;
    const heroTopicEl = document.getElementById('hero-motion-topic');
    if (heroTopicEl) {
      if (topDisplayTopic) {
        heroTopicEl.textContent = topDisplayTopic;
        heroTopicEl.classList.remove('hidden');
      } else {
        heroTopicEl.textContent = '';
        heroTopicEl.classList.add('hidden');
      }
    }
    document.getElementById('hero-motion-details').textContent = formatMotionDetails(top);
    const topCountry = state.selectedCountries.find(c => getCountryDisplayName(c) === top.proposer);
    const topFlagEl = document.getElementById('hero-motion-flag');
    if (topFlagEl) topFlagEl.src = getFlagUrl(topCountry);

    // Rule tag on Hero Card
    const ruleTag = document.getElementById('hero-motion-rule-tag');
    if (ruleTag && false) {
      if (topRule.requiresVote) {
        ruleTag.className = 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-rose-500/40 bg-rose-500/10 text-rose-500';
        ruleTag.textContent = t.ruleTwoThirdsMandatory || 'Mandatory 2/3 Procedural Vote';
      } else {
        ruleTag.className = 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-500';
        ruleTag.textContent = t.ruleSecondOrVote || 'Second / Procedural Vote';
      }
    }

    // Hero buttons setup
    const btnHeroSecond = document.getElementById('btn-hero-motion-second');
    const btnHeroVote = document.getElementById('btn-hero-motion-vote');
    const btnHeroSecondText = document.getElementById('hero-motion-second-text');

    if (btnHeroSecond) {
      if (topRule.requiresVote) {
        // Motions that MUST vote (e.g. Previous Question / Closure) cannot be informally seconded
        btnHeroSecond.classList.add('hidden');
      } else {
        btnHeroSecond.classList.remove('hidden');
        if (btnHeroSecondText) btnHeroSecondText.textContent = t.passed || '通過';
      }
    }

    if (state.motions.length > 1) {
      for (let i = 1; i < state.motions.length; i++) {
        const m = state.motions[i];
        const mRule = (typeof MOTION_RULES !== 'undefined' && MOTION_RULES[m.type]) ? MOTION_RULES[m.type] : { requiresVote: false, threshold: 'simple', voteType: 'procedural', canSecond: true };
        const row = document.createElement('div');
        row.className = 'p-3.5 bg-surface-secondary border border-subtle hover:border-strong rounded-xl flex items-center justify-between gap-3 transition flex-wrap sm:flex-nowrap';
        const motionTimeLabel = formatMotionDetails(m);
        const proposerCountry = state.selectedCountries.find(c => getCountryDisplayName(c) === m.proposer);
        const flagUrl = getFlagUrl(proposerCountry);

        const ruleBadgeHtml = mRule.requiresVote
          ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-500">${t.ruleTwoThirdsMandatory || '2/3 強制表決'}</span>`
          : `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-500">${t.ruleSecondOrVote || '附議/表決'}</span>`;

        const rowTopic = getMotionDisplayTopic(m);
        row.innerHTML = `
          <div class="flex items-center space-x-3 min-w-0 flex-1">
            <img src="${flagUrl}" class="w-6 h-4 object-cover rounded shadow-sm flex-shrink-0 border border-subtle" onerror="this.src='https://flagcdn.com/w80/un.png'">
            <div class="min-w-0">
              <div class="flex items-center space-x-2 flex-wrap">
                <span class="text-xs font-medium text-content-primary">${formatMotionType(m.type)}</span>
                <span class="text-content-muted text-xs">•</span>
                <span class="text-xs font-medium text-content-secondary truncate">${escapeHtml(m.proposer)}</span>
              </div>
              ${rowTopic ? `<div class="text-sm font-medium text-content-primary truncate mt-0.5">${escapeHtml(rowTopic)}</div>` : ''}
              <div class="text-[11px] text-content-muted mt-0.5 flex items-center space-x-1">
                <span>${motionTimeLabel}</span>
              </div>
            </div>
          </div>
          <div class="flex items-center space-x-2 flex-shrink-0">
            <button class="btn-vote-motion-fail px-3 py-1.5 rounded-xl text-xs font-medium border border-subtle bg-transparent transition cursor-pointer">
              ${t.fail || '否決'}
            </button>
            <button class="btn-vote-motion-vote px-3 py-1.5 rounded-xl text-xs font-medium border border-subtle bg-transparent transition cursor-pointer">
              ${t.putToVote || '交付表決'}
            </button>
            ${!mRule.requiresVote ? `
              <button class="btn-vote-motion-pass px-3 py-1.5 rounded-xl text-xs font-medium border border-subtle bg-transparent transition cursor-pointer">
                ${t.passSecond || '附議通過'}
              </button>
            ` : ''}
          </div>
        `;

        if (!mRule.requiresVote) {
          const passBtn = row.querySelector('.btn-vote-motion-pass');
          if (passBtn) passBtn.addEventListener('click', () => executeMotion(m, i));
        }
        row.querySelector('.btn-vote-motion-vote').addEventListener('click', () => sendMotionToVotingTab(m, i));
        row.querySelector('.btn-vote-motion-fail').addEventListener('click', () => removeMotion(i));
        listContainer.appendChild(row);
      }
    } else {
      listContainer.innerHTML = '';
    }
  }

  function sendMotionToVotingTab(motion, index) {
    if (!ensureRollCallDone()) return;
    state.activeVoteTarget = 'motion';
    state.votingMotion = { ...motion, originalIndex: index };
    state.voteType = 'procedural';
    const rule = (typeof MOTION_RULES !== 'undefined' && MOTION_RULES[motion.type]) ? MOTION_RULES[motion.type] : { threshold: 'simple' };
    state.voteThreshold = rule.threshold || 'simple';
    
    // Clear previous roll call votes to ready a fresh procedural ballot
    state.selectedCountries.forEach(c => {
      c.vote = 'none';
      c.hasRights = false;
    });
    state.voteStage = 'r1';
    state.activeVoterIndex = 0;

    // All motions jump to session voting by default
    state.votingSubtab = 'session';

    // Ensure sessionVotes exists and active session note is populated with motion info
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
    if (!state.activeSessionId) {
      state.activeSessionId = 1;
    }
    // 自動清空所有會期票數，開啟新投票無需手動按清空
    if (Array.isArray(state.sessionVotes)) {
      state.sessionVotes.forEach(s => {
        s.favor = 0;
        s.against = 0;
        s.abstain = 0;
        s.status = '';
      });
    }
    const currentSess = state.sessionVotes.find(s => s.id === state.activeSessionId) || state.sessionVotes[0];
    const motionName = formatMotionType(motion.type);
    if (currentSess) {
      currentSess.note = `${motionName} (${motion.proposer})`;
    }

    // Auto-populate current vote topic from the motion
    if (typeof getMotionAutoTopicText === 'function') {
      state.voteTopic = getMotionAutoTopicText(motion);
    } else {
      state.voteTopic = motion.topic ? `${motionName}：${motion.topic}` : `${motionName} (${motion.proposer})`;
    }

    saveToLocalStorage(true, true);
    switchTab('vote');
  }

  function getMotionAutoTopicText(m) {
    if (!m) return '';
    const mName = formatMotionType(m.type);
    let details = '';
    if (m.type === 'mod') {
      details = `${m.totalMins || 10}m / ${m.speakerSecs || 60}s`;
    } else if (m.type === 'unmod') {
      details = `${m.totalMins || 10}m`;
    } else if (m.type === 'suspend') {
      details = m.totalMins > 0 ? `${m.totalMins}m` : '';
    } else if (m.type === 'gsl') {
      details = `${m.speakerSecs || 60}s`;
    }

    const topicPart = m.topic ? m.topic.trim() : '';
    const proposerPart = m.proposer ? `(${m.proposer})` : '';

    if (topicPart) {
      return details ? `${mName}：${topicPart} [${details}] ${proposerPart}`.trim() : `${mName}：${topicPart} ${proposerPart}`.trim();
    }
    return details ? `${mName} [${details}] ${proposerPart}`.trim() : `${mName} ${proposerPart}`.trim();
  }

  function formatMotionType(type) {
    const t = I18N[state.language] || I18N.en;
    if (state.language === 'zh') {
      switch (type) {
        case 'previous_question': return '結束辯論動議 / 提請表決 (Previous Question)';
        case 'close': return '結束辯論動議 (Closure of Debate)';
        case 'unmod': return '非主持磋商 (Unmod)';
        case 'mod': return '主持磋商 (Mod)';
        case 'singlespeaker': return '介紹決議案草案';
        case 'amendment': return '介紹條款';
        case 'intro_amendment': return '介紹修正案';
        case 'gsl': return '常設發言名單';
        case 'suspend': return '休會';
        case 'adjourn_session': return t.motionAdjournSession;
        case 'adjourn_day': return '休會動議 - 本日結束 (Adjournment for the Day)';
        case 'adjourn': return '全會結束';
        default: return type;
      }
    }
    if (state.language === 'fr') {
      switch (type) {
        case 'previous_question': return "Motion d'ajournement du débat (Previous Question)";
        case 'close': return 'Clôture du Débat (Closure of Debate)';
        case 'unmod': return 'Caucus Non-Modéré';
        case 'mod': return 'Caucus Modéré';
        case 'singlespeaker': return 'Présentation du Projet de Résolution';
        case 'amendment': return 'Présentation des Amendements';
        case 'gsl': return "Liste Générale des Orateurs";
        case 'suspend': return 'Suspension de la séance';
        case 'adjourn_session': return t.motionAdjournSession;
        case 'adjourn_day': return 'Ajournement pour la journée';
        case 'adjourn': return 'Ajournement de la séance';
        default: return type;
      }
    }
    switch (type) {
      case 'previous_question': return 'Motion to the Previous Question (Closure of Debate)';
      case 'close': return 'Closure of Debate';
      case 'unmod': return 'Unmoderated Caucus';
      case 'mod': return 'Moderated Caucus';
      case 'singlespeaker': return 'Introduce Draft Resolution';
      case 'amendment': return 'Introduce Clause';
      case 'gsl': return "General Speakers' List";
      case 'suspend': return 'Suspension of Meeting';
      case 'adjourn_session': return t.motionAdjournSession;
      case 'adjourn_day': return 'Adjournment for the Day';
      case 'adjourn': return 'Adjournment of Meeting';
      default: return type;
    }
  }

  function executeMotion(motion, index) {
    if (!ensureRollCallDone()) return;

    // 只要結算動議投票，優先清空所有會期票數與點名選票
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
        s.note = '';
      });
    }
    state.votingMotion = null;
    if (typeof renderSessionVotesGrid === 'function') renderSessionVotesGrid();
    if (typeof updateScoreboardAndVerdict === 'function') updateScoreboardAndVerdict();
    saveToLocalStorage(true, true);

    // Remove the motion from floor first (prefer matching by id to avoid stale index)
    let removeIdx = (motion && motion.id != null)
      ? state.motions.findIndex(m => m.id === motion.id)
      : -1;
    if (removeIdx === -1 && typeof index === 'number' && index >= 0 && index < state.motions.length) {
      removeIdx = index;
    }
    if (removeIdx >= 0) {
      state.motions.splice(removeIdx, 1);
      saveToLocalStorage();
    }
    const proposerCountry = motion.proposer
      ? state.selectedCountries.find(c => getCountryDisplayName(c) === motion.proposer)
      : null;

    if (motion.type === 'mod') {
      pauseModTimer();
      const totalSecs = motion.totalSecs || (parseInt(motion.totalMins, 10) || 10) * 60;
      const speakerSecs = parseInt(motion.speakerSecs, 10) || 60;
      state.modTopic = motion.topic || '';
      state.modTotalMins = Math.round(totalSecs / 60) || 1;
      state.modTotalSecsRemaining = totalSecs;
      state.modSpeakerSecs = speakerSecs;
      state.modSpeakerSecsRemaining = speakerSecs;
      state.modQueue = [];
      state.currentModSpeaker = proposerCountry || null;
      state.speakingSubtab = 'mod';
      switchTab('gsl');
    } else if (motion.type === 'gsl') {
      const secs = parseInt(motion.speakerSecs, 10) || 90;
      state.gslDefaultTime = secs;
      state.gslRemainingTime = secs;
      if (proposerCountry) {
        state.gslQueue = (state.gslQueue || []).filter(c => c !== proposerCountry && c.id !== proposerCountry.id);
        state.currentGslSpeaker = proposerCountry;
      }
      state.speakingSubtab = 'gsl';
      switchTab('gsl');
    } else if (motion.type === 'unmod') {
      pauseUnmodTimer();
      const totalSecs = motion.totalSecs || (parseInt(motion.totalMins, 10) || 10) * 60;
      state.unmodTotalSecs = totalSecs;
      state.unmodSecsRemaining = totalSecs;
      switchTab('unmod');
    } else if (motion.type === 'singlespeaker') {
      pauseSingleTimer('intro');
      const durationSecs = motion.totalSecs || ((parseInt(motion.totalMins, 10) || 1) * 60);
      state.singleDefaultTime = durationSecs;
      state.singleTimeRemaining = durationSecs;
      state.singleMotionType = motion.type;
      state.singleMotionTitle = formatMotionType(motion.type);
      
      // Match the proposer country to state.singleSpeaker
      if (motion.proposer) {
        const found = state.selectedCountries.find(c => getCountryDisplayName(c) === motion.proposer);
        if (found) {
          state.singleSpeaker = found;
        }
      }
      if (motion.topic) {
        state.singleTopic = motion.topic;
        state.voteResolutionTitle = motion.topic;
      }
      state.speakingSubtab = 'intro';
      switchTab('gsl');
    } else if (motion.type === 'amendment' || motion.type === 'intro_amendment') {
      pauseSingleTimer('amendment');
      const durationSecs = parseInt(motion.speakerSecs, 10) || 60;
      state.amendmentDefaultTime = durationSecs;
      state.amendmentTimeRemaining = durationSecs;
      if (motion.proposer) {
        const found = state.selectedCountries.find(c => getCountryDisplayName(c) === motion.proposer);
        if (found) {
          state.amendmentSpeaker = found;
        }
      }
      if (motion.topic) {
        state.amendmentTopic = motion.topic;
      }
      state.speakingSubtab = 'amendment';
      switchTab('gsl');
    } else if (motion.type === 'suspend') {
      const totalMins = parseInt(motion.totalMins, 10) || 0;
      const t = I18N[state.language] || I18N.en;
      openRecessScreen(totalMins, motion.topic || '暫停會議', 'suspend');
      renderAll();
    } else if (motion.type === 'adjourn_day') {
      const t = I18N[state.language] || I18N.en;
      openRecessScreen(0, motion.topic || t.motionAdjournDay, 'adjourn_day');
      renderAll();
    } else if (motion.type === 'adjourn_session') {
      const t = I18N[state.language] || I18N.en;
      openRecessScreen(0, motion.topic || t.motionAdjournSession, 'adjourn_session');
      renderAll();
    } else if (motion.type === 'adjourn') {
      const t = I18N[state.language] || I18N.en;
      openRecessScreen(0, motion.topic || t.motionAdjournMeeting, 'adjourn_day');
      renderAll();
    } else if (motion.type === 'close' || motion.type === 'previous_question') {
      const t = I18N[state.language] || I18N.en;
      state.activeVoteTarget = 'resolution';
      state.votingMotion = null;
      state.voteType = 'substantive';
      state.voteThreshold = state.settings?.rules?.defaultVoteThreshold || 'simple';
      // Auto-populate current vote topic with DR topic if motion specified one, or default
      if (motion.topic && motion.topic.trim()) {
        state.voteTopic = motion.topic.trim();
        state.voteResolutionTitle = motion.topic.trim();
      } else {
        state.voteTopic = state.language === 'zh' ? '決議案實質表決' : 'Substantive Vote on Draft Resolution';
      }
      // Clear votes for a fresh substantive resolution ballot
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
          s.note = '';
        });
      }
      switchTab('vote');
      setTimeout(() => {
        const titleInput = document.getElementById('vote-resolution-title-input');
        if (titleInput) {
          titleInput.focus();
          titleInput.select();
        }
      }, 150);
    }
    saveToLocalStorage(true, true);
    renderAll();
  }

  function openRecessScreen(totalMins, title, mode = 'suspend') {
    const modal = document.getElementById('modal-recess');
    if (!modal) return;
    const t = I18N[state.language] || I18N.en;

    state.recessSecsRemaining = (parseInt(totalMins, 10) || 0) * 60;
    state.recessRunning = false;
    state.recessModalOpen = true;
    state.recessTitle = title || '';
    state.recessMode = mode || 'suspend';
    clearInterval(state.recessTimerInterval);

    const titleEl = document.getElementById('recess-title');
    if (titleEl) titleEl.textContent = title || t.recessDefaultTitle || 'Recess';

    updateRecessDisplay();
    modal.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  function updateRecessDisplay() {
    const t = I18N[state.language] || I18N.en;
    formatTimerDisplay('recess-timer-display', state.recessSecsRemaining);
    const reconveneEl = document.getElementById('recess-reconvene-time');
    if (reconveneEl) {
      const targetTime = new Date(Date.now() + state.recessSecsRemaining * 1000);
      const hours = String(targetTime.getHours()).padStart(2, '0');
      const mins = String(targetTime.getMinutes()).padStart(2, '0');
      reconveneEl.textContent = `${t.recessReconvenePrefix}${hours}:${mins}`;
    }
  }

  function toggleRecessTimer() {
    const t = I18N[state.language] || I18N.en;
    const toggleBtnLabel = document.getElementById('recess-toggle-label');
    if (state.recessRunning) {
      state.recessRunning = false;
      clearInterval(state.recessTimerInterval);
      if (toggleBtnLabel) toggleBtnLabel.textContent = t.recessResumeTimer;
    } else {
      state.recessRunning = true;
      if (toggleBtnLabel) toggleBtnLabel.textContent = t.recessPauseTimer;
      clearInterval(state.recessTimerInterval);
      state.recessTimerInterval = setInterval(() => {
        if (state.recessSecsRemaining > 0) {
          state.recessSecsRemaining--;
          saveToLocalStorage(true, true);
          updateRecessDisplay();
        } else {
          state.recessRunning = false;
          clearInterval(state.recessTimerInterval);
          saveToLocalStorage(true, true);
          if (toggleBtnLabel) toggleBtnLabel.textContent = t.recessTimeExpired;
        }
      }, 1000);
    }
  }

  function closeRecessScreen() {
    const t = I18N[state.language] || I18N.en;
    state.recessRunning = false;
    state.recessModalOpen = false;
    clearInterval(state.recessTimerInterval);
    const modal = document.getElementById('modal-recess');
    if (modal) modal.classList.add('hidden');
    saveToLocalStorage(true, true);
    showToast(t.sessionReconvenedToast, 'success');
  }

  function removeMotion(index) {
    state.motions.splice(index, 1);
    if (Array.isArray(state.sessionVotes)) {
      state.sessionVotes.forEach(s => {
        s.favor = 0;
        s.against = 0;
        s.abstain = 0;
        s.status = '';
      });
    }
    state.selectedCountries.forEach(c => {
      c.vote = 'none';
      c.hasRights = false;
    });
    saveToLocalStorage(true, true);
    renderAll();
  }

  // --- VOTING & ROLL CALL VIEW ---