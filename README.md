# 双钩矿场

[打开游戏](https://yongjunw67-sudo.github.io/twin-miners/)

两台设备，两个矿工，同一片矿场。每局 90 秒，分高者胜。支持异地联机、双人同屏与单人练习。

1. 一方点「创建联机房间」，复制邀请链接发给朋友，或给朋友扫二维码。
2. 朋友打开邀请链接并点「加入房间」，房主看到两人就位后开局。
3. 看准矿钩方向，点屏幕或按空格出钩，自动回收。回收到手才得分，时钟给全场加 5 秒。同屏可用 A / L 或分别点击左右半屏。

## 联机与隐私

- 游戏运行在浏览器中。GitHub Pages 托管网页，房主浏览器判定碰撞、计分和结果。无账号、无服务器存档，适合朋友之间休闲对战。
- 使用 [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) 和 [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/) 的公共测试中转服务。游戏消息经 AES-GCM 加密，中转方仍能看到网络地址、主题、流量和发送时间。邀请链接包含房间密钥，仅分享给同局好友。
- 请双方保持网页前台运行。短暂断线时自动重连。刷新、退出、长时间离开或网络限制可能中断比赛，可重新创建房间。中转服务不保证长期可用。
- 本地测试可在项目目录运行 `python -m http.server 8724 --bind 127.0.0.1`，打开 http://127.0.0.1:8724/ 。跨设备联机请使用上面的 HTTPS 游戏网址。

## 项目

`engine.js` 管理矿图、矿钩和结算，`world.js` 绘制场景，`link.js` 负责连接与消息传输，`main.js` 管理交互和房间状态。

使用 [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.17.0（[MIT](MQTT-LICENSE.md)）、[QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4（MIT，版权信息见 qrcode.js）与 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)（[OFL](FONT-LICENSE.txt)）。
