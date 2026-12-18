  function updateMotionVoteHeaderInfo() {
    const isMotionVote = state.activeVoteTarget === 'motion';
    const titleContainer = document.getElementById('resolution-title-container');
    const titleInput = document.getElementById('vote-resolution-title-input');
    const motionDescEl = document.getElementById('motion-vote-desc');
    const motionDetailsText = document.getElementById('motion-vote-details-text');
    const motionProposerFlag = document.getElementById('motion-vote-proposer-flag');
    const motionSubtitleEl = document.getElementById('motion-vote-type-subtitle');
    const motionTypeText = document.getElementById('motion-vote-type-text');
    const threshElem = document.getElementById('select-vote-threshold');
    const btnVotingFail = document.getElementById('btn-voting-motion-fail');
    const btnVotingSecond = document.getElementById('btn-voting-motion-second');
    const t = I18N[state.language] || I18N.en;

    if (threshElem) {
      threshElem.value = state.voteThreshold || 'simple';
    }

    if (isMotionVote) {
      const activeMotion = state.votingMotion || (state.motions && state.motions[0]) || null;
      if (activeMotion) {
        const mRule = (typeof MOTION_RULES !== 'undefined' && MOTION_RULES[activeMotion.type]) ? MOTION_RULES[activeMotion.type] : { requiresVote: false };
        if (btnVotingFail) btnVotingFail.classList.remove('hidden');
        if (btnVotingSecond) {
          if (mRule.requiresVote) btnVotingSecond.classList.add('hidden');
          else btnVotingSecond.classList.remove('hidden');
        }
        const motionTypeName = `${formatMotionType(activeMotion.type)}`;
        
        // Hide editable resolution title input; show large motion details title & subtitle
        if (titleContainer) titleContainer.classList.add('hidden');
        if (titleInput) {
          titleInput.value = motionTypeName;
        }

        const topicDisplay = (activeMotion.topic && activeMotion.topic.trim())
          ? activeMotion.topic.trim()
          : (activeMotion.type === 'mod' ? (t.generalDiscussion || '一般議題磋商') : motionTypeName);

        if (motionDescEl) {
          motionDescEl.classList.remove('hidden');
          const mCountry = state.selectedCountries.find(c => getCountryDisplayName(c) === activeMotion.proposer);
          const flagHtml = mCountry ? `<img src="${getFlagUrl(mCountry)}" class="w-5 h-3.5 inline-block rounded object-cover mr-1.5 align-middle border border-slate-300">` : '';
          if (motionProposerFlag) motionProposerFlag.innerHTML = flagHtml;
          if (motionDetailsText) {
            motionDetailsText.textContent = `${activeMotion.proposer} • ${topicDisplay}`;
          }
        }

        if (motionSubtitleEl) {
          if (topicDisplay === motionTypeName) {
            motionSubtitleEl.classList.add('hidden');
          } else {
            motionSubtitleEl.classList.remove('hidden');
            if (motionTypeText) {
              motionTypeText.textContent = motionTypeName;
            }
          }
        }
      } else {
        if (btnVotingFail) btnVotingFail.classList.add('hidden');
        if (btnVotingSecond) btnVotingSecond.classList.add('hidden');
        if (titleContainer) titleContainer.classList.remove('hidden');
        if (titleInput) {
          titleInput.value = t.noMotionsAvailableToVote || '無待表決之動議';
          titleInput.readOnly = true;
        }
        if (motionDescEl) motionDescEl.classList.add('hidden');
        if (motionSubtitleEl) motionSubtitleEl.classList.add('hidden');
      }
    } else {
      if (btnVotingFail) btnVotingFail.classList.add('hidden');
      if (btnVotingSecond) btnVotingSecond.classList.add('hidden');
      if (titleContainer) titleContainer.classList.remove('hidden');
      if (titleInput) {
        titleInput.value = state.voteResolutionTitle || 'Draft Resolution 1.1';
        titleInput.readOnly = false;
        titleInput.classList.add('hover:border-slate-300', 'focus:border-primary');
      }
      if (motionDescEl) motionDescEl.classList.add('hidden');
      if (motionSubtitleEl) motionSubtitleEl.classList.add('hidden');
    }
  }

  function updateScoreboardAndVerdict() {
    const scoreboard = document.getElementById('voting-scoreboard');
    const isMotionVote = state.activeVoteTarget === 'motion';
    const isSessionMode = state.votingSubtab === 'session';
    const t = I18N[state.language] || I18N.en;

    if (state.showResults) {
      if (scoreboard) {
        scoreboard.style.display = '';
        scoreboard.classList.remove('opacity-0', 'pointer-events-none');
      }
      const btnToggle = document.getElementById('btn-toggle-results');
      if (btnToggle) btnToggle.textContent = t.hideResults || 'Hide Results';
    } else {
      if (scoreboard) {
        scoreboard.style.display = 'none';
        scoreboard.classList.add('opacity-0', 'pointer-events-none');
      }
      const btnToggle = document.getElementById('btn-toggle-results');
      if (btnToggle) btnToggle.textContent = t.showResults || 'Show Results';
    }

    // Counts
    let favorCount = 0;
    let againstCount = 0;
    let abstainCount = 0;

    if (isSessionMode && Array.isArray(state.sessionVotes) && state.sessionVotes.length > 0) {
      favorCount = state.sessionVotes.reduce((sum, s) => sum + (s.favor || 0), 0);
      againstCount = state.sessionVotes.reduce((sum, s) => sum + (s.against || 0), 0);
      abstainCount = state.sessionVotes.reduce((sum, s) => sum + (s.abstain || 0), 0);
    } else {
      favorCount = state.selectedCountries.filter(c => c.vote === 'favor').length;
      againstCount = state.selectedCountries.filter(c => c.vote === 'against').length;
      abstainCount = state.selectedCountries.filter(c => c.vote === 'abstain').length;
    }

    const elFavor = document.getElementById('vote-count-favor');
    const elAgainst = document.getElementById('vote-count-against');
    const elAbstain = document.getElementById('vote-count-abstain');
    const elMajority = document.getElementById('vote-count-majority');
    if (elFavor) elFavor.textContent = favorCount;
    if (elAgainst) elAgainst.textContent = againstCount;
    if (elAbstain) elAbstain.textContent = abstainCount;

    const totalCastCheck = favorCount + againstCount + abstainCount;
    const eligibleCountCheck = (state.selectedCountries || []).filter(c => {
      if (state.voteType === 'procedural') {
        return c.attendance === 'present' || c.attendance === 'pv';
      }
      return c.powerStatus !== 'observer' && (c.attendance === 'present' || c.attendance === 'pv');
    }).length;
    const pvCountries = (state.selectedCountries || []).filter(c => c.attendance === 'pv');
    const pvCountCheck = pvCountries.length;
    const elCheckCast = document.getElementById('vote-check-cast');
    const elCheckEligible = document.getElementById('vote-check-eligible');
    const elCheckPv = document.getElementById('vote-check-pv');
    const elCheckStatus = document.getElementById('vote-check-status');
    const elPvList = document.getElementById('vote-pv-countries-list');
    if (elCheckCast) elCheckCast.textContent = totalCastCheck;
    if (elCheckEligible) elCheckEligible.textContent = eligibleCountCheck;
    if (elCheckPv) elCheckPv.textContent = pvCountCheck;
    if (elPvList) {
      const pvLabel = t.pvCountriesLabel || (state.language === 'zh' ? 'PV 國家：' : 'P&V Countries:');
      const noneLabel = t.noneText || (state.language === 'zh' ? '無' : 'None');
      if (pvCountries.length === 0) {
        elPvList.innerHTML = `<span class="font-semibold">${pvLabel}</span><span>${noneLabel}</span>`;
      } else {
        elPvList.innerHTML = `<span class="font-semibold mr-1">${pvLabel}</span>` + pvCountries.map(c =>
          `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-800 font-medium"><img src="${getFlagUrl(c)}" class="w-4 h-3 object-cover rounded-sm border border-slate-200 shrink-0"><span>${getCountryDisplayName(c)}</span></span>`
        ).join('');
      }
    }
    if (elCheckStatus) {
      if (eligibleCountCheck === 0) {
        elCheckStatus.textContent = state.language === 'zh' ? '尚未點名' : (state.language === 'fr' ? 'Appel non effectué' : 'No Roll Call');
        elCheckStatus.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-700';
      } else if (totalCastCheck === eligibleCountCheck) {
        elCheckStatus.textContent = state.language === 'zh' ? '✓ 票數與人數相符' : (state.language === 'fr' ? '✓ Votes complets' : '✓ All Votes Cast');
        elCheckStatus.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-800 border border-emerald-500/40';
      } else if (totalCastCheck < eligibleCountCheck) {
        const diff = eligibleCountCheck - totalCastCheck;
        elCheckStatus.textContent = state.language === 'zh' ? `尚差 ${diff} 票未投` : (state.language === 'fr' ? `${diff} vote(s) restant(s)` : `${diff} vote(s) remaining`);
        elCheckStatus.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-800 border border-amber-500/40';
      } else {
        const extra = totalCastCheck - eligibleCountCheck;
        elCheckStatus.textContent = state.language === 'zh' ? `⚠ 票數超出人數 (+${extra})` : (state.language === 'fr' ? `⚠ Votes en excès (+${extra})` : `⚠ Excess votes (+${extra})`);
        elCheckStatus.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-800 border border-rose-500/40';
      }
    }

    const threshElem = document.getElementById('select-vote-threshold');
    if (threshElem) {
      threshElem.value = state.voteThreshold || 'simple';
    }

    // Badge labels
    const badgeType = document.getElementById('label-vote-type-badge');
    if (badgeType) {
      badgeType.textContent = (state.voteType === 'procedural') ? (t.proceduralVote || 'Procedural Vote') : (t.substantiveVote || 'Substantive Vote');
    }
    const badgeThresh = document.getElementById('label-vote-threshold-badge');
    if (badgeThresh) {
      const th = state.voteThreshold || 'simple';
      badgeThresh.textContent = th === 'twothirds' ? (t.twoThirdsMajorityRule || '2/3 Majority') : (th === 'unsc9' ? (t.unsc9RequiredRule || 'UNSC 9 Required') : (th === 'consensus' ? (t.consensusMajorityRule || 'Consensus') : (t.simpleMajorityRule || 'Simple Majority')));
    }

    const eligibleVoters = state.selectedCountries.filter(c => {
      if (state.voteType === 'procedural') {
        return c.attendance === 'present' || c.attendance === 'pv';
      }
      return c.powerStatus !== 'observer' && (c.attendance === 'present' || c.attendance === 'pv');
    });

    const votedCount = eligibleVoters.filter(c => c.vote === 'favor' || c.vote === 'against' || c.vote === 'abstain').length;
    const remainingToVote = eligibleVoters.length - votedCount;

    // Calculate Required Majority
    let requiredMajority = 0;
    const substantiveVoters = favorCount + againstCount;
    const totalPresent = eligibleVoters.length;

    if (state.voteThreshold === 'unsc9') {
      requiredMajority = 9;
    } else if (state.voteThreshold === 'twothirds') {
      const base = (state.voteType === 'procedural' || isSessionMode) ? totalPresent : (substantiveVoters > 0 ? substantiveVoters : totalPresent);
      requiredMajority = Math.ceil((base * 2) / 3);
    } else if (state.voteThreshold === 'consensus') {
      requiredMajority = totalPresent;
    } else {
      // Simple majority
      const base = (state.voteType === 'procedural' || isSessionMode) ? totalPresent : (substantiveVoters > 0 ? substantiveVoters : totalPresent);
      requiredMajority = Math.floor(base / 2) + 1;
    }

    if (elMajority) elMajority.textContent = requiredMajority;

    // Progress Bar calculations
    const totalForBar = (favorCount + againstCount + abstainCount) || 1;
    const favorPct = Math.round((favorCount / totalForBar) * 100);
    const againstPct = Math.round((againstCount / totalForBar) * 100);
    const abstainPct = Math.round((abstainCount / totalForBar) * 100);

    const barFavor = document.getElementById('bar-vote-favor');
    const barAgainst = document.getElementById('bar-vote-against');
    const barAbstain = document.getElementById('bar-vote-abstain');
    if (barFavor) barFavor.style.width = `${favorPct}%`;
    if (barAgainst) barAgainst.style.width = `${againstPct}%`;
    if (barAbstain) barAbstain.style.width = `${abstainPct}%`;

    const lblFavor = document.getElementById('vote-progress-label-favor');
    const lblAgainst = document.getElementById('vote-progress-label-against');
    const favorWord = t.inFavor || t.yes || 'Favor';
    const againstWord = t.against || t.no || 'Against';
    if (lblFavor) lblFavor.textContent = `${favorWord}: ${favorPct}% (${favorCount})`;
    if (lblAgainst) lblAgainst.textContent = `${againstWord}: ${againstPct}% (${againstCount})`;

    // Veto Detection (hidden / disabled per user request)
    const vetoBanner = document.getElementById('veto-alert-banner');
    if (vetoBanner) {
      vetoBanner.classList.add('hidden');
    }

    // Verdict calculation
    const verdictElem = document.getElementById('vote-verdict');
    const totalVotesCast = favorCount + againstCount + abstainCount;
    const btnMotionExecute = document.getElementById('btn-motion-vote-execute');
    const btnMotionExecuteText = document.getElementById('btn-motion-vote-execute-text');

    if (verdictElem) {
      if (totalVotesCast === 0) {
        verdictElem.textContent = t.pending || 'PENDING';
      } else if (isSessionMode) {
        // In session mode, calculate verdict dynamically
        if (state.voteThreshold === 'twothirds') {
          verdictElem.textContent = (favorCount > 0 && favorCount >= requiredMajority) ? (t.passed || 'PASSED').toUpperCase() : (t.failed || 'FAILED').toUpperCase();
        } else if (state.voteThreshold === 'unsc9') {
          verdictElem.textContent = (favorCount >= 9) ? (t.passed || 'PASSED').toUpperCase() : (t.failed || 'FAILED').toUpperCase();
        } else if (state.voteThreshold === 'consensus') {
          verdictElem.textContent = (againstCount === 0 && favorCount > 0) ? (t.passed || 'PASSED').toUpperCase() : (t.failed || 'FAILED').toUpperCase();
        } else {
          verdictElem.textContent = (favorCount >= requiredMajority && favorCount > againstCount) ? (t.passed || 'PASSED').toUpperCase() : (t.failed || 'FAILED').toUpperCase();
        }
      } else if (state.voteThreshold === 'consensus') {
        if (againstCount > 0) {
          verdictElem.textContent = (t.failed || 'OBJECTION RAISED - FAILED').toUpperCase();
        } else if (remainingToVote === 0 && favorCount > 0) {
          verdictElem.textContent = (t.passed || 'ADOPTED BY CONSENSUS').toUpperCase();
        } else {
          verdictElem.textContent = (t.inProgress || 'VOTING IN PROGRESS').toUpperCase();
        }
      } else if (state.voteThreshold === 'unsc9') {
        if (favorCount >= 9) {
          verdictElem.textContent = (t.passed || 'PASSED').toUpperCase();
        } else if (favorCount + remainingToVote < 9) {
          verdictElem.textContent = (t.failed || 'FAILED').toUpperCase();
        } else {
          verdictElem.textContent = (t.inProgress || 'VOTING IN PROGRESS').toUpperCase();
        }
      } else if (state.voteThreshold === 'twothirds') {
        if (remainingToVote > 0) {
          verdictElem.textContent = (t.inProgress || 'VOTING IN PROGRESS').toUpperCase();
        } else {
          if (favorCount > 0 && favorCount >= requiredMajority) {
            verdictElem.textContent = (t.passed || 'PASSED').toUpperCase();
          } else {
            verdictElem.textContent = (t.failed || 'FAILED').toUpperCase();
          }
        }
      } else {
        // Simple majority
        if (remainingToVote > 0) {
          if (favorCount >= requiredMajority && favorCount > againstCount + remainingToVote) {
            verdictElem.textContent = (t.passed || 'PASSED').toUpperCase();
          } else if (favorCount + remainingToVote < requiredMajority || favorCount + remainingToVote <= againstCount) {
            verdictElem.textContent = (t.failed || 'FAILED').toUpperCase();
          } else {
            verdictElem.textContent = (t.inProgress || 'VOTING IN PROGRESS').toUpperCase();
          }
        } else {
          if (favorCount >= requiredMajority && favorCount > againstCount) {
            verdictElem.textContent = (t.passed || 'PASSED').toUpperCase();
          } else {
            verdictElem.textContent = (t.failed || 'FAILED').toUpperCase();
          }
        }
      }

      // If this is a motion vote and it passed, show the "Execute Motion" button
      const isPassed = verdictElem.textContent.includes((t.passed || 'PASSED').toUpperCase());
      const btnQuickPass = document.getElementById('btn-quick-pass');
      if (btnQuickPass) {
        if (isPassed) {
          btnQuickPass.classList.remove('hidden');
        } else {
          btnQuickPass.classList.add('hidden');
        }
      }

      if (btnMotionExecute) {
        if (isMotionVote && isPassed && (state.votingMotion || state.motions.length > 0)) {
          btnMotionExecute.classList.remove('hidden');
          const curMot = state.votingMotion || state.motions[0];
          if (btnMotionExecuteText) {
            if (curMot && (curMot.type === 'previous_question' || curMot.type === 'close')) {
              btnMotionExecuteText.textContent = state.language === 'zh' ? '結束辯論，進入決議案實質表決' : (t.enterSubstantiveVotePrompt || 'Close Debate & Enter Resolution Vote');
            } else {
              btnMotionExecuteText.textContent = t.executeMotionBtn || '執行動議';
            }
          }
        } else {
          btnMotionExecute.classList.add('hidden');
        }
      }

      // Check if all countries finished voting on a motion, auto-judge and auto-navigate (rollcall only)
      if (!isSessionMode) {
        if (isMotionVote && remainingToVote === 0 && eligibleVoters.length > 0) {
          checkMotionVotingAutoFinish(eligibleVoters, favorCount, againstCount, remainingToVote, requiredMajority);
        } else if (!isMotionVote && remainingToVote === 0 && eligibleVoters.length > 0) {
          checkResolutionVotingAutoFinish(eligibleVoters, favorCount, againstCount, requiredMajority);
        }
      }
    }
  }

