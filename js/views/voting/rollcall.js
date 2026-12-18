  function renderRollCallGrid() {
    const grid = document.getElementById('grid-rollcall-delegates');
    grid.innerHTML = '';
    const t = I18N[state.language] || I18N.en;
    const isLocked = !!state.rollcallLocked;

    const btnLock = document.getElementById('btn-rollcall-lock');
    const lockLabel = document.getElementById('rollcall-lock-label');
    const lockTrack = document.getElementById('rollcall-lock-track');
    const lockThumb = document.getElementById('rollcall-lock-thumb');
    if (btnLock) {
      btnLock.setAttribute('aria-checked', isLocked ? 'true' : 'false');
      if (lockLabel) {
        lockLabel.textContent = isLocked
          ? (state.language === 'zh' ? '已鎖定' : (state.language === 'fr' ? 'Verrouillé' : 'Locked'))
          : (state.language === 'zh' ? '鎖定' : (state.language === 'fr' ? 'Verrouiller' : 'Lock'));
      }
      if (lockTrack) {
        lockTrack.className = `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 p-0.5 ${
          isLocked ? 'bg-amber-600' : 'bg-slate-300'
        }`;
      }
      if (lockThumb) {
        lockThumb.className = `inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200 ${
          isLocked ? 'translate-x-5' : 'translate-x-0'
        }`;
      }
    }

    ['btn-set-all-uncalled', 'btn-set-all-present', 'btn-set-all-absent'].forEach(id => {
      const b = document.getElementById(id);
      if (b) {
        b.disabled = isLocked;
        b.style.opacity = isLocked ? '0.5' : '1';
        b.style.pointerEvents = isLocked ? 'none' : '';
      }
    });

    grid.style.pointerEvents = '';
    grid.classList.toggle('rollcall-locked', isLocked);
    grid.style.opacity = isLocked ? '0.85' : '1';

    state.selectedCountries.forEach((c) => {
      const card = document.createElement('div');
      card.setAttribute('data-country-id', c.id || c.name);
      card.className = 'p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 shadow-sm';
      
      const isPresent = c.attendance === 'present';
      const isPv = c.attendance === 'pv';
      const isAbsent = c.attendance === 'absent';
      const isUncalled = !c.attendance || c.attendance === 'uncalled';

      let rightContent = '';

      const presentLabel = state.language === 'zh' ? '出席' : (t.present || 'Present');
      const absentLabel = state.language === 'zh' ? '缺席' : (t.absent || 'Absent');
      const pvLabel = state.language === 'zh' ? '出席且投票' : (t.pv || 'P & Voting');

      if (isUncalled) {
        rightContent = `
          <div class="rollcall-btn-container flex items-center space-x-2 shrink-0">
            <button type="button" class="btn-rollcall-present flex-1 rounded-xl font-black text-center cursor-pointer">
              ${presentLabel}
            </button>
            <button type="button" class="btn-rollcall-absent flex-1 rounded-xl font-black text-center cursor-pointer">
              ${absentLabel}
            </button>
          </div>
        `;
      } else if (isPresent) {
        rightContent = `
          <div class="rollcall-btn-container shrink-0 flex justify-end">
            <button type="button" class="btn-rollcall-expanded btn-rollcall-status-present w-full rounded-xl font-black text-center cursor-pointer">
              ${presentLabel}
            </button>
          </div>
        `;
      } else if (isPv) {
        rightContent = `
          <div class="rollcall-btn-container shrink-0 flex justify-end">
            <button type="button" class="btn-rollcall-expanded btn-rollcall-status-pv w-full rounded-xl font-black text-center cursor-pointer">
              ${pvLabel}
            </button>
          </div>
        `;
      } else if (isAbsent) {
        rightContent = `
          <div class="rollcall-btn-container shrink-0 flex justify-end">
            <button type="button" class="btn-rollcall-expanded btn-rollcall-status-absent w-full rounded-xl font-black text-center cursor-pointer">
              ${absentLabel}
            </button>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="flex items-center space-x-3.5 min-w-0 flex-1">
          <img src="${getFlagUrl(c)}" class="rollcall-flag object-cover rounded-md shadow-sm border border-slate-700/30 shrink-0">
          <div class="min-w-0">
            <div class="country-name-text font-black text-slate-800 leading-snug truncate">${getCountryDisplayName(c)}</div>
            <div class="rollcall-power-text text-slate-400 font-medium">${c.powerStatus === 'observer' ? t.observer : ''}</div>
          </div>
        </div>
        ${rightContent}
      `;

      function attachCardHandlers(targetCard, country) {
        const btnPresent = targetCard.querySelector('.btn-rollcall-present');
        const btnAbsent = targetCard.querySelector('.btn-rollcall-absent');
        const btnExpanded = targetCard.querySelector('.btn-rollcall-expanded');

        const updateCardView = () => {
          saveToLocalStorage(true);
          renderHeader();
          if (state.currentTab === 'vote') {
            renderResolutionVoteGrid();
          }

          const isPres = country.attendance === 'present';
          const isP = country.attendance === 'pv';
          const isAbs = country.attendance === 'absent';
          const isUn = !country.attendance || country.attendance === 'uncalled';

          let newRight = '';
          if (isUn) {
            newRight = `
              <div class="rollcall-btn-container flex items-center space-x-2 shrink-0">
                <button type="button" class="btn-rollcall-present flex-1 rounded-xl font-black text-center cursor-pointer">
                  ${presentLabel}
                </button>
                <button type="button" class="btn-rollcall-absent flex-1 rounded-xl font-black text-center cursor-pointer">
                  ${absentLabel}
                </button>
              </div>
            `;
          } else if (isPres) {
            newRight = `
              <div class="rollcall-btn-container shrink-0 flex justify-end">
                <button type="button" class="btn-rollcall-expanded btn-rollcall-status-present w-full rounded-xl font-black text-center cursor-pointer">
                  ${presentLabel}
                </button>
              </div>
            `;
          } else if (isP) {
            newRight = `
              <div class="rollcall-btn-container shrink-0 flex justify-end">
                <button type="button" class="btn-rollcall-expanded btn-rollcall-status-pv w-full rounded-xl font-black text-center cursor-pointer">
                  ${pvLabel}
                </button>
              </div>
            `;
          } else if (isAbs) {
            newRight = `
              <div class="rollcall-btn-container shrink-0 flex justify-end">
                <button type="button" class="btn-rollcall-expanded btn-rollcall-status-absent w-full rounded-xl font-black text-center cursor-pointer">
                  ${absentLabel}
                </button>
              </div>
            `;
          }

          const existingRight = targetCard.querySelector('.rollcall-btn-container');
          if (existingRight) {
            const temp = document.createElement('div');
            temp.innerHTML = newRight.trim();
            existingRight.replaceWith(temp.firstElementChild);
            attachCardHandlers(targetCard, country);
          }
        };

        if (btnPresent) {
          btnPresent.addEventListener('click', (e) => {
            e.stopPropagation();
            country.attendance = 'present';
            updateCardView();
          });
        }

        if (btnAbsent) {
          btnAbsent.addEventListener('click', (e) => {
            e.stopPropagation();
            country.attendance = 'absent';
            updateCardView();
          });
        }

        if (btnExpanded) {
          btnExpanded.addEventListener('click', (e) => {
            e.stopPropagation();
            if (country.attendance === 'present') {
              country.attendance = 'pv';
            } else if (country.attendance === 'pv') {
              country.attendance = 'uncalled';
            } else if (country.attendance === 'absent') {
              country.attendance = 'uncalled';
            }
            updateCardView();
          });
        }
      }

      attachCardHandlers(card, c);
      grid.appendChild(card);
    });
  }

