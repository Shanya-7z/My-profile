# Kris Chen — Personal Portfolio

陳亦謙（Kris Chen）的個人網站。React + Vite，混合設計語言：
Material Design 3 Expressive 負責結構（版面、字體、間距、色彩角色、無障礙），
Liquid Glass 負責材質（半透明表面、光學深度、邊緣反光、動態高光）。
深色／淺色主題與四種主題色（Iris、Teal、Coral、Lime），偏好會存入 localStorage。

## 設計系統（MD3 × Liquid Glass）

- `src/styles/tokens.css` — MD3 token + 玻璃材質 token（邊緣光、鏡面高光、陰影、spring easing），依深／淺主題切換，玻璃色調永遠來自 MD3 色彩角色。
- `src/styles/glass.css` — 可重用的玻璃材質層級：`.glass-1`（Subtle）、`.glass-2`（Standard）、`.glass-3`（Premium）、`.glass-tonal`（只有邊緣與高光、無 backdrop blur，用於密集卡片格與已模糊表面上的內層控制項，避免疊加 blur）。表面用 `--glass-fill` 設定半透明色調、`--glass-fallback` 設定不透明備援色。
- `src/components/Glass.jsx` — GlassSurface / GlassCard / GlassPanel / GlassButton；`Spotlight.jsx` 的 `useSpotlight()` 提供跟隨指標的動態光源（rAF 節流、不觸發 React state、支援觸控）。
- 備援：不支援 `backdrop-filter` 或 `prefers-reduced-transparency` 時自動改用不透明表面；小螢幕降低 blur 半徑；`prefers-reduced-motion` 停用位移與視差。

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
  components/   Nav、Reveal、SectionHeading、Spotlight、Glass、icons
  sections/     Hero、About、Names、Interests、PhoneJourney、Exploring、Projects、
                Philosophy、Contact
  data/         content.js — 所有文字內容（改內容只改這裡）
                phones.js — My Phone Journey 的手機清單與規格
                phoneImages.js — 自動產生的手機圖 data URI（勿手改，見下方）
  hooks/        useTheme、useScroll（進度條 + 目前區塊）
  styles/       tokens.css（MD3 + 玻璃 token）、base.css、glass.css（Liquid Glass 材質）、
                nav.css、hero.css、sections.css、
                phones.css
public/         favicon.svg、images/phones/（手機圖原始檔）
scripts/        gen-phone-images.mjs
.github/workflows/deploy.yml   GitHub Pages 自動部署
```

## 手機圖片（My Phone Journey）

手機圖的原始檔放在 `public/images/phones/`，是圖片的唯一來源（source of truth）。
但部署用的 GitHub push 工具只能推 UTF-8 文字檔，二進位圖片無法直接 commit，
所以網站實際載入的是 `src/data/phoneImages.js` 裡內嵌的 base64 data URI。
這個檔案由腳本產生，並在捲動接近手機區塊時才 lazy-load，不影響首屏載入。

新增或更換 `public/images/phones/` 裡的圖片後，重新產生即可：

```bash
node scripts/gen-phone-images.mjs
npm run build
```

`src/data/phones.js` 裡每支手機的 `image` 欄位只需要填檔名路徑
（例如 `images/phones/poco-f8-ultra.jpg`），元件會用檔名對應到 data URI。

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
