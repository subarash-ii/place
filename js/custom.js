// jQuery
(function ($) {

  'use strict';

    $(window).load(function() {
      // PRE LOADER
      $('.preloader').fadeOut(1000); // set duration in brackets
    });

    // BACKGROUND SLIDER
    // Slides are baked as black/gold duotone in images/bg (16:9 for landscape)
    // and images/bg/mobile (9:16 portrait crops for phones/small screens).
    var portrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
    var slideDir = portrait ? 'images/bg/mobile/' : 'images/bg/';
    var slideFiles = [
        '28-dramatic-light.jpg',
        '13-nene-hanako-warm.jpg',
        '08-ikanai-de-1.jpg',
        '31-nene-jars.jpg',
        '27-night-city.jpg',
        '05-nene-red-dress.jpg',
        '29-classroom-window.jpg',
        '22-nene-bokeh-dark.jpg',
        '07-manga-closeup.jpg',
        '11-nene-table-red.jpg',
        '32-night-lanterns.jpg',
        '30-closeup-nene.jpg',
    ];
    $('body').vegas({
        slides: slideFiles.map(function (name) {
            return { src: slideDir + name };
        }),
        delay: 8000, // delay between slide transition
        timer: false, // disable timer
        shuffle: true, // shuffle images
        firstTransition: 'fade', // fade into first slide
        firstTransitionDuration: 5000, // ^ lasts five seconds
        transition: 'blur', // blur transition for rest of slides
        transitionDuration: 2000 // ^ lasts two seconds
    });

    // PARALLAX (desktop only, freezes on touch devices)
    if (!window.matchMedia('(hover: none), (pointer: coarse)').matches) {
      $('.home-info').tilt({
        maxTilt: 6, // max tilt
        scale: 1, // no zoom, keeps the card-like layout steady
        perspective: 900, // tilt agressiveness
        speed: 3000, // enter/exit anim speed
      });
    }
})(jQuery);

// GITHUB STATS
(function () {
  'use strict';

  var USER = 'subarash-ii';
  var CACHE_KEY = 'gh-stats:' + USER;
  var CACHE_TTL = 10 * 60 * 1000; // 10 minutes

  function formatCount(n) {
    if (typeof n !== 'number' || !isFinite(n)) return;
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function setValue(id, value) {
    var el = document.getElementById(id);
    var text = formatCount(value);
    if (el && text !== undefined) el.textContent = text;
  }

  function render(stats) {
    setValue('stat-stars', stats.stars);
    setValue('stat-commits', stats.commits);
    setValue('stat-prs', stats.prs);
    setValue('stat-issues', stats.issues);
    setValue('stat-repos', stats.repos);
  }

  function getJSON(url, headers) {
    var opts = { headers: Object.assign({ Accept: 'application/vnd.github+json' }, headers || {}) };
    return fetch(url, opts).then(function (res) {
      if (!res.ok) throw new Error(url + ' -> ' + res.status);
      return res.json();
    });
  }

  function fetchStats() {
    var base = 'https://api.github.com';
    var jobs = [
      getJSON(base + '/users/' + USER),
      getJSON(base + '/users/' + USER + '/repos?per_page=100&type=owner'),
      getJSON(base + '/search/issues?q=' + encodeURIComponent('author:' + USER + ' type:pr') + '&per_page=1'),
      getJSON(base + '/search/issues?q=' + encodeURIComponent('author:' + USER + ' type:issue') + '&per_page=1'),
      getJSON(base + '/search/commits?q=' + encodeURIComponent('author:' + USER) + '&per_page=1')
    ];

    return Promise.allSettled(jobs).then(function (results) {
      var stats = {};
      if (results[0].status === 'fulfilled') stats.repos = results[0].value.public_repos;
      if (results[1].status === 'fulfilled') {
        stats.stars = results[1].value.reduce(function (sum, repo) {
          return sum + (repo.stargazers_count || 0);
        }, 0);
      }
      if (results[2].status === 'fulfilled') stats.prs = results[2].value.total_count;
      if (results[3].status === 'fulfilled') stats.issues = results[3].value.total_count;
      if (results[4].status === 'fulfilled') stats.commits = results[4].value.total_count;
      return stats;
    });
  }

  var cached = null;
  try {
    cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
  } catch (e) {
    cached = null;
  }

  if (cached && Date.now() - cached.time < CACHE_TTL) {
    render(cached.stats);
    return;
  }

  fetchStats().then(function (stats) {
    render(stats);
    if (Object.keys(stats).length === 5) {
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), stats: stats }));
      } catch (e) {
        /* storage unavailable, ignore */
      }
    }
  }).catch(function () {
    /* network/rate limit: keep the dashes */
  });
})();

