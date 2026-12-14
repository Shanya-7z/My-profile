# Kris Chen — Personal Portfolio

陳亦謙（Kris Chen）的個人網站。React + Vite，Material Design 3 Expressive 設計語言，
深色／淺色主題與四種主題色（Iris、Teal、Coral、Lime），偏好會存入 localStorage。

## 本機開發

```bash
npm install
npm run dev      # 開發伺服器
npm run build    # 產出 dist/
npm run preview  # 預覽 build 結果
```

## 專案結構

```
src/
  components/   Nav、Reveal、SectionHeading、Spotlight、icons
  sections/     Hero、About、Names、Interests、Exploring、Projects、Philosophy、Contact
  data/         content.js — 所有文字內容（改內容只改這裡）
  hooks/        useTheme、useScroll（進度條 + 目前區塊）
  styles/       tokens.css（MD3 設計 token）、base.css、nav.css、hero.css、sections.css
public/         favicon.svg
.github/workflows/deploy.yml   GitHub Pages 自動部署
```

## GitHub Pages 部署

1. 把這個 repo 推到 GitHub（例如 `Shanya-7z/My-profile`）。
2. 到 repo 的 **Settings → Pages → Build and deployment**，Source 選 **GitHub Actions**。
3. 之後每次 push 到 `main`，`.github/workflows/deploy.yml` 會自動 build 並部署。
4. 網址會是 `https://<帳號>.github.io/<repo 名稱>/`，例如
   `https://shanya-7z.github.io/My-profile/`。

### Base path

`vite.config.js` 的 `base` 預設是 `'./'`（相對路徑），所以不管 repo 叫什麼名字、
放在哪個子路徑下，靜態資源都能正確載入，不需要改設定。

如果你需要絕對路徑（例如自訂網域或特殊 CDN 設定），build 時指定環境變數即可：

```bash
VITE_BASE=/My-profile/ npm run build
```

把 `/My-profile/` 換成你的 repo 名稱（前後都要有斜線）。

## 內容維護

所有文字都集中在 `src/data/content.js`：名字清單、興趣、正在探索的主題、
專案與聯絡方式。改完 push，網站會自動重新部署。
