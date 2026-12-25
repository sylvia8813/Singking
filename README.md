# 怪你划歪

一個浴桶，兩支槳，一人只能划一邊。水豚和鴨鴨要一起划到溫泉。

**直接玩：** https://sylvia8813.github.io/Singking/

用手機瀏覽器打開就能玩，不用註冊，也不用安裝。

## 怎麼一起玩

- **兩支手機**：一人按「兩支手機連線玩」再按「開新房間」，把連結或 5 個字的房號傳給對方。誰先進房都可以，切去別的 App 再回來會自動接上。每房兩人，很多組人可以同時各開各的房間。
- **同一支手機**：一人按左半邊，一人按右半邊。

## 操作

| | 手機 | 鍵盤（左／右） |
|---|---|---|
| 往前划 | 往前划 | W ／ ↑ |
| 倒退划 | 倒退 | S ／ ↓ |
| 放屁加速（想放就放） | 放屁 | E ／ `/` |

左槳往前划會右轉，右槳往前划會左轉，同時划才走得直。撞到荊棘、石頭或河豚會少一顆心，扣完就重來。

## 自己架設

沒有建置步驟，把整個資料夾放到任何 HTTPS 靜態空間即可。本機試玩：

```sh
python3 -m http.server 8000
```

- `index.html`：遊戲本體。關卡在開頭的 `LV`，音樂在 `TUNE`。
- `net.js`：兩支手機的連線。
- `vendor/`：[PeerJS](https://github.com/peers/peerjs) 1.5.4（MIT）。

## 連線與隱私

兩支手機用 WebRTC 連線，配對時會經過 PeerJS 的公用伺服器，直連不了的網路可能需要轉送。直連時雙方的裝置會知道彼此的 IP 位址。若要改用自己的 PeerServer，在 `index.html` 的主程式之前設定 `window.TUB_PEER`，內容就是 [PeerJS 的選項](https://peerjs.com/docs/#peer-options)。

## 授權

[MIT](LICENSE)。畫面、音樂和音效都由程式即時產生，沒有使用外部素材。字型是 Google Fonts 的 [LXGW Marker Gothic](https://fonts.google.com/specimen/LXGW+Marker+Gothic)（OFL）。

---

**English:** A co-op browser game for two. Each player rows one side of a bathtub, so steering takes teamwork. Play on two phones with a room code or share one phone. No build step; serve the folder over HTTPS. MIT licensed.
