/* Tests for logic.js and courses.js – run by opening tests.html in a browser. */
(function () {
  'use strict';

  const results = [];

  function test(name, fn) {
    try {
      fn();
      results.push({ name, ok: true });
    } catch (e) {
      results.push({ name, ok: false, error: e.message });
    }
  }

  function assertEqual(actual, expected, message) {
    const a = JSON.stringify(actual), b = JSON.stringify(expected);
    if (a !== b) throw new Error((message ? message + ': ' : '') + 'expected ' + b + ', got ' + a);
  }

  function assert(value, message) {
    if (!value) throw new Error(message || 'expected true');
  }

  const velderhof = CLUBS.find((c) => c.id === 'velderhof');

  function rating(courseId, gender, color) {
    return velderhof.courses.find((c) => c.id === courseId)[gender].find((t) => t.color === color);
  }

  // ---------- Course data ----------

  // Expected values, one table row per tee: [handicap index from, to, course handicap]
  const TABLE_ROWS = {
    velderhof: {
      'gruen-gelb': {
        men: { white: [46.8, 47.6, 53], yellow: [46.4, 47.2, 52], red: [50.1, 50.9, 52] },
        women: { blue: [45.1, 45.8, 58], red: [47.8, 48.6, 54] },
      },
      'rot-gelb': {
        men: { white: [47.3, 48.2, 54], yellow: [46.6, 47.4, 52], red: [50.6, 51.5, 51] },
        women: { blue: [45.3, 46.1, 58], red: [47.3, 48.1, 54] },
      },
      'rot-gruen': {
        men: { white: [48.3, 49.1, 54], yellow: [47.5, 48.3, 53], red: [51.7, 52.6, 52], green: [52.2, 53.4, 37] },
        women: { blue: [45.6, 46.4, 58], red: [47.1, 47.9, 54], green: [52.6, 53.7, 41] },
      },
      'gruen-gruen': {
        men: { white: [47.7, 48.5, 53], yellow: [46.4, 47.2, 52], red: [51.2, 52.1, 53], green: [51.7, 52.9, 41] },
        women: { blue: [45.3, 46.1, 58], red: [47.2, 48.0, 54], green: [51.9, 53.1, 42] },
      },
      'gelb-gelb': {
        men: { white: [47.1, 47.9, 54], yellow: [45.5, 46.3, 51], red: [48.1, 48.9, 50] },
        women: { blue: [44.8, 45.6, 58], red: [48.5, 49.3, 54] },
      },
      'rot-rot': {
        men: { white: [48.5, 49.3, 55], yellow: [47.7, 48.5, 53], red: [51.8, 52.7, 51], green: [51.4, 52.6, 32] },
        women: { blue: [46.8, 47.6, 59], red: [47.0, 47.8, 54], green: [50.2, 51.3, 37] },
      },
      gruen: {
        men: { white: [50.4, 52.2, 28], yellow: [51.3, 53.0, 29], red: [51.7, 53.5, 27], green: [49.8, 52.3, 20] },
        women: { blue: [51.9, 53.6, 33], red: [52.2, 53.9, 30], green: [50.6, 53.1, 21] },
      },
      gelb: {
        men: { white: [52.1, 53.8, 30], yellow: [51.3, 52.9, 29], red: [51.4, 53.1, 27] },
        women: { blue: [51.3, 52.9, 33], red: [51.7, 53.5, 29] },
      },
      rot: {
        men: { white: [50.8, 52.6, 29], yellow: [51.8, 53.5, 29], red: [50.4, 52.2, 25], green: [48.6, 51.2, 15] },
        women: { blue: [50.8, 52.4, 32], red: [51.5, 53.2, 30], green: [50.8, 53.1, 19] },
      },
    },
    dreihof: {
      'a-b': { men: { yellow: [52.4, 53.1, 62], red: [52.2, 53.1, 55] }, women: { red: [52.8, 53.5, 62] } },
      'a-c': { men: { yellow: [53.0, 53.8, 62], red: [52.8, 53.7, 56] }, women: { red: [52.7, 53.5, 60] } },
      'b-c': { men: { yellow: [52.3, 53.1, 60], red: [53.0, 53.9, 54] }, women: { red: [52.8, 53.6, 59] } },
      a: { men: { yellow: [50.6, 52.2, 31], red: [51.3, 52.9, 28] }, women: { red: [51.0, 52.6, 31] } },
      b: { men: { yellow: [51.6, 53.3, 30], red: [51.5, 53.3, 26] }, women: { red: [51.1, 52.7, 30] } },
      c: { men: { yellow: [52.2, 53.8, 30], red: [51.7, 53.5, 27] }, women: { red: [51.3, 53.1, 28] } },
    },
  };

  CLUBS.forEach((club) => club.courses.forEach((course) => {
    test(club.name + ' ' + course.name + ' (' + course.holes + '): every tee matches the club table', () => {
      ['men', 'women'].forEach((gender) => {
        const rows = TABLE_ROWS[club.id][course.id][gender];
        assertEqual(course[gender].map((t) => t.color), Object.keys(rows), gender);
        course[gender].forEach((tee) => {
          const [from, to, strokes] = rows[tee.color];
          const label = gender + ' ' + tee.color + ' ';
          const at = (index) => Differential.courseHandicap(index, tee, course.holes);
          assertEqual(at(from), strokes, label + from);
          assertEqual(at(to), strokes, label + to);
          assertEqual(at(from - 0.1), strokes - 1, label + 'below ' + from);
          assertEqual(at(to + 0.1), strokes + 1, label + 'above ' + to);
        });
      });
    });
  }));

  test('low and plus handicaps match the club tables', () => {
    const at = (index, course, gender, color, holes) =>
      Differential.courseHandicap(index, rating(course, gender, color), holes);
    assertEqual(at(-4, 'gruen-gelb', 'men', 'yellow', 18), -5);
    assertEqual(at(-3.2, 'gruen-gelb', 'men', 'red', 18), -5);
    assertEqual(at(-4, 'rot-rot', 'men', 'green', 18), -9);
    assertEqual(at(-2.5, 'gruen', 'women', 'blue', 9), 1);
    assertEqual(at(-2.4, 'gruen', 'women', 'blue', 9), 2);
  });

  test('all clubs: unique ids, valid holes and plausible ratings', () => {
    assertEqual(new Set(CLUBS.map((c) => c.id)).size, CLUBS.length);
    CLUBS.forEach((club) => {
      assertEqual(new Set(club.courses.map((c) => c.id)).size, club.courses.length, club.id);
      club.courses.forEach((course) => {
        assert(course.holes === 9 || course.holes === 18, course.id);
        [...course.men, ...course.women].forEach((t) => {
          assert(t.slope >= 55 && t.slope <= 155, course.id + ' slope');
          assert(Math.abs(t.cr - t.par) < 8, course.id + ' cr/par');
        });
      });
    });
  });

  // ---------- Calculation ----------

  const yellow = rating('gruen-gelb', 'men', 'yellow'); // 71.4 / 127 / 72
  const nineYellow = rating('gelb', 'men', 'yellow'); // 35.5 / 128 / 36

  test('18 holes from adjusted gross score', () => {
    const r = Differential.calculate({ holes: 18, rating: yellow, pcc: 0, adjustedGross: 95 });
    assertEqual(r.differential, 21); // 113 / 127 * 23.6 = 20.998
    assertEqual(r.expected, null);
  });

  test('PCC is subtracted from the score', () => {
    const at = (pcc) => Differential.calculate({ holes: 18, rating: yellow, pcc, adjustedGross: 95 }).differential;
    assertEqual(at(2), 19.2); // 113 / 127 * 21.6 = 19.219
    assertEqual(at(-1), 21.9); // 113 / 127 * 24.6 = 21.888
  });

  test('score below course rating gives a negative differential', () => {
    assertEqual(Differential.calculate({ holes: 18, rating: yellow, pcc: 0, adjustedGross: 70 }).differential, -1.2);
  });

  test('18 holes from Stableford points', () => {
    // Course handicap 22, so 36 points mean a net par round: 72 + 22 = 94.
    const r = Differential.calculate({ holes: 18, rating: yellow, pcc: 0, handicapIndex: 20, points: 36 });
    assertEqual([r.handicapStrokes, r.adjustedGross, r.differential], [22, 94, 20.1]);
  });

  test('9 holes: played part plus expected part', () => {
    // 113 / 128 * 12.5 = 11.035; (20 * 1.04 + 2.4) / 2 = 11.6
    const r = Differential.calculate({ holes: 9, rating: nineYellow, pcc: 0, handicapIndex: 20, adjustedGross: 48 });
    assertEqual([r.expected, r.differential], [11.6, 22.6]);
  });

  test('9 holes: half of the PCC counts', () => {
    const r = Differential.calculate({ holes: 9, rating: nineYellow, pcc: 2, handicapIndex: 20, adjustedGross: 48 });
    assertEqual([r.pcc, r.differential], [1, 21.8]); // 10.152 + 11.6
  });

  test('9 holes from Stableford points', () => {
    // Course handicap 11, 18 points: 36 + 11 = 47.
    const r = Differential.calculate({ holes: 9, rating: nineYellow, pcc: 0, handicapIndex: 20, points: 18 });
    assertEqual([r.handicapStrokes, r.adjustedGross, r.differential], [11, 47, 21.8]);
  });

  test('Stableford conversion equals capping every hole at net double bogey', () => {
    // Independent hole-by-hole reference with pseudo-random rounds.
    let seed = 7;
    const random = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    const pars = [4, 4, 4, 3, 5, 4, 4, 3, 5, 5, 3, 4, 4, 4, 4, 3, 4, 5];
    for (let round = 0; round < 200; round++) {
      const strokes = random(64) - 5;
      let gross = 0, points = 0;
      pars.forEach((par, i) => {
        const received = Math.floor((strokes + 17 - i) / 18);
        const score = Math.max(1, par - 1 + random(8));
        gross += Math.min(score, par + received + 2);
        points += Math.max(0, par + received + 2 - score);
      });
      assertEqual(Differential.adjustedGrossFromPoints(points, strokes, 72, 18), gross, 'round ' + round);
    }
  });

  test('score for a target: 18 holes', () => {
    const plan = { holes: 18, rating: yellow, handicapIndex: 20, target: 20 };
    // 93 strokes give 19.2, 94 give 20.1
    assertEqual(Differential.scoreForTarget(plan), { handicapStrokes: 22, adjustedGross: 93, points: 37 });
    assertEqual(Differential.scoreForTarget({ ...plan, target: 20.1 }).adjustedGross, 94);
  });

  test('score for a target: best score that still reaches it, on every tee', () => {
    CLUBS.flatMap((club) => club.courses).forEach((course) => [...course.men, ...course.women].forEach((tee) => {
      for (let index = -4; index <= 54; index += 0.7) {
        const handicapIndex = Differential.roundHalfUp(index, 1);
        const round = { holes: course.holes, rating: tee, handicapIndex, pcc: 0 };
        const r = Differential.scoreForTarget({ ...round, target: handicapIndex });
        const label = course.id + ' ' + tee.color + ' ' + handicapIndex;
        const at = (points) => Differential.calculate({ ...round, points });
        assertEqual(at(r.points).adjustedGross, r.adjustedGross, label);
        assert(at(r.points).differential <= handicapIndex, label + ' reaches target');
        assert(r.points === 0 || at(r.points - 1).differential > handicapIndex, label + ' is the limit');
      }
    }));
  });

  test('score for a target: an easy target never asks for negative points', () => {
    const r = Differential.scoreForTarget({ holes: 18, rating: yellow, handicapIndex: 5, target: 54 });
    assertEqual([r.points, r.adjustedGross], [0, 113]); // 72 + 5 + 36
  });

  test('rounding: halves go up, no negative zero', () => {
    assertEqual(Differential.roundHalfUp(1.005, 2), 1.01);
    assertEqual(Differential.roundHalfUp(20.25, 1), 20.3);
    assertEqual(Differential.roundHalfUp(-1.25, 1), -1.2);
    assert(Object.is(Differential.roundHalfUp(-0.01, 1), 0));
  });

  // ---------- Input and selection ----------

  test('parseNumber accepts comma, point, sign and plus handicaps', () => {
    const parse = Differential.parseNumber;
    assertEqual([' 18,4 ', '18.4', '95', '-2,0', '−2', '+2,1'].map(parse), [18.4, 18.4, 95, -2, -2, -2.1]);
    assertEqual(parse('  '), null);
    ['abc', '1,2,3', '12a', ',', '1e3'].forEach((t) => assert(Number.isNaN(parse(t)), t));
  });

  function resolve(wanted) {
    const s = Differential.resolveSelection(velderhof, wanted);
    return [s.holes, s.course.id, s.gender, s.tee.color];
  }

  test('default selection is men, yellow', () => {
    assertEqual(resolve({}), [18, 'gruen-gelb', 'men', 'yellow']);
    assertEqual(resolve({ holes: 9 }), [9, 'gruen', 'men', 'yellow']);
  });

  test('two loops find their course in any order, every combination exists', () => {
    const loops = velderhof.courses.filter((c) => c.holes === 9).map((c) => c.id);
    loops.forEach((a) => loops.forEach((b) => {
      const s = Differential.resolveSelection(velderhof, { holes: 18, nines: [a, b] });
      assertEqual([...s.course.nines].sort(), [a, b].sort());
      assertEqual(s.nines, [a, b], 'order of play');
    }));
    const s = Differential.resolveSelection(velderhof, { holes: 18, nines: ['rot', 'x'] });
    assertEqual([s.course.id, s.nines], ['gruen-gelb', ['gruen', 'gelb']], 'unknown loop');
    assertEqual(Differential.resolveSelection(velderhof, { holes: 9, nines: ['rot', 'rot'], courseId: 'gelb' }).course.id, 'gelb');
  });

  test('loops of another club fall back to the first course', () => {
    const dreihof = CLUBS.find((c) => c.id === 'dreihof');
    const s = Differential.resolveSelection(dreihof, { holes: 18, nines: ['gruen', 'rot'], gender: 'women', teeColor: 'blue' });
    assertEqual([s.course.id, s.nines, s.tee.color], ['a-b', null, 'red']);
  });

  test('clubs with separate loops rate every combination', () => {
    CLUBS.filter((club) => club.courses.some((c) => c.nines)).forEach((club) => {
      const loops = club.courses.filter((c) => c.holes === 9).map((c) => c.id);
      loops.forEach((a) => loops.forEach((b) => {
        assertEqual(Differential.resolveSelection(club, { holes: 18, nines: [a, b] }).nines, [a, b], club.id);
      }));
    });
  });

  test('valid selection is kept, unavailable parts fall back', () => {
    assertEqual(resolve({ holes: 18, courseId: 'rot-gruen', gender: 'women', teeColor: 'green' }),
      [18, 'rot-gruen', 'women', 'green']);
    assertEqual(resolve({ holes: 18, courseId: 'rot-gelb', gender: 'men', teeColor: 'green' }),
      [18, 'rot-gelb', 'men', 'yellow'], 'no green tee');
    assertEqual(resolve({ holes: 18, courseId: 'rot-gelb', gender: 'women', teeColor: 'yellow' }),
      [18, 'rot-gelb', 'women', 'red'], 'no yellow tee for women');
    assertEqual(resolve({ holes: 9, courseId: 'rot-gelb' }), [9, 'gruen', 'men', 'yellow'], '18-hole course');
  });

  // ---------- Output ----------
  const failed = results.filter((r) => !r.ok);
  const status = document.getElementById('status');
  status.textContent = failed.length === 0
    ? 'All ' + results.length + ' tests passed'
    : failed.length + ' of ' + results.length + ' tests failed';
  status.className = failed.length === 0 ? 'ok' : 'failed';
  document.title = (failed.length === 0 ? '✔ ' : '✘ ') + document.title;

  const list = document.getElementById('results');
  results.forEach((r) => {
    const li = document.createElement('li');
    li.className = r.ok ? 'ok' : 'failed';
    li.textContent = (r.ok ? '✔ ' : '✘ ') + r.name + (r.ok ? '' : ' – ' + r.error);
    list.append(li);
  });
})();
