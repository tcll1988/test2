# 中国語学習ポータル（新版・试看）

`tcll1988/test`（学生现在用的学习门户）的新版。放在这里先看，`test` 和 6 个学习网站都没有动。

## 里面有什么

- `index.html` 整个页面（文字、样子、功能都在这一个文件里，不需要构建，也没有用任何框架）
- `img/dorama.webp` 第1課的小图，来自 dorama 网站
- `img/icon-180.png`、`favicon.svg` 图标
- `fonts/` 只含拼音声调元音的小字体，和宿題サイト、HSK 用的是同一个（SIL Open Font License 1.1）

## 怎么改

- **改文字**：在 `index.html` 里搜那句日语。同一句有两处：上面的 HTML 一处，下面 `var T={…}` 里一处（左边日语、右边中文），两处都要改。
- **换「今日の一言」**：改 `var P=[…]`。每行依次是：课号、录音、中文、拼音、日语。录音用的是 dorama 网站现有的文件。
- **加一张卡片**：复制一个 `<a class="row" …>`，改链接和文字。

## 「前回の続き」是怎么来的

6 个网站和门户在同一个网址（tcll1988.github.io）下面，所以门户能读到它们存在学生自己浏览器里的学习记录。只读不改，也不发送到任何地方。门户自己只多存一项 `portal-opened-v1`（最后点开哪个网站的时间）。

读的记录名：`kd-last`、`kd-progress`、`kd-mistakes`（宿題）、`drama-progress-v1`（dorama）、`hsk-study-progress-v1`（HSK）、`hsk3-study-progress-v1`（HSK 3.0）、`tingjian-zhongwen-v1`（動画①）、`donghua2-v2-课-题`（動画②）。哪个网站改了记录名或题数，这里也要跟着改；读不到时那一行不显示，其他功能不受影响。

## 正式换上去的时候

1. 把这里的文件放进 `tcll1988/test`（学生的网址和 HSK 两站的「回门户」按钮都指向那里，网址不用变）。
2. 删掉 `index.html` 里写着 `noindex` 的那一行。
