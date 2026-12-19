/* Course data. To add a club, append an entry; no other file needs to change. */
(function (global) {
  'use strict';

  function tee(color, cr, slope, par) {
    return { color, cr, slope, par };
  }

  /*
   * color: key of TEE_NAMES in app.js (white, yellow, blue, red, green)
   * nines: ids of the two 9-hole loops of an 18-hole course (any order). Only for clubs that
   *   rate every combination, including the same loop twice: the app then asks for the two loops
   *   separately. Without it there is one button per course, and none for a single course.
   * cr / slope / par: values for the number of holes of that course (9-hole CR for 9 holes)
   */
  global.CLUBS = [
    {
      id: 'velderhof',
      name: 'GC Velderhof',
      source: {
        label: 'Vorgabentabellen des Clubs',
        url: 'https://velderhof.de/die-27-loch-anlage/',
        date: 'August 2024',
      },
      courses: [
        {
          id: 'gruen-gelb', nines: ['gruen', 'gelb'], name: 'Grün/Gelb', holes: 18,
          men: [tee('white', 72.8, 125, 72), tee('yellow', 71.4, 127, 72), tee('red', 67.8, 119, 69)],
          women: [tee('blue', 77.7, 130, 72), tee('red', 73.5, 123, 72)],
        },
        {
          id: 'rot-gelb', nines: ['rot', 'gelb'], name: 'Rot/Gelb', holes: 18,
          men: [tee('white', 73.6, 124, 72), tee('yellow', 71.6, 126, 72), tee('red', 67.7, 118, 70)],
          women: [tee('blue', 77.8, 129, 72), tee('red', 73.2, 125, 72)],
        },
        {
          id: 'rot-gruen', nines: ['rot', 'gruen'], name: 'Rot/Grün', holes: 18,
          men: [tee('white', 73.4, 122, 72), tee('yellow', 72.0, 125, 72), tee('red', 67.9, 115, 69), tee('green', 57.8, 86, 61)],
          women: [tee('blue', 77.9, 128, 72), tee('red', 73.5, 125, 72), tee('green', 59.2, 91, 61)],
        },
        {
          id: 'gruen-gruen', nines: ['gruen', 'gruen'], name: 'Grün/Grün', holes: 18,
          men: [tee('white', 72.6, 123, 72), tee('yellow', 71.8, 126, 72), tee('red', 68.0, 116, 68), tee('green', 57.8, 89, 58)],
          women: [tee('blue', 77.8, 129, 72), tee('red', 73.8, 124, 72), tee('green', 59.6, 87, 58)],
        },
        {
          id: 'gelb-gelb', nines: ['gelb', 'gelb'], name: 'Gelb/Gelb', holes: 18,
          men: [tee('white', 73.0, 126, 72), tee('yellow', 71.0, 128, 72), tee('red', 67.6, 122, 70)],
          women: [tee('blue', 77.6, 131, 72), tee('red', 73.2, 122, 72)],
        },
        {
          id: 'rot-rot', nines: ['rot', 'rot'], name: 'Rot/Rot', holes: 18,
          men: [tee('white', 74.2, 122, 72), tee('yellow', 72.2, 124, 72), tee('red', 67.8, 115, 70), tee('green', 57.8, 83, 64)],
          women: [tee('blue', 78.0, 127, 72), tee('red', 73.2, 126, 72), tee('green', 58.8, 94, 64)],
        },
        {
          id: 'gruen', name: 'Grün', holes: 9,
          men: [tee('white', 36.3, 122, 36), tee('yellow', 35.9, 126, 36), tee('red', 34.0, 116, 34), tee('green', 28.9, 89, 29)],
          women: [tee('blue', 38.9, 129, 36), tee('red', 36.9, 124, 36), tee('green', 29.8, 88, 29)],
        },
        {
          id: 'gelb', name: 'Gelb', holes: 9,
          men: [tee('white', 36.5, 126, 36), tee('yellow', 35.5, 128, 36), tee('red', 33.8, 122, 35)],
          women: [tee('blue', 38.8, 131, 36), tee('red', 36.6, 122, 36)],
        },
        {
          id: 'rot', name: 'Rot', holes: 9,
          men: [tee('white', 37.1, 122, 36), tee('yellow', 36.1, 124, 36), tee('red', 33.9, 115, 35), tee('green', 28.9, 82, 32)],
          women: [tee('blue', 39.0, 127, 36), tee('red', 36.6, 127, 36), tee('green', 29.4, 94, 32)],
        },
      ],
    },
    {
      id: 'dreihof',
      name: 'GC Landgut Dreihof',
      source: {
        label: 'Vorgabentabellen des Clubs',
        url: 'https://www.golf-absolute.de/landau-essingen/anlage/golfplatz/',
        date: '2024',
      },
      courses: [
        {
          id: 'a-b', name: 'A/B', holes: 18,
          men: [tee('yellow', 71.9, 133, 72), tee('red', 68.7, 123, 71)],
          women: [tee('red', 73.8, 128, 72)],
        },
        {
          id: 'a-c', name: 'A/C', holes: 18,
          men: [tee('yellow', 71.6, 132, 72), tee('red', 67.5, 122, 69)],
          women: [tee('red', 72.8, 126, 72)],
        },
        {
          id: 'b-c', name: 'B/C', holes: 18,
          men: [tee('yellow', 70.9, 131, 72), tee('red', 67.1, 116, 68)],
          women: [tee('red', 72.2, 125, 72)],
        },
        {
          id: 'a', name: 'A', holes: 9,
          men: [tee('yellow', 36.3, 135, 36), tee('red', 34.5, 128, 36)],
          women: [tee('red', 37.2, 130, 36)],
        },
        {
          id: 'b', name: 'B', holes: 9,
          men: [tee('yellow', 35.6, 131, 36), tee('red', 34.1, 116, 35)],
          women: [tee('red', 36.6, 128, 36)],
        },
        {
          id: 'c', name: 'C', holes: 9,
          men: [tee('yellow', 35.3, 131, 36), tee('red', 33.0, 116, 33)],
          women: [tee('red', 35.6, 123, 36)],
        },
      ],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
