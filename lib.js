// Amer Karim Spaced Repetition - when each card comes back, from how well you knew it (no DOM)
(function (root) {
  'use strict';

  var MIN_EASE = 1.3;
  var DEFAULT_EASE = 2.5;

  function quality(q) {
    var n = Number(q);
    if (!isFinite(n) || Math.floor(n) !== n || n < 0 || n > 5) {
      throw new Error('التقييم لازم يكون رقم صحيح من 0 لـ 5');
    }
    return n;
  }

  function positive(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function parseDate(iso) {
    var s = String(iso === undefined || iso === null ? '' : iso).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('التاريخ لازم يكون بالشكل YYYY-MM-DD');
    var d = new Date(s + 'T00:00:00Z');
    if (isNaN(d.getTime())) throw new Error('تاريخ غير صحيح: ' + s);
    return d;
  }

  function formatDate(d) {
    var y = d.getUTCFullYear();
    var m = d.getUTCMonth() + 1;
    var day = d.getUTCDate();
    return y + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  // A date a number of days later, counted in whole days so months and leap years take care of themselves.
  function addDays(iso, days) {
    var d = parseDate(iso);
    var n = Number(days);
    if (!isFinite(n) || Math.floor(n) !== n) throw new Error('عدد الأيام لازم يكون رقم صحيح');
    d.setUTCDate(d.getUTCDate() + n);
    return formatDate(d);
  }

  // The new ease factor after an answer. Anything below 3 counts as a failure and resets the card.
  function nextEase(ease, q) {
    var e = positive(ease, 'معامل السهولة');
    var qualityValue = quality(q);
    var updated = e + (0.1 - (5 - qualityValue) * (0.08 + (5 - qualityValue) * 0.02));
    return Math.max(MIN_EASE, Number(updated.toFixed(4)));
  }

  // The interval in days the card comes back after, and the card's new state.
  function review(card, q, today) {
    var c = card || {};
    var qualityValue = quality(q);
    var ease = c.ease === undefined ? DEFAULT_EASE : positive(c.ease, 'معامل السهولة');
    var repetitions = c.repetitions === undefined ? 0 : Number(c.repetitions);
    var interval = c.interval === undefined ? 0 : Number(c.interval);
    var due = today === undefined ? null : parseDate(today) && String(today);

    var newEase = nextEase(ease, qualityValue);
    var newInterval;
    var newRepetitions;
    if (qualityValue < 3) {
      newRepetitions = 0;
      newInterval = 1;
    } else {
      newRepetitions = repetitions + 1;
      if (newRepetitions === 1) newInterval = 1;
      else if (newRepetitions === 2) newInterval = 6;
      else newInterval = Math.round(interval * newEase);
    }
    return {
      ease: newEase,
      repetitions: newRepetitions,
      interval: newInterval,
      lapsed: qualityValue < 3,
      due: due === null ? null : addDays(due, newInterval)
    };
  }

  // A whole deck worked through one day: the cards due on that day are reviewed and the next date is set.
  function reviewDay(deck, today) {
    if (!Array.isArray(deck) || deck.length === 0) throw new Error('مفيش كروت في المجموعة');
    var date = parseDate(today) && String(today);
    var due = deck.filter(function (card) {
      return !card.due || card.due <= date;
    });
    return {
      today: date,
      dueCount: due.length,
      cards: deck.map(function (card) {
        var isDue = !card.due || card.due <= date;
        return { id: card.id, due: card.due || null, isDue: isDue };
      })
    };
  }

  // The days between two dates, which is how late or early a card is.
  function daysBetween(fromIso, toIso) {
    var a = parseDate(fromIso), b = parseDate(toIso);
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  var api = {
    MIN_EASE: MIN_EASE,
    DEFAULT_EASE: DEFAULT_EASE,
    addDays: addDays,
    nextEase: nextEase,
    review: review,
    reviewDay: reviewDay,
    daysBetween: daysBetween
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SpacedRepetition = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);