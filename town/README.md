# 晴湾镇 · 单元练习

[单元游戏](https://starfire-english.ingeniousraven32.chatgpt.site/town/) · [独立拼读修订版](https://starfire-english.ingeniousraven32.chatgpt.site/phonics/)

单元页只加载五个单元的词条。第六站复用五单元做总复习。各单元分别有 17、20、16、25、20 条。家长提供词表，标点、缩写与词义保留在 words.tsv。data.js 增加词类、提示图和音频路径。图标只作记忆提示，词义以文字为准。

选择单元后可以筛选词类。跨类模式用不同词类做干扰项。同类模式在同类中辨析。选择题的难度是目标选项数，候选不足时自动减少，只有一项时跳过。Unit 1–5 不跨单元取干扰项。Unit 6 和错词本使用全表。每轮最多六题。点错的题进入错词本，下次首次独立答对后移出。跟读和手写使用家长自评，未启用麦克风或自动评分。

63 条有可用的整词示范，其中 hello / hi 只读 hello。其余 35 条见 credits.html，未使用合成朗读。98 条都可播放字母名，缩写和斜杠并列项使用卡片标明的练习形式。慢速使用预处理的慢读录音或原音保调减速。

当前版使用独立存储键 sunnyBay.units.v1。拼读修订版另用 Phonics52 系列键。只共享部分静态资源。自行部署时保留仓库根目录及相对路径，不能单独复制这个 HTML。原始录音及来源见 sources/、credits.html 和上级目录的 sources/、lab50/credits.html。

## 音频处理

新增录音文件按词条 id 命名。原件在 sources/，使用 FFmpeg 将 Ogg 转为 24 kHz、单声道、72 kbps MP3。98 和 99 是专供拼读版的 window、X-ray，另用 rubberband 的 tempo=0.76、pitch=1 制作 s.mp3。字母名使用仓库 sources/native/prepare.py 的 clean 步骤处理 en_US 的 26 个字母，拼接 v 字段的大写字母，开头留 100 毫秒，字母间留 290 毫秒，遇到非字母另停顿 200 毫秒，转为 64 kbps MP3。已存在的录音直接引用。GPL 源文件和其他署名许可请随包保留。