// MUSIC PLAYER
// Add tracks below, e.g. { title: 'Artist - Track', src: 'music/track.mp3' },
// and drop the audio files into the music/ folder. An empty list keeps the player idle.
(function () {
  'use strict';

  var tracks = [
    // { title: 'Artist - Track', src: 'music/track.mp3' },
  ];

  var audio = document.getElementById('music');
  var player = document.getElementById('player');
  if (!audio || !player) return;

  var titleEl = document.getElementById('player-title');
  var subEl = document.getElementById('player-sub');
  var currentEl = document.getElementById('player-current');
  var totalEl = document.getElementById('player-total');
  var fillEl = document.getElementById('player-fill');
  var barEl = document.getElementById('player-bar');
  var toggleBtn = player.querySelector('[data-action="toggle"]');
  var prevBtn = player.querySelector('[data-action="prev"]');
  var nextBtn = player.querySelector('[data-action="next"]');
  var toggleIcon = document.getElementById('player-toggle-icon');
  var buttons = player.querySelectorAll('.player-btn');

  var index = 0;
  var loadedIndex = -1;

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateProgress() {
    var dur = audio.duration;
    var cur = audio.currentTime || 0;
    var pct = isFinite(dur) && dur > 0 ? (cur / dur) * 100 : 0;
    fillEl.style.width = pct + '%';
    barEl.setAttribute('aria-valuenow', String(Math.round(pct)));
    currentEl.textContent = formatTime(cur);
    totalEl.textContent = formatTime(dur);
  }

  function updateTrackLabel() {
    var track = tracks[index];
    titleEl.textContent = track.title || track.src.split('/').pop();
    subEl.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(tracks.length).padStart(2, '0');
  }

  function play() {
    var promise = audio.play();
    if (promise && promise.catch) promise.catch(function () { /* autoplay blocked or file missing */ });
  }

  function load(trackIndex, autoplay) {
    loadedIndex = trackIndex;
    audio.src = tracks[trackIndex].src;
    audio.load();
    updateTrackLabel();
    updateProgress();
    if (autoplay) play();
  }

  function toggle() {
    if (loadedIndex !== index) {
      load(index, true);
      return;
    }
    if (audio.paused) play(); else audio.pause();
  }

  function step(delta) {
    if (!tracks.length) return;
    var shouldPlay = loadedIndex === -1 || !audio.paused;
    index = (index + delta + tracks.length) % tracks.length;
    load(index, shouldPlay);
  }

  function setIcon(state) {
    // state: 'play' | 'pause'
    toggleIcon.classList.toggle('fa-play', state === 'play');
    toggleIcon.classList.toggle('fa-pause', state === 'pause');
    toggleBtn.setAttribute('aria-label', state === 'play' ? 'Play' : 'Pause');
  }

  // No tracks configured yet: show the idle state.
  if (!tracks.length) {
    titleEl.textContent = 'no tracks yet';
    subEl.textContent = 'playlist is empty';
    barEl.setAttribute('data-empty', 'true');
    return;
  }

  buttons.forEach(function (btn) { btn.disabled = false; });
  barEl.setAttribute('data-empty', 'false');
  updateTrackLabel();
  updateProgress();

  toggleBtn.addEventListener('click', toggle);
  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });

  audio.addEventListener('play', function () { setIcon('pause'); });
  audio.addEventListener('pause', function () { setIcon('play'); });
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', updateProgress);
  audio.addEventListener('ended', function () { step(1); });

  function seekFromEvent(e) {
    if (!isFinite(audio.duration) || audio.duration <= 0) return;
    var rect = barEl.getBoundingClientRect();
    var ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
  }

  barEl.addEventListener('click', seekFromEvent);
  barEl.addEventListener('keydown', function (e) {
    if (!isFinite(audio.duration) || audio.duration <= 0) return;
    if (e.key === 'ArrowRight') {
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
      e.preventDefault();
    } else if (e.key === 'ArrowLeft') {
      audio.currentTime = Math.max(0, audio.currentTime - 5);
      e.preventDefault();
    }
  });
})();
