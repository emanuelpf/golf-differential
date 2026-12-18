/* Pure calculation logic without DOM, used by the app and the tests. */
(function (global) {
  'use strict';

  const NEUTRAL_SLOPE = 113;
  const DEFAULT_TEES = { men: 'yellow', women: 'red' };

  // Absorbs binary floating point noise so that exact halves round up.
  const EPSILON = 1e-9;

  function roundHalfUp(value, decimals = 0) {
    const factor = 10 ** decimals;
    const rounded = Math.round(value * factor + EPSILON) / factor;
    return rounded === 0 ? 0 : rounded; // avoids -0
  }

  /** Handicap strokes for the given course; half the index is used for 9 holes. */
  function courseHandicap(handicapIndex, rating, holes) {
    const index = holes === 9 ? handicapIndex / 2 : handicapIndex;
    return roundHalfUp(index * rating.slope / NEUTRAL_SLOPE + rating.cr - rating.par);
  }

  /** Net double bogey is worth 0 points, so points convert exactly to adjusted gross score. */
  function adjustedGrossFromPoints(points, handicapStrokes, par, holes) {
    return par + handicapStrokes + 2 * holes - points;
  }

  /** Expected differential for the nine holes that were not played. */
  function expectedNineHoleDifferential(handicapIndex) {
    return (handicapIndex * 1.04 + 2.4) / 2;
  }

  /**
   * Score differential of one round.
   * round: { holes, rating: { cr, slope, par }, pcc, handicapIndex, adjustedGross | points }
   * handicapIndex is required for 9 holes and for points.
   */
  function calculate(round) {
    const { holes, rating, handicapIndex } = round;
    const usesPoints = round.points !== undefined;
    const handicapStrokes = usesPoints ? courseHandicap(handicapIndex, rating, holes) : null;
    const adjustedGross = usesPoints
      ? adjustedGrossFromPoints(round.points, handicapStrokes, rating.par, holes)
      : round.adjustedGross;
    const pcc = holes === 9 ? round.pcc / 2 : round.pcc;
    const played = (NEUTRAL_SLOPE / rating.slope) * (adjustedGross - rating.cr - pcc);
    const expected = holes === 9 ? expectedNineHoleDifferential(handicapIndex) : null;
    return {
      handicapStrokes,
      adjustedGross,
      pcc,
      played,
      expected,
      differential: roundHalfUp(played + (expected || 0), 1),
    };
  }

  /**
   * Highest adjusted gross score (and lowest points) whose differential does not exceed target.
   * plan: { holes, rating: { cr, slope, par }, handicapIndex, target }, PCC is assumed to be 0
   */
  function scoreForTarget(plan) {
    const { holes, rating, handicapIndex, target } = plan;
    const handicapStrokes = courseHandicap(handicapIndex, rating, holes);
    const differentialOf = (adjustedGross) =>
      calculate({ holes, rating, handicapIndex, pcc: 0, adjustedGross }).differential;
    let adjustedGross = adjustedGrossFromPoints(0, handicapStrokes, rating.par, holes);
    while (differentialOf(adjustedGross) > target) adjustedGross--;
    const points = adjustedGrossFromPoints(0, handicapStrokes, rating.par, holes) - adjustedGross;
    return { handicapStrokes, adjustedGross, points };
  }

  /**
   * Parses user input with decimal comma or point. A leading "+" marks a plus handicap
   * and yields a negative number. Returns null for empty input, NaN for invalid input.
   */
  function parseNumber(text) {
    const value = text.trim().replace(',', '.').replace('−', '-');
    if (value === '') return null;
    if (!/^[+-]?\d+(\.\d+)?$/.test(value)) return NaN;
    return value[0] === '+' ? -Number(value.slice(1)) : Number(value);
  }

  /** Finds the course made of the two given loops, whatever the order. */
  function findByNines(courses, nines) {
    if (!Array.isArray(nines)) return undefined;
    const key = [...nines].sort().join();
    return courses.find((c) => c.nines && [...c.nines].sort().join() === key);
  }

  /** Turns a wanted selection (possibly stale or incomplete) into one that exists. */
  function resolveSelection(club, wanted) {
    const holes = club.courses.some((c) => c.holes === wanted.holes) ? wanted.holes : club.courses[0].holes;
    const courses = club.courses.filter((c) => c.holes === holes);
    const byNines = findByNines(courses, wanted.nines);
    const course = byNines || courses.find((c) => c.id === wanted.courseId) || courses[0];
    const nines = byNines ? wanted.nines : course.nines || null; // keeps the order of play
    const gender = wanted.gender === 'women' ? 'women' : 'men';
    const tees = course[gender];
    const tee = tees.find((t) => t.color === wanted.teeColor) ||
      tees.find((t) => t.color === DEFAULT_TEES[gender]) || tees[0];
    return { holes, course, nines, gender, tee };
  }

  global.Differential = {
    roundHalfUp,
    courseHandicap,
    adjustedGrossFromPoints,
    expectedNineHoleDifferential,
    calculate,
    scoreForTarget,
    parseNumber,
    resolveSelection,
  };
})(typeof window !== 'undefined' ? window : globalThis);
