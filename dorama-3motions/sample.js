/*
 * sample.js — 只有样本才需要的东西，正式网站不要用这个文件。
 *   1. 录音和视频直接用 dorama 网站上现有的（样本里没有再存一份）
 *   2. 学习记录和正式网站分开，在样本里点来点去不会改到学生网站的记录
 *   3. 单词页最后的两个游戏打开正式网站
 *   4. 首页上的说明，和左下角的「动效：开／关」
 */
(() => {
  'use strict';
  if (typeof document === 'undefined' || !document.querySelector) return;
  const settings = window.DORAMA_SAMPLE || {};

  // 1. 录音和视频的位置
  const shared = /^(audio\/|media\/(lesson|text-video)\/)/;
  const src = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
  if (settings.media && src) {
    Object.defineProperty(HTMLMediaElement.prototype, 'src', {
      ...src,
      set(value) { src.set.call(this, shared.test(value) ? settings.media + value : value); }
    });
  }

  // 2. 学习记录
  for (const name of ['getItem', 'setItem', 'removeItem']) {
    const original = Storage.prototype[name];
    Storage.prototype[name] = function (key, ...rest) { return original.call(this, `motion-sample:${key}`, ...rest); };
  }

  // 3. 游戏
  document.addEventListener('click', event => {
    const game = event.target.closest?.('.tab-game');
    if (game) game.href = `https://tcll1988.github.io/dorama/${game.getAttribute('href').replace(/^https:.*\/dorama\//, '')}`;
  }, true);

  // 4. 说明和开关
  document.addEventListener('DOMContentLoaded', () => {
    const motion = window.DoramaMotion;
    const note = document.createElement('section');
    note.className = 'sample-note';
    note.lang = 'zh-Hans';
    note.innerHTML = `
      <b>样本：dorama 的三个新动效</b>
      <ol>
        <li><b>原位展开：</b>点下面任意一课，小图原地放大成视频封面；点「‹ 一覧」，再缩回来。</li>
        <li><b>流体高亮：</b>进到课里，切换「本文・単語・文法」；再打开「設定」，换语速。</li>
        <li><b>按钮回弹：</b>按句子旁边的 ▶、「全文を聞く」和「役で会話する」。</li>
      </ol>
      <p class="sample-reduced" hidden>这台设备设了「减少动态效果」或高对比度，所以现在看不到动效。先在系统设置里关掉它，再回来看。</p>`;
    document.querySelector('.workspace').prepend(note);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sample-switch';
    button.lang = 'zh-Hans';
    const show = () => {
      const reduced = !motion || motion.reduced;
      note.querySelector('.sample-reduced').hidden = !reduced;
      button.setAttribute('aria-pressed', String(!!motion?.on));
      button.textContent = `动效：${motion?.on ? '开' : '关'}`;
    };
    button.addEventListener('click', () => { if (motion) motion.enabled = !motion.enabled; show(); });
    document.body.append(button);
    window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change', show);
    show();
  });
})();
