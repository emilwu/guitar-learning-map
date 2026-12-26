/* 抓歌／採譜附錄：Web Audio 點擊發聲。不依賴外部音檔。 */
(function () {
  "use strict";

  var NOTE_INDEX = {
    C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5,
    "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11
  };

  var CHORDS = {
    G: ["G2", "D3", "G3", "B3", "D4"],
    Gm: ["G2", "D3", "G3", "Bb3", "D4"],
    Em: ["E2", "B2", "E3", "G3", "B3"],
    Em7: ["E2", "B2", "E3", "G3", "D4"],
    Am: ["A2", "E3", "A3", "C4", "E4"],
    D: ["D3", "A3", "D4", "F#4"],
    D7: ["D3", "A3", "C4", "F#4"],
    E: ["E2", "B2", "E3", "G#3", "B3"],
    Cmaj7: ["C3", "G3", "B3", "E4"],
    Bm: ["B2", "F#3", "B3", "D4"],
    Fmaj7: ["F2", "C3", "F3", "A3", "E4"],
    Ebmaj7: ["Eb3", "G3", "Bb3", "D4"]
  };

  var DEMO_BARS = [
    {
      chord: "G", roman: "I", bass: "G2",
      notes: [
        { name: "B4", degree: "3", role: "chord", label: "骨架" },
        { name: "A4", degree: "2", role: "pass", label: "經過" },
        { name: "G4", degree: "1", role: "chord", label: "骨架" },
        { name: "D4", degree: "5", role: "chord", label: "骨架" }
      ]
    },
    {
      chord: "Em", roman: "vi", bass: "E2",
      notes: [
        { name: "B4", degree: "3", role: "chord", label: "骨架" },
        { name: "A4", degree: "2", role: "pass", label: "經過" },
        { name: "G4", degree: "1", role: "chord", label: "骨架" },
        { name: "E4", degree: "6", role: "chord", label: "骨架" }
      ]
    },
    {
      chord: "Am", roman: "ii", bass: "A2",
      notes: [
        { name: "C5", degree: "4", role: "chord", label: "骨架" },
        { name: "B4", degree: "3", role: "pass", label: "經過" },
        { name: "A4", degree: "2", role: "chord", label: "骨架" },
        { name: "E4", degree: "6", role: "chord", label: "骨架" }
      ]
    },
    {
      chord: "D", roman: "V", bass: "D2",
      notes: [
        { name: "A4", degree: "2", role: "chord", label: "骨架" },
        { name: "G4", degree: "1", role: "pass", label: "經過" },
        { name: "F#4", degree: "7", role: "chord", label: "骨架" },
        { name: "D4", degree: "5", role: "chord", label: "骨架" }
      ]
    }
  ];

  var PRECHORUS = [
    { chord: "E", roman: "V/ii", bass: "E2", hint: "G♯ 拉向 Am" },
    { chord: "Am", roman: "ii", bass: "A2", hint: "落點" },
    { chord: "Cmaj7", roman: "IV", bass: "C3", hint: "順階" },
    { chord: "D", roman: "V", bass: "D3", hint: "屬和弦" }
  ];

  var INTERLUDE = [
    { chord: "Fmaj7", roman: "♭VII", bass: "F2", hint: "借用" },
    { chord: "Em", roman: "vi", bass: "E2", hint: "下行" },
    { chord: "Ebmaj7", roman: "♭VI", bass: "Eb2", hint: "半音" },
    { chord: "D7", roman: "V7", bass: "D2", hint: "屬七" }
  ];

  var ctx = null;
  var master = null;
  var playToken = 0;
  var activeButtons = [];

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function nameToMidi(name) {
    var match = /^([A-G](?:#|b)?)(-?\d)$/.exec(name);
    if (!match) throw new Error("bad note " + name);
    return (parseInt(match[2], 10) + 1) * 12 + NOTE_INDEX[match[1]];
  }

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function setStatus(text) {
    var el = document.getElementById("audio-status");
    if (el) el.textContent = text;
  }

  function markPlaying(btn, on) {
    if (!btn) return;
    btn.classList.toggle("is-playing", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    if (on) activeButtons.push(btn);
  }

  function clearPlaying() {
    activeButtons.forEach(function (btn) {
      btn.classList.remove("is-playing");
      btn.setAttribute("aria-pressed", "false");
    });
    activeButtons = [];
    document.querySelectorAll(".is-live").forEach(function (node) {
      node.classList.remove("is-live");
    });
  }

  function stopAll() {
    playToken += 1;
    if (master && ctx) {
      master.disconnect();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    clearPlaying();
    setStatus("已停止。");
  }

  function pluck(freq, time, dur, gain, type) {
    var audio = ensureCtx();
    var osc = audio.createOscillator();
    var osc2 = audio.createOscillator();
    var filter = audio.createBiquadFilter();
    var amp = audio.createGain();
    osc.type = type || "triangle";
    osc2.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);
    filter.type = "lowpass";
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(Math.min(3200, freq * 8), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.6), time + dur);
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.exponentialRampToValueAtTime(gain, time + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.12, dur));
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(amp);
    amp.connect(master);
    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  }

  function playNoteName(name, time, dur, gain) {
    pluck(midiToFreq(nameToMidi(name)), time, dur, gain || 0.16, "triangle");
  }

  function playChordName(name, time, dur, gain) {
    var notes = CHORDS[name];
    if (!notes) return;
    notes.forEach(function (note, i) {
      playNoteName(note, time + i * 0.012, dur, (gain || 0.09) * (i === 0 ? 1.15 : 1));
    });
  }

  function later(token, ms, fn) {
    window.setTimeout(function () {
      if (token !== playToken) return;
      fn();
    }, ms);
  }

  function currentTempo() {
    var slow = document.getElementById("tempo-slow");
    return slow && slow.getAttribute("aria-pressed") === "true" ? 36 : 56;
  }

  function beatSec() {
    return 60 / currentTempo();
  }

  function playTone(name, btn) {
    stopAll();
    var token = playToken;
    markPlaying(btn, true);
    ensureCtx();
    playNoteName(name, ctx.currentTime + 0.02, 1.1, 0.2);
    setStatus("播放 " + name.replace(/\d+$/, "") + "。");
    later(token, 1200, function () {
      markPlaying(btn, false);
      setStatus("就緒。點一下即可發聲。");
    });
  }

  function playChord(name, btn, label) {
    stopAll();
    var token = playToken;
    markPlaying(btn, true);
    ensureCtx();
    playChordName(name, ctx.currentTime + 0.02, 1.6, 0.1);
    setStatus("播放 " + (label || name) + "。");
    later(token, 1700, function () {
      markPlaying(btn, false);
      setStatus("就緒。點一下即可發聲。");
    });
  }

  function playScale(btn) {
    stopAll();
    var token = playToken;
    markPlaying(btn, true);
    ensureCtx();
    var notes = ["G3", "A3", "B3", "C4", "D4", "E4", "F#4", "G4"];
    var start = ctx.currentTime + 0.03;
    notes.forEach(function (note, i) {
      playNoteName(note, start + i * 0.28, 0.32, 0.16);
    });
    setStatus("播放 G 大調音階：G A B C D E F♯ G。");
    later(token, 2500, function () {
      markPlaying(btn, false);
      setStatus("就緒。點一下即可發聲。");
    });
  }

  function highlightBar(index) {
    document.querySelectorAll("[data-bar]").forEach(function (node) {
      node.classList.toggle("is-live", Number(node.getAttribute("data-bar")) === index);
    });
  }

  function highlightNote(bar, beat) {
    document.querySelectorAll("[data-note]").forEach(function (node) {
      var live = Number(node.getAttribute("data-bar")) === bar && Number(node.getAttribute("data-beat")) === beat;
      node.classList.toggle("is-live", live);
    });
  }

  function playDemo(mode, btn, onlyBar) {
    stopAll();
    var token = playToken;
    markPlaying(btn, true);
    ensureCtx();
    var tempoBeat = beatSec();
    var start = ctx.currentTime + 0.05;
    var bars = typeof onlyBar === "number" ? [DEMO_BARS[onlyBar]] : DEMO_BARS;
    var offsetBars = typeof onlyBar === "number" ? onlyBar : 0;
    bars.forEach(function (bar, localIndex) {
      var barIndex = offsetBars + localIndex;
      var t0 = start + localIndex * 4 * tempoBeat;
      later(token, (t0 - ctx.currentTime) * 1000, function () {
        highlightBar(barIndex);
      });
      if (mode === "bass" || mode === "full" || mode === "chords") {
        playNoteName(bar.bass, t0, tempoBeat * 3.6, 0.18);
      }
      if (mode === "chords" || mode === "full") {
        playChordName(bar.chord, t0, tempoBeat * 3.7, 0.07);
      }
      bar.notes.forEach(function (note, beat) {
        var playMelody = mode === "melody" || mode === "full" || (mode === "skeleton" && note.role === "chord");
        if (!playMelody) return;
        var t = t0 + beat * tempoBeat;
        playNoteName(note.name, t, tempoBeat * 0.92, 0.17);
        later(token, (t - ctx.currentTime) * 1000, function () {
          highlightNote(barIndex, beat);
        });
      });
    });
    var totalMs = bars.length * 4 * tempoBeat * 1000 + 250;
    var labels = {
      melody: "示範旋律",
      skeleton: "強拍骨架音",
      bass: "低音線 G–E–A–D",
      chords: "完整和弦進行",
      full: "旋律＋和弦合奏"
    };
    setStatus("播放" + (labels[mode] || mode) + "（" + currentTempo() + " BPM，12/8）。");
    later(token, totalMs, function () {
      clearPlaying();
      markPlaying(btn, false);
      setStatus("播放結束。");
    });
  }

  function playSingleNote(barIndex, beat, btn) {
    stopAll();
    var token = playToken;
    markPlaying(btn, true);
    highlightBar(barIndex);
    highlightNote(barIndex, beat);
    ensureCtx();
    var note = DEMO_BARS[barIndex].notes[beat];
    playNoteName(note.name, ctx.currentTime + 0.02, 0.9, 0.2);
    setStatus("第 " + (barIndex + 1) + " 小節 · " + note.name.replace(/\d+$/, "") + " · " + note.degree + " 級 · " + note.label);
    later(token, 1000, function () {
      markPlaying(btn, false);
    });
  }

  function playProgression(rows, btn, title) {
    stopAll();
    var token = playToken;
    markPlaying(btn, true);
    ensureCtx();
    var tempoBeat = beatSec();
    var start = ctx.currentTime + 0.05;
    rows.forEach(function (row, i) {
      var t0 = start + i * 4 * tempoBeat;
      playNoteName(row.bass, t0, tempoBeat * 3.6, 0.18);
      playChordName(row.chord, t0, tempoBeat * 3.7, 0.08);
      later(token, (t0 - ctx.currentTime) * 1000, function () {
        document.querySelectorAll("[data-prog]").forEach(function (node) {
          node.classList.toggle("is-live", node.getAttribute("data-prog") === title + "-" + i);
        });
      });
    });
    setStatus("播放" + title + "。");
    later(token, rows.length * 4 * tempoBeat * 1000 + 250, function () {
      clearPlaying();
      setStatus("播放結束。");
    });
  }

  function playAb(chord, btn) {
    stopAll();
    var token = playToken;
    markPlaying(btn, true);
    ensureCtx();
    var t = ctx.currentTime + 0.03;
    playNoteName("B4", t, 2.3, 0.16);
    playChordName(chord, t, 2.3, 0.09);
    setStatus("固定旋律長音 B（3 級），底下配 " + chord + "。");
    later(token, 2500, function () {
      markPlaying(btn, false);
      setStatus("就緒。點一下即可發聲。");
    });
  }

  function renderScore() {
    var root = document.getElementById("demo-score");
    if (!root) return;
    root.innerHTML = DEMO_BARS.map(function (bar, barIndex) {
      var notes = bar.notes.map(function (note, beat) {
        return (
          '<button type="button" class="score-note role-' + note.role + '" data-note data-bar="' + barIndex + '" data-beat="' + beat + '">' +
            "<b>" + note.name.replace(/\d+$/, "") + "</b>" +
            "<span>" + note.degree + " 級</span>" +
            "<small>" + note.label + "</small>" +
          "</button>"
        );
      }).join("");
      return (
        '<article class="score-bar" data-bar="' + barIndex + '">' +
          '<header><button type="button" class="bar-play" data-play-bar="' + barIndex + '">第 ' + (barIndex + 1) + " 小節</button>" +
          "<strong>" + bar.chord + "</strong><span>" + bar.roman + "</span><em>低音 " + bar.bass.replace(/\d+$/, "") + "</em></header>" +
          '<div class="score-notes">' + notes + "</div>" +
        "</article>"
      );
    }).join("");
  }

  function bind() {
    renderScore();
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("button");
      if (!btn) return;
      if (btn.id === "audio-stop") {
        stopAll();
        return;
      }
      if (btn.dataset.tone) playTone(btn.dataset.tone, btn);
      else if (btn.dataset.chord) playChord(btn.dataset.chord, btn, btn.dataset.label);
      else if (btn.dataset.scale) playScale(btn);
      else if (btn.dataset.demo) playDemo(btn.dataset.demo, btn);
      else if (btn.dataset.playBar) playDemo("full", btn, Number(btn.dataset.playBar));
      else if (btn.hasAttribute("data-note")) playSingleNote(Number(btn.dataset.bar), Number(btn.dataset.beat), btn);
      else if (btn.dataset.ab) playAb(btn.dataset.ab, btn);
      else if (btn.dataset.progPlay === "prechorus") playProgression(PRECHORUS, btn, "導歌");
      else if (btn.dataset.progPlay === "interlude") playProgression(INTERLUDE, btn, "間奏");
      else if (btn.id === "tempo-full" || btn.id === "tempo-slow") {
        document.getElementById("tempo-full").setAttribute("aria-pressed", btn.id === "tempo-full" ? "true" : "false");
        document.getElementById("tempo-slow").setAttribute("aria-pressed", btn.id === "tempo-slow" ? "true" : "false");
        setStatus("速度改為 " + currentTempo() + " BPM。");
      }
    });
    setStatus("就緒。點一下即可發聲。第一次播放時瀏覽器會啟動音訊。");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
