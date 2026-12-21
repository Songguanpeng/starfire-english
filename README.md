# 星火特训 · Starfire English

[免登录游戏大厅](https://starfire-english.ingeniousraven32.chatgpt.site/) · [轻量试玩](https://starfire-english.ingeniousraven32.chatgpt.site/lab50/?lite) · [特效试玩](https://starfire-english.ingeniousraven32.chatgpt.site/lab50/) · [真人录音保留版](https://starfire-english.ingeniousraven32.chatgpt.site/voice/)
英语游戏大厅提供单词、字母和新版本试玩。直接打开在线大厅即可在手机、平板或电脑上玩。

| 入口 | 内容 |
| --- | --- |
| [游戏大厅](index.html) | 全部、单词、字母、试玩 |
| [V45](voice/index.html) | 保留的真人录音版 |
| [V50](lab50/index.html) | 特效版，地址附加 `?lite` 进入轻量模式 |
| [V05](v5.html) · [V12](v12.html) · [V30](v30.html) | 三代字母射击，保留 V1 至 V30 历史文件 |

## 晴湾镇 · 真人磨耳朵

[磨耳朵播放器](https://starfire-english.ingeniousraven32.chatgpt.site/listen/) · [新版单元练习](https://starfire-english.ingeniousraven32.chatgpt.site/listen/town.html) · [录音授权及来源](https://starfire-english.ingeniousraven32.chatgpt.site/listen/credits.html)

从 Unit 1–5 或全部复习中选起始词，可设英语、中文各 0–10 遍，语速各 0.5–1.5 倍。默认英三遍、中三遍，间隔半秒。整组循环播到末尾会回到第一条，整组一遍从选定词播至末尾，单词循环反复播放当前词。切到后台会暂停，回来点继续重读当前遍。微信如不支持录音，使用系统浏览器或导入手机录音机录制的音频。

仅使用真人录音。原始 98 条里有 63 条英语示范（hello / hi 只读 hello），33 条中文示范，29 条可以中英对照。词条有多个中文义项时，内置中文可能只读一个常用义项。缺少当前所需语言的词默认跳过。录音室可分别补录或替换中英文，试听、确认保存后自动进入符合条件的播放列表。

录音保存在当前站点当前浏览器的 IndexedDB，数据库 sunnyBay.parent.audio。没有上传接口。浏览器清理缓存、隐私模式、切换设备或 App 可能导致本地数据不可用。请逐条备份重要录音。静态部署时请保留整个仓库的目录和授权文件，用 HTTPS 提供服务。

## 独立单元游戏和拼读修订版

- [晴湾镇 · 98 条单元词汇](https://starfire-english.ingeniousraven32.chatgpt.site/town/)　[游戏与音频说明](town/README.md)
- [字母拼读修订版](https://starfire-english.ingeniousraven32.chatgpt.site/phonics/)　[修订 CSV](phonics/words.csv)　Ww 为 window、watch，Xx 为 X-ray、box。原版仍可访问。
- [单元原词表](town/words.tsv)　[缺音与署名清单](https://starfire-english.ingeniousraven32.chatgpt.site/town/credits.html)

## 微信专项试玩 V51

[适配当前设备](https://starfire-english.ingeniousraven32.chatgpt.site/lab51/) · [豆包分发说明](DOUBAO.md) · [固定版本源码](https://github.com/Songguanpeng/starfire-english/tree/wechat-v51)

微信、节省流量和部分低性能设备默认使用轻量版。布局由屏幕尺寸、触控能力和浏览器标识推断，可在页首手动改选。手机竖屏双列最多四靶，平板最多五靶和加高手写区，电脑支持数字键 1–5 射击。V51 只在当前设备的同一浏览器内共享进度，和 V45、V50 分开。历史版由 releases.sha256 校验。

V51 图片和真人录音按需加载，必须保留 lab51/media。首次使用请联网。开发时可运行 `python3 tests/check_v51.py` 检查素材与原件一致，GitHub Actions 会运行 Chromium 和 WebKit 模拟测试。模拟测试不代表微信真机认证。

## 本地运行

在仓库根目录执行 `python3 -m http.server 8080`，浏览器打开 http://localhost:8080/ 。无需安装前端依赖。原始平板离线包保留在 Starfire-Tablet-Voice.zip。麦克风功能需要浏览器允许录音和安全上下文。练习数据使用浏览器本地存储，清除网站数据会清除进度。早期字母游戏同系列可能共用进度。

## 版本维护

历史页面包含可编辑的 HTML、CSS、JavaScript 和内嵌素材。历史快照由 SHA-256 清单校验。新功能从指定版本复制到新的目录，在独立分支开发，使用新的存储键，不改旧目录。在大厅增加试玩入口，验收后再更新推荐链接。详见 AGENTS.md。

## 授权

本项目原创代码采用 GPL-3.0-or-later，见 LICENSE。第三方资源保留各自授权。Microsoft Fluent Emoji 遵循 MIT，版权声明内嵌在游戏页。真人录音逐项署名和许可见 [录音清单](lab50/credits.html)，原始录音及处理脚本见 [sources](sources/)。收录的录音包括 GPL 和 CC BY-SA 等许可，改编与再发布时请保留相应授权。词表由家长提供，本项目为独立学习工具。

## 星隼挑战乐园 · 独立试玩

[自由选关](https://starfire-english.ingeniousraven32.chatgpt.site/meteor/) 保留 V1–V30 原版链接。新挑战追加在后面，打开时不选中任何关。玩法分别是陨石扫射、星轨跑酷和飞果切切。每次先完成三题，接着自由玩 20 秒，积分达到 100 时自动进入 5 秒无敌时间。可以暂停或提前结束。最高分、音效开关和扫射装备仅存于当前浏览器的 falcon.arcade.1 键。

部署时请保留 lab51/media 中的字母名录音、lab50/credits.html、原始录音、授权文件及历史页面。星空背景沿用 V3，战机绘制沿用 V5。新增玩法入口写在 meteor/game.js 的 games 中。后续版本从新目录发布，追加在已有入口之后。

## 晴湾镇 iPad 试音版

[独立试音与练习](https://starfire-english.ingeniousraven32.chatgpt.site/town-sound/) 使用同一个 brother 录音对比内置 MP3、Web Audio 解码和原版在线 MP3。播放器的“播放已结束”只说明浏览器触发了结束事件，实际有无声音需要在设备上听。顶部可切换播放方式，选择保存在当前浏览器。内置包约 5.4 MiB，供已下载录音的本地播放和诊断，原版页面保持按需加载。

带 ▶ 的词卡会直接播放。没有整词示范的词保留字母名练习。播放来源和许可沿用 town/credits.html、lab50/credits.html。该版本采用独立进度键 sunnyBay.units.sound.1。
