/* UI: choose course and tee, enter the score, show the differential. */
(function () {
  'use strict';

  const SELECTION_KEY = 'golf-differential:selection';
  const CUSTOM_CLUB_ID = 'custom';
  const TEE_NAMES = { white: 'Weiß', yellow: 'Gelb', blue: 'Blau', red: 'Rot', green: 'Grün' };
  const GENDER_NAMES = { men: 'Herren', women: 'Damen' };
  const MODE_NAMES = { gross: 'Schläge (GBE)', points: 'Stableford' };
  const PCC_VALUES = [-1, 0, 1, 2, 3];

  // Plausible input ranges per number of holes; they mainly catch 9/18-hole mix-ups.
  const LIMITS = {
    18: { cr: [50, 90], par: [54, 80], gross: [45, 250], points: [0, 90] },
    9: { cr: [25, 45], par: [27, 40], gross: [20, 130], points: [0, 45] },
  };
  const SLOPE_LIMITS = [55, 155];
  const INDEX_LIMITS = [-10, 54];

  const byId = (id) => document.getElementById(id);
  const clubSelect = byId('club');
  const scoreInput = byId('score');
  const indexInput = byId('index');
  const customInputs = { cr: byId('custom-cr'), slope: byId('custom-slope'), par: byId('custom-par') };

  const state = loadState();

  // ---------- Storage (convenience only, errors are ignored) ----------

  function loadState() {
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem(SELECTION_KEY));
    } catch (e) { /* ignore */ }
    if (stored === null || typeof stored !== 'object') stored = {};
    const text = (value) => (typeof value === 'string' ? value : '');
    const custom = stored.custom || {};
    const knownClub = stored.clubId === CUSTOM_CLUB_ID || CLUBS.some((c) => c.id === stored.clubId);
    return {
      clubId: knownClub ? stored.clubId : CLUBS[0].id,
      holes: stored.holes === 9 ? 9 : 18,
      courseId: stored.courseId,
      nines: stored.nines,
      gender: stored.gender === 'women' ? 'women' : 'men',
      teeColor: stored.teeColor,
      mode: stored.mode === 'points' ? 'points' : 'gross',
      index: text(stored.index),
      custom: { cr: text(custom.cr), slope: text(custom.slope), par: text(custom.par) },
      pcc: 0,
    };
  }

  function saveState() {
    const { pcc, ...selection } = state; // PCC belongs to one round only
    try {
      localStorage.setItem(SELECTION_KEY, JSON.stringify(selection));
    } catch (e) { /* ignore */ }
  }

  // ---------- Helpers ----------

  /** Small DOM helper; text always goes through text nodes (no innerHTML). */
  function el(tag, className, children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    (children || []).forEach((c) => node.append(c));
    return node;
  }

  function format(value, decimals = 0) {
    const options = { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false };
    return Differential.roundHalfUp(value, decimals).toLocaleString('de-DE', options).replace('-', '−');
  }

  function formatSigned(value, decimals = 0) {
    return (value > 0 ? '+' : '') + format(value, decimals);
  }

  /** Wraps negative numbers in parentheses for use after an operator. */
  function operand(value, decimals = 0) {
    return value < 0 ? '(' + format(value, decimals) + ')' : format(value, decimals);
  }

  function selectedClub() {
    return CLUBS.find((c) => c.id === state.clubId) || null;
  }

  /** Buttons of which exactly one is pressed. options: [{ value, content }] */
  function renderChoices(container, className, options, selected, onSelect) {
    const focusedIndex = Array.from(container.children).indexOf(document.activeElement);
    container.replaceChildren(...options.map(({ value, content }) => {
      const button = el('button', className, content);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(value === selected));
      button.addEventListener('click', () => {
        onSelect(value);
        update();
      });
      return button;
    }));
    // Buttons are rebuilt on every change: keep keyboard focus on the same one.
    if (focusedIndex >= 0 && container.children[focusedIndex]) container.children[focusedIndex].focus();
  }

  // ---------- Input ----------

  /** Reads a number field: { value } or { missing: label } or { invalid: message }. */
  function readNumber(input, label, [min, max], decimals) {
    const value = Differential.parseNumber(input.value);
    let result;
    if (value === null) {
      result = { missing: label };
    } else if (Number.isNaN(value) || value < min || value > max ||
        Differential.roundHalfUp(value, decimals) !== value) {
      const kind = decimals === 0 ? 'ganze Zahl von ' : 'Zahl von ';
      result = { invalid: label + ': bitte eine ' + kind + format(min) + ' bis ' + format(max) + ' eingeben.' };
    } else {
      result = { value };
    }
    input.setAttribute('aria-invalid', String(Boolean(result.invalid)));
    return result;
  }

  /** Collects everything needed for the calculation plus open problems. */
  function readRound(selection) {
    const { holes } = selection;
    const limits = LIMITS[holes];
    const usesPoints = state.mode === 'points';
    const missing = [];
    const invalid = [];
    const read = (...args) => {
      const result = readNumber(...args);
      if (result.missing) missing.push(result.missing);
      if (result.invalid) invalid.push(result.invalid);
      return result.value;
    };

    const rating = selection.tee || {
      cr: read(customInputs.cr, 'Course Rating', limits.cr, 1),
      slope: read(customInputs.slope, 'Slope', SLOPE_LIMITS, 0),
      par: usesPoints ? read(customInputs.par, 'Par', limits.par, 0) : undefined,
    };
    const score = usesPoints
      ? read(scoreInput, 'Nettopunkte', limits.points, 0)
      : read(scoreInput, 'Schläge', limits.gross, 0);
    const round = { holes, rating, pcc: state.pcc, [usesPoints ? 'points' : 'adjustedGross']: score };
    if (needsIndex(holes)) round.handicapIndex = read(indexInput, 'Handicap-Index', INDEX_LIMITS, 1);
    return { round, missing, invalid };
  }

  function needsIndex(holes) {
    return holes === 9 || state.mode === 'points';
  }

  // ---------- Rendering ----------

  function currentSelection() {
    const club = selectedClub();
    return club ? Differential.resolveSelection(club, state) : { holes: state.holes };
  }

  function teeContent(tee, name) {
    return [
      el('span', 'tee-name', [el('span', 'dot ' + tee.color), name]),
      el('span', 'tee-rating', ['CR ' + format(tee.cr, 1) + ' · Slope ' + tee.slope]),
    ];
  }

  function renderSelection(selection) {
    const club = selectedClub();
    const holeOptions = club ? [18, 9].filter((n) => club.courses.some((c) => c.holes === n)) : [18, 9];
    renderChoices(byId('holes'), 'segment', holeOptions.map((n) => ({ value: n, content: [n + ' Loch'] })),
      selection.holes, (n) => { state.holes = n; });

    const courses = club ? club.courses.filter((c) => c.holes === selection.holes) : [];
    const picksNines = courses.length > 0 && courses.every((c) => c.nines);
    byId('nines').hidden = !picksNines;
    byId('courses').hidden = picksNines || courses.length < 2;
    byId('tee-section').hidden = !club;
    byId('custom-section').hidden = Boolean(club);
    byId('ratings').hidden = !club;

    if (!club) {
      byId('custom-hint').textContent = 'Stehen auf der Scorekarte oder der Vorgabentabelle des Clubs. ' +
        'Bitte die Werte für ' + selection.holes + ' Loch und deinen Abschlag (Herren/Damen) nehmen.';
      byId('custom-par-label').hidden = state.mode !== 'points';
      return;
    }

    renderChoices(byId('courses'), 'choice', courses.map((c) => ({ value: c.id, content: [c.name] })),
      selection.course.id, (id) => { state.courseId = id; });
    if (picksNines) renderNines(club, selection);
    renderChoices(byId('genders'), 'segment',
      Object.keys(GENDER_NAMES).map((g) => ({ value: g, content: [GENDER_NAMES[g]] })),
      selection.gender, (g) => { state.gender = g; });
    byId('tee-summary').replaceChildren(
      ...teeContent(selection.tee, GENDER_NAMES[selection.gender] + ' ' + TEE_NAMES[selection.tee.color]));
    renderChoices(byId('tees'), 'choice', selection.course[selection.gender].map((tee) => ({
      value: tee.color,
      content: teeContent(tee, TEE_NAMES[tee.color]),
    })), selection.tee.color, (color) => { state.teeColor = color; });
  }

  function renderNines(club, selection) {
    const loops = club.courses.filter((c) => c.holes === 9).map((c) => ({ value: c.id, name: c.name }));
    ['first-nine', 'second-nine'].forEach((containerId, position) => {
      renderChoices(byId(containerId), 'choice', loops.map(({ value, name }) => ({ value, content: [name] })),
        selection.nines[position], (id) => {
          state.nines = selection.nines.map((nine, i) => (i === position ? id : nine));
        });
    });
  }

  function renderScoreInputs(selection) {
    const usesPoints = state.mode === 'points';
    renderChoices(byId('modes'), 'segment',
      Object.keys(MODE_NAMES).map((m) => ({ value: m, content: [MODE_NAMES[m]] })),
      state.mode, (mode) => {
        if (mode !== state.mode) scoreInput.value = '';
        state.mode = mode;
      });
    byId('score-label').textContent = usesPoints ? 'Nettopunkte' : 'Schläge gesamt';
    byId('score-hint').textContent = usesPoints
      ? 'Nettopunkte mit vollem Course Handicap. Wurde im Turnier mit reduzierter Vorgabe gespielt ' +
        '(z.B. 95 %), passt die Umrechnung nicht.'
      : 'Gewertetes Bruttoergebnis: Jedes Loch zählt höchstens Par + Vorgabeschläge + 2, ' +
        'auch gestrichene Löcher.';
    byId('index-label').hidden = !needsIndex(selection.holes);
    byId('pcc-value').textContent = formatSigned(state.pcc);
    renderChoices(byId('pcc'), 'segment', PCC_VALUES.map((v) => ({ value: v, content: [formatSigned(v)] })),
      state.pcc, (v) => { state.pcc = v; });
  }

  function comparisonText(handicapIndex, differential) {
    const difference = Differential.roundHalfUp(handicapIndex - differential, 1);
    if (difference === 0) return 'Genau dein Handicap-Index';
    return format(Math.abs(difference), 1) + (difference > 0 ? ' besser' : ' schlechter') +
      ' als dein Handicap-Index';
  }

  function calculationSteps(round, result) {
    const { cr, slope, par } = round.rating;
    const nine = round.holes === 9;
    const steps = [];
    if (round.points !== undefined) {
      const index = operand(round.handicapIndex, 1);
      steps.push(['Course Handicap', (nine ? index + ' / 2' : index) + ' × ' + slope + ' / 113 + ' +
        format(cr, 1) + ' − ' + par + ' ≈ ' + format(result.handicapStrokes)]);
      steps.push(['Gewertetes Bruttoergebnis', par + ' + ' + operand(result.handicapStrokes) + ' + ' +
        2 * round.holes + ' − ' + round.points + ' = ' + result.adjustedGross]);
    }
    const pcc = round.pcc === 0 ? '' : ' − ' + operand(result.pcc, nine ? 1 : 0);
    const formula = '113 / ' + slope + ' × (' + result.adjustedGross + ' − ' + format(cr, 1) + pcc + ')';
    if (nine) {
      steps.push(['Gespielte 9 Löcher', formula + ' ≈ ' + format(result.played, 2)]);
      steps.push(['Erwartet für die anderen 9', '(' + format(round.handicapIndex, 1) + ' × 1,04 + 2,4) / 2 ≈ ' +
        format(result.expected, 2)]);
      steps.push(['Summe, gerundet', format(result.differential, 1)]);
    } else {
      steps.push(['Differential, gerundet', formula + ' ≈ ' + format(result.differential, 1)]);
    }
    return steps;
  }

  function renderResult(selection) {
    const { round, missing, invalid } = readRound(selection);
    const complete = missing.length === 0 && invalid.length === 0;
    const result = complete ? Differential.calculate(round) : null;
    byId('differential').textContent = complete ? format(result.differential, 1) : '–';
    byId('title-result').textContent = complete ? format(result.differential, 1) : '';
    byId('comparison').textContent = complete && round.handicapIndex !== undefined
      ? comparisonText(round.handicapIndex, result.differential) : '';
    byId('missing').textContent = invalid.length > 0 ? invalid.join(' ')
      : missing.length > 0 ? 'Es fehlt noch: ' + missing.join(', ') : '';
    byId('steps').replaceChildren(...(complete ? calculationSteps(round, result) : [])
      .flatMap(([term, text]) => [el('dt', '', [term]), el('dd', '', [text])]));
  }

  function renderRatings(selection) {
    const club = selectedClub();
    if (!club) return;
    const link = el('a', '', [club.source.label]);
    link.href = club.source.url;
    byId('source').replaceChildren('Quelle: ', link, ', Stand ' + club.source.date + '.');

    byId('rating-tables').replaceChildren(...club.courses.map((course) => {
      const rows = Object.keys(GENDER_NAMES).flatMap((gender) => course[gender].map((tee) => {
        const row = el('tr', '', [
          el('th', '', [el('span', 'tee-name', [
            el('span', 'dot ' + tee.color), GENDER_NAMES[gender] + ' ' + TEE_NAMES[tee.color],
          ])]),
          el('td', '', [format(tee.cr, 1)]),
          el('td', '', [String(tee.slope)]),
          el('td', '', [String(tee.par)]),
        ]);
        row.firstChild.scope = 'row';
        if (tee === selection.tee) row.setAttribute('aria-current', 'true');
        return row;
      }));
      const head = el('tr', '', ['Abschlag', 'CR', 'Slope', 'Par'].map((title) => {
        const cell = el('th', '', [title]);
        cell.scope = 'col';
        return cell;
      }));
      return el('table', '', [
        el('caption', '', [course.name + ' (' + course.holes + ' Loch)']),
        el('thead', '', [head]),
        el('tbody', '', rows),
      ]);
    }));
  }

  function update() {
    const selection = currentSelection();
    saveState();
    renderSelection(selection);
    renderScoreInputs(selection);
    renderRatings(selection);
    renderResult(selection);
  }

  // ---------- Events ----------

  [...CLUBS, { id: CUSTOM_CLUB_ID, name: 'Anderer Platz' }].forEach((club) => {
    const option = el('option', '', [club.name]);
    option.value = club.id;
    clubSelect.append(option);
  });
  clubSelect.value = state.clubId;
  clubSelect.addEventListener('change', () => {
    state.clubId = clubSelect.value;
    update();
  });

  function bindInput(input, onInput) {
    input.addEventListener('input', () => {
      onInput(input.value);
      saveState();
      renderResult(currentSelection());
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') input.blur(); // closes the on-screen keyboard
    });
  }

  scoreInput.value = '';
  bindInput(scoreInput, () => {});
  indexInput.value = state.index;
  bindInput(indexInput, (value) => { state.index = value; });
  Object.entries(customInputs).forEach(([key, input]) => {
    input.value = state.custom[key];
    bindInput(input, (value) => { state.custom[key] = value; });
  });

  update();
})();
