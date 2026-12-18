  function renderResolutionVoteGrid() {
    try { updateActiveVoterCard(); } catch (e) {}
    const btnR1 = document.getElementById('vote-stage-r1');
    const btnR2 = document.getElementById('vote-stage-r2');
    const btnRights = document.getElementById('vote-stage-rights');
    const pRights = document.getElementById('panel-rights-speeches');
    const pBallots = document.getElementById('panel-ballots-container');
    const pActiveCard = document.getElementById('panel-active-voter-card');
    const pSession = document.getElementById('panel-session-votes-container');
    const detailsCard = document.getElementById('card-voting-details');
    const btnSubtabRollcall = document.getElementById('btn-voting-subtab-rollcall');
    const btnSubtabSession = document.getElementById('btn-voting-subtab-session');
    const topSessionControls = document.getElementById('vote-session-top-controls');
    const voteStagesGroup = document.getElementById('vote-stages-group');

    // Check if motion vote is active
    const isMotionVote = state.activeVoteTarget === 'motion';
    const curMotion = isMotionVote ? (state.votingMotion || (state.motions && state.motions[0])) : null;
    const motionType = curMotion ? curMotion.type : null;
    const isSessionAllowed = true;

    // Auto-populate Vote Topic from current motion if in motion vote mode and topic is empty
    if (isMotionVote && curMotion && !state.voteTopic && typeof getMotionAutoTopicText === 'function') {
      state.voteTopic = getMotionAutoTopicText(curMotion);
    }

    // Sync Vote Topic input
    const inputVoteTopic = document.getElementById('input-vote-topic');
    if (inputVoteTopic && document.activeElement !== inputVoteTopic) {
      inputVoteTopic.value = state.voteTopic || '';
    }

    // Default votingSubtab is session if voting for motion, otherwise rollcall
    if (!state.votingSubtab || state.votingSubtab === 'ballots') {
      state.votingSubtab = isMotionVote ? 'session' : 'rollcall';
    }

    const isRollcall = state.votingSubtab === 'rollcall';
    const isSession = state.votingSubtab === 'session';

    // Update Subtab button styling
    const isLightMode = document.body && document.body.classList.contains('light-mode');
    if (btnSubtabRollcall) {
      btnSubtabRollcall.className = `px-3 py-1.5 rounded-xl text-xs transition cursor-pointer ${
        isRollcall ? 'active font-bold' : ''
      }`;
      if (isRollcall) {
        btnSubtabRollcall.style.setProperty('background-color', '#B5C99A', 'important');
        btnSubtabRollcall.style.setProperty('color', '#1F2A14', 'important');
        btnSubtabRollcall.style.setProperty('border', 'none', 'important');
      } else {
        btnSubtabRollcall.style.setProperty('background-color', 'transparent', 'important');
        btnSubtabRollcall.style.setProperty('color', '#3E2723', 'important');
        btnSubtabRollcall.style.setProperty('border', 'none', 'important');
      }
    }
    if (btnSubtabSession) {
      btnSubtabSession.disabled = false;
      btnSubtabSession.style.opacity = '1';
      btnSubtabSession.style.cursor = 'pointer';
      btnSubtabSession.title = '';
      btnSubtabSession.className = `px-3 py-1.5 rounded-xl text-xs transition cursor-pointer ${
        isSession ? 'active font-bold' : ''
      }`;
      if (isSession) {
        btnSubtabSession.style.setProperty('background-color', '#B5C99A', 'important');
        btnSubtabSession.style.setProperty('color', '#1F2A14', 'important');
        btnSubtabSession.style.setProperty('border', 'none', 'important');
      } else {
        btnSubtabSession.style.setProperty('background-color', 'transparent', 'important');
        btnSubtabSession.style.setProperty('color', '#3E2723', 'important');
        btnSubtabSession.style.setProperty('border', 'none', 'important');
      }
    }

    // Toggle top controls based on subtab
    if (topSessionControls) {
      topSessionControls.classList.toggle('hidden', !isSession);
    }
    if (voteStagesGroup) {
      voteStagesGroup.classList.add('hidden');
    }

    // If Session Subtab is active: handle details card and visibility
    const hintBanner = document.getElementById('motion-session-hint-banner');
    const scoreboard = document.getElementById('voting-scoreboard');

    if (state.votingSubtab === 'session') {
      if (pBallots) pBallots.classList.add('hidden');
      if (pActiveCard) pActiveCard.classList.add('hidden');
      if (pRights) pRights.classList.add('hidden');
      if (pSession) pSession.classList.remove('hidden');

      // Keep detailsCard visible in Session mode so users can view statistics
      if (detailsCard) detailsCard.classList.remove('hidden');
      if (scoreboard && state.showResults) {
        scoreboard.style.display = '';
        scoreboard.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
      }
      if (hintBanner) {
        if (isMotionVote) {
          hintBanner.classList.remove('hidden');
          const hintText = document.getElementById('motion-session-hint-text');
          if (hintText) {
            const m = state.votingMotion || (state.motions && state.motions[0]);
            if (state.language === 'zh') {
              hintText.textContent = m ? `正在進行動議會期快速表決：${formatMotionType(m.type)} (${m.proposer})` : '正在進行動議會期快速表決';
            } else {
              hintText.textContent = m ? `Quick Session Vote in Progress: ${formatMotionType(m.type)} (${m.proposer})` : 'Quick Session Vote in Progress';
            }
          }
        } else {
          hintBanner.classList.add('hidden');
        }
      }

      // Populate titles and motion badges even in session mode
      updateMotionVoteHeaderInfo();
      renderSessionVotesGrid();
      // Update scoreboard counters, required majority and progress for session mode
      updateScoreboardAndVerdict();
      return;
    } else {
      if (detailsCard) detailsCard.classList.remove('hidden');
      if (pSession) pSession.classList.add('hidden');
      if (hintBanner) hintBanner.classList.add('hidden');
      if (scoreboard && state.showResults) scoreboard.classList.remove('hidden');
    }

    // Stage button styles
    [btnR1, btnR2].forEach(b => {
      if (b) b.className = 'px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-xs hover:bg-slate-200 transition';
    });
    
    if (state.voteStage === 'r2') {
      if (btnR2) btnR2.className = 'px-3 py-1.5 bg-primary text-white rounded-xl text-xs transition shadow-sm';
      if (pRights) pRights.classList.add('hidden');
      if (pBallots) pBallots.classList.add('hidden');
      if (pActiveCard) pActiveCard.classList.remove('hidden');
    } else {
      state.voteStage = 'r1';
      if (btnR1) btnR1.className = 'px-3 py-1.5 bg-primary text-white rounded-xl text-xs transition shadow-sm';
      if (pRights) pRights.classList.add('hidden');
      if (pBallots) pBallots.classList.add('hidden');
      if (pActiveCard) pActiveCard.classList.remove('hidden');
    }

    // Stages Group & Target Buttons
    const btnTargetRes = document.getElementById('btn-vote-target-resolution');
    const btnTargetMot = document.getElementById('btn-vote-target-motion');
    const stagesGroup = document.getElementById('vote-stages-group');
    const btnMotionExecute = document.getElementById('btn-motion-vote-execute');
    const btnMotionExecuteText = document.getElementById('btn-motion-vote-execute-text');
    const badgeMotionRule = document.getElementById('badge-motion-vote-rule');
    const motionDescEl = document.getElementById('motion-vote-desc');
    const motionDetailsText = document.getElementById('motion-vote-details-text');
    const motionProposerFlag = document.getElementById('motion-vote-proposer-flag');

    if (btnTargetRes && btnTargetMot) {
      if (isMotionVote) {
        btnTargetRes.className = 'px-3 py-1.5 rounded-xl text-xs font-medium transition text-slate-600 hover:text-slate-900 flex items-center space-x-1.5 cursor-pointer';
        btnTargetMot.className = 'px-3 py-1.5 rounded-xl text-xs font-medium transition bg-white shadow-sm text-slate-800 flex items-center space-x-1.5 cursor-pointer font-bold';
      } else {
        btnTargetRes.className = 'px-3 py-1.5 rounded-xl text-xs font-medium transition bg-white shadow-sm text-slate-800 flex items-center space-x-1.5 cursor-pointer font-bold';
        btnTargetMot.className = 'px-3 py-1.5 rounded-xl text-xs font-medium transition text-slate-600 hover:text-slate-900 flex items-center space-x-1.5 cursor-pointer';
      }
    }

    // In procedural motion vote, rights speeches don't apply; hide stage buttons or lock to R1
    if (stagesGroup) {
      const btnR2 = document.getElementById('vote-stage-r2');
      const btnRightsStage = document.getElementById('vote-stage-rights');
      if (btnRightsStage) btnRightsStage.classList.add('hidden');
      if (isMotionVote) {
        if (btnR2) btnR2.classList.add('hidden');
      } else {
        if (btnR2) btnR2.classList.remove('hidden');
      }
    }

    // Update motion vote header info and badge labels
    updateMotionVoteHeaderInfo();

    updateScoreboardAndVerdict();

    // Rights Speeches list rendering
    const rightsContainer = document.getElementById('list-rights-speeches');
    if (rightsContainer) {
      rightsContainer.innerHTML = '';
      const rightsDelegations = state.selectedCountries.filter(c => c.hasRights);
      if (rightsDelegations.length === 0) {
        rightsContainer.innerHTML = '';
      } else {
        rightsDelegations.forEach(c => {
          const item = document.createElement('div');
          item.className = 'py-3 flex items-center justify-between';
          item.innerHTML = `
            <div class="flex items-center space-x-3">
              <img src="${getFlagUrl(c)}" class="w-7 h-5 object-cover rounded shadow-sm border border-slate-700/30">
              <div>
                <span class="text-xs text-slate-800">${getCountryDisplayName(c)}</span>
                <span class="text-[10px] text-primary block">${t.voting || 'Vote'}: ${(c.vote || '').toUpperCase()}</span>
              </div>
            </div>
            <button class="px-3 py-1 bg-secondary text-white rounded-xl text-xs hover:bg-cyan-600 transition">${t.giveFloor60s || 'Give Floor (60s)'}</button>
          `;
          item.querySelector('button').addEventListener('click', () => {
            state.singleSpeaker = c;
            state.singleDefaultTime = 60;
            state.singleTimeRemaining = 60;
            state.speakingSubtab = 'intro';
            switchTab('gsl');
          });
          rightsContainer.appendChild(item);
        });
      }
    }

    // Determine candidate pool for the active caller card and list
    const eligibleVoters = state.selectedCountries.filter(c => {
      if (state.voteType === 'procedural') {
        return c.attendance === 'present' || c.attendance === 'pv';
      }
      return c.powerStatus !== 'observer' && (c.attendance === 'present' || c.attendance === 'pv');
    });
    let pool = eligibleVoters;
    if (state.voteStage === 'r2') {
      pool = eligibleVoters.filter(c => c.vote === 'pass');
    }

    // Keep active voter index within bounds
    if (typeof state.activeVoterIndex !== 'number' || state.activeVoterIndex < 0) {
      state.activeVoterIndex = 0;
    }
    if (pool.length > 0 && state.activeVoterIndex > pool.length) {
      state.activeVoterIndex = pool.length;
    }

    // Render MUN Command Active Voter Card
    const isCompleted = pool.length > 0 && state.activeVoterIndex >= pool.length;
    const currentVoter = (!isCompleted && pool.length > 0) ? (pool[state.activeVoterIndex] || null) : null;
    const flagEl = document.getElementById('active-voter-flag');
    const nameEl = document.getElementById('active-voter-name');
    const statusEl = document.getElementById('active-voter-status');
    const queueEl = document.getElementById('label-voter-queue-status');
    const stageLabel = document.getElementById('label-active-voter-stage');

    if (stageLabel) {
      stageLabel.textContent = state.voteStage === 'r2' ? (t.round2RollCall || 'Round 2 Roll Call (Passes)') : (t.round1RollCall || 'Round 1 Roll Call');
    }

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
      if (queueEl) queueEl.textContent = `${state.activeVoterIndex + 1} / ${pool.length}`;
    } else {
      if (flagEl) {
        flagEl.src = '';
        flagEl.style.display = 'none';
        flagEl.classList.add('hidden');
      }
      if (nameEl) nameEl.textContent = pool.length === 0 && state.voteStage === 'r2' ? (t.noPassInRound1Short || 'No delegates passed in Round 1') : (t.allVotesRecorded || 'All votes recorded');
      if (statusEl) statusEl.textContent = pool.length === 0 ? '' : (t.votingComplete || 'Voting complete');
      if (queueEl) queueEl.textContent = `${pool.length} / ${pool.length}`;
    }

    // Pass and Abstain availability on Active Card
    const btnFavor = document.getElementById('btn-cast-favor');
    const btnAgainst = document.getElementById('btn-cast-against');
    const btnPass = document.getElementById('btn-cast-pass');
    const btnAbstain = document.getElementById('btn-cast-abstain');

    const yesText = t.yes || '贊成';
    const noText = t.no || '反對';
    const absText = t.abs || '棄權';
    const passText = t.pass || 'Pass';
    const rightsTag = t.withRightsTag || '(+Rights)';

    if (btnFavor) {
      btnFavor.disabled = !currentVoter;
      const isFavor = currentVoter && currentVoter.vote === 'favor';
      const hasR = currentVoter && currentVoter.hasRights;
      if (isFavor && hasR) {
        btnFavor.textContent = `${yesText} ${rightsTag}`;
        btnFavor.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-emerald-500 bg-emerald-500/20 text-xs transition font-normal';
      } else if (isFavor) {
        btnFavor.textContent = yesText;
        btnFavor.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-emerald-400 bg-emerald-500/10 text-xs transition font-normal';
      } else {
        btnFavor.textContent = yesText;
        btnFavor.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs transition font-normal';
      }
    }

    if (btnAgainst) {
      btnAgainst.disabled = !currentVoter;
      const isAgainst = currentVoter && currentVoter.vote === 'against';
      const hasR = currentVoter && currentVoter.hasRights;
      if (isAgainst && hasR) {
        btnAgainst.textContent = `${noText} ${rightsTag}`;
        btnAgainst.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-rose-500 bg-rose-500/20 text-xs transition font-normal';
      } else if (isAgainst) {
        btnAgainst.textContent = noText;
        btnAgainst.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-rose-400 bg-rose-500/10 text-xs transition font-normal';
      } else {
        btnAgainst.textContent = noText;
        btnAgainst.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs transition font-normal';
      }
    }

    if (btnPass) {
      // In Round 2, delegates cannot pass again
      btnPass.disabled = state.voteStage === 'r2' || !currentVoter;
      btnPass.style.opacity = (state.voteStage === 'r2' || !currentVoter) ? '0.4' : '1';
      const isPass = currentVoter && currentVoter.vote === 'pass';
      btnPass.textContent = passText;
      if (isPass) {
        btnPass.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-slate-400 bg-slate-300 text-xs transition font-normal';
      } else {
        btnPass.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs transition font-normal';
      }
    }

    if (btnAbstain) {
      const isPv = currentVoter && currentVoter.attendance === 'pv';
      const isProcedural = state.voteType === 'procedural';
      btnAbstain.disabled = !currentVoter || isPv || isProcedural;
      btnAbstain.style.opacity = (!currentVoter || isPv || isProcedural) ? '0.4' : '1';
      const isAbstain = currentVoter && currentVoter.vote === 'abstain';
      btnAbstain.textContent = absText;
      if (isAbstain) {
        btnAbstain.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-amber-400 bg-amber-500/20 text-xs transition font-normal';
      } else {
        btnAbstain.className = 'w-full min-h-[46px] py-2.5 px-3 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs transition font-normal';
      }
    }

    // Render Full Roll Call Ballots Grid
    const grid = document.getElementById('grid-substantive-ballots');
    if (grid) {
      grid.innerHTML = '';
      let visibleCountries = state.selectedCountries;
      if (state.voteStage === 'r2') {
        visibleCountries = state.selectedCountries.filter(c => c.vote === 'pass');
        if (visibleCountries.length === 0) {
          grid.innerHTML = '';
          return;
        }
      }

      visibleCountries.forEach(c => {
        const isObserver = c.powerStatus === 'observer';
        const isAbsent = c.attendance === 'absent';
        const isUncalled = c.attendance === 'uncalled' || !c.attendance;
        const canAbstain = c.attendance !== 'pv' && state.voteType !== 'procedural';

        const card = document.createElement('div');
        card.className = 'p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 shadow-sm transition';

        const statusText = isObserver 
          ? t.observer 
          : (c.attendance === 'pv' 
              ? t.pv 
              : (c.attendance === 'present' 
                  ? t.present 
                  : (c.attendance === 'absent' ? t.absent : (t.uncalled || '未點名'))));

        const favorLabel = (c.vote === 'favor' && c.hasRights) ? `${t.yes || '贊成'} (+R)` : (t.yes || '贊成');
        const againstLabel = (c.vote === 'against' && c.hasRights) ? `${t.no || '反對'} (+R)` : (t.no || '反對');

        card.innerHTML = `
          <div class="flex items-center space-x-3.5 min-w-0 flex-1">
            <img src="${getFlagUrl(c)}" class="w-9 h-6 sm:w-11 sm:h-7 object-cover rounded-md shadow-sm border border-slate-700/30 shrink-0">
            <div class="min-w-0">
              <div class="country-name-text text-base sm:text-lg lg:text-xl text-slate-800 leading-snug truncate">${getCountryDisplayName(c)}</div>
              <div class="text-xs text-slate-400">${statusText}</div>
            </div>
          </div>
          ${
            (isObserver && state.voteType !== 'procedural') || isAbsent || isUncalled
            ? `<span class="text-xs text-slate-400">${isObserver ? t.observer : (isAbsent ? t.absent : (t.uncalled || '未點名'))}</span>`
            : `
              <div class="flex items-center space-x-1.5">
                <button data-vote="favor" class="btn-vote-choice px-3 py-1.5 rounded-xl text-xs transition ${c.vote === 'favor' ? (c.hasRights ? 'vote-favor ring-2 ring-emerald-500' : 'vote-favor') : 'border'}">${favorLabel}</button>
                <button data-vote="against" class="btn-vote-choice px-3 py-1.5 rounded-xl text-xs transition ${c.vote === 'against' ? (c.hasRights ? 'vote-against ring-2 ring-rose-500' : 'vote-against') : 'border'}">${againstLabel}</button>
                ${canAbstain ? `<button data-vote="abstain" class="btn-vote-choice px-2.5 py-1.5 rounded-xl text-xs transition ${c.vote === 'abstain' ? 'vote-abstain' : 'border'}">${t.abs || '棄權'}</button>` : ''}
                ${state.voteStage === 'r1' ? `<button data-vote="pass" class="btn-vote-choice px-2.5 py-1.5 rounded-xl text-xs transition ${c.vote === 'pass' ? 'vote-pass' : 'border'}">${t.pass || 'Pass'}</button>` : ''}
              </div>
            `
          }
        `;

        card.querySelectorAll('.btn-vote-choice').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = btn.getAttribute('data-vote');
            
            // PV-style cycle logic:
            // favor -> favor+rights -> reset (none)
            // against -> against+rights -> reset (none)
            // abstain -> reset (none)
            // pass -> reset (none)
            if (action === 'favor') {
              if (c.vote === 'favor' && !c.hasRights) {
                c.hasRights = true;
              } else if (c.vote === 'favor' && c.hasRights) {
                c.vote = 'none';
                c.hasRights = false;
              } else {
                c.vote = 'favor';
                c.hasRights = false;
              }
            } else if (action === 'against') {
              if (c.vote === 'against' && !c.hasRights) {
                c.hasRights = true;
              } else if (c.vote === 'against' && c.hasRights) {
                c.vote = 'none';
                c.hasRights = false;
              } else {
                c.vote = 'against';
                c.hasRights = false;
              }
            } else if (action === 'abstain') {
              if (c.vote === 'abstain') {
                c.vote = 'none';
              } else {
                c.vote = 'abstain';
              }
              c.hasRights = false;
            } else if (action === 'pass') {
              if (c.vote === 'pass') {
                c.vote = 'none';
              } else {
                c.vote = 'pass';
              }
              c.hasRights = false;
            }

            saveToLocalStorage(true, true);
            renderAll();
          });
        });

        // Clicking country row sets it as the active caller card
        card.addEventListener('click', () => {
          const idx = pool.indexOf(c);
          if (idx !== -1) {
            state.activeVoterIndex = idx;
            renderResolutionVoteGrid();
          }
        });

        grid.appendChild(card);
      });
    }
  }

  // ================= NON-VOTING / SESSION VOTES GRID =================
