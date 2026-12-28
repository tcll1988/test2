/* trial-sound.js — 只有试看页才需要：每课的录音收在一个文件里（sound/课号.json），打开那一课时取来。 */
(() => {
  'use strict';
  const media = HTMLMediaElement.prototype;
  const src = Object.getOwnPropertyDescriptor(media, 'src');
  const { play, load } = media;
  const urls = new Map(), jobs = {};
  const packOf = path => path.startsWith('audio/tap/') ? 'tap' : (path.match(/lesson(\d\d)\//) || [])[1];
  const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
  const get = name => jobs[name] ||= fetch(`sound/${name}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(list => { for (const [path, data] of list) urls.set(path, URL.createObjectURL(new Blob([bytes(data)], { type: 'audio/mpeg' }))); })
    .catch(() => { delete jobs[name]; });
  const film = path => jobs[path] ||= fetch(path).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(blob => {
    const url = URL.createObjectURL(new Blob([blob], { type: 'video/mp4' }));
    urls.set(path, url);
    document.querySelectorAll('video').forEach(v => { if (v.wanted === path && v.paused && !v.currentTime) src.set.call(v, url); });
  }).catch(() => { delete jobs[path]; });

  Object.defineProperty(media, 'src', { ...src, set(value) {
    const path = String(value).split('?')[0];
    this.wanted = path;
    if (urls.has(path)) src.set.call(this, urls.get(path));
    else if (path.startsWith('audio/')) get(packOf(path));      // 还没取到：play() 会等它
    else src.set.call(this, path);
  } });
  media.load = function () { if (!this.hasAttribute('src')) this.wanted = ''; return load.call(this); };
  media.play = function () {
    const path = this.wanted;
    if (!path?.startsWith('audio/') || src.get.call(this) === urls.get(path)) return play.call(this);
    return get(packOf(path)).then(() => {
      if (this.wanted !== path) throw new DOMException('', 'AbortError');
      const rate = this.playbackRate;
      if (urls.has(path)) src.set.call(this, urls.get(path));
      this.playbackRate = rate;
      return play.call(this);
    });
  };

  const lesson = () => (location.hash.match(/^#lesson\/(\d+)/) || [])[1]?.padStart(2, '0');
  const ready = () => { const id = lesson(); if (id) get(id).then(() => get('tap')); };
  addEventListener('hashchange', ready);
  ready();
  // 「役で会話する」和会話練習要在视频里跳着播：先把这一课的视频整个取来
  document.addEventListener('click', event => {
    if (lesson() && event.target.closest?.('.rp-entry, [data-v="practice"], [data-v="resume"], [data-v="resume-start"]')) film(`media/lesson/${lesson()}.mp4`);
  }, true);
})();
