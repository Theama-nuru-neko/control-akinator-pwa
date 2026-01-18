# 制御理論概念アキネイター (PWA)

研究者向けの静かなトーンで、制御理論の概念を質問から推定するフロントエンドMVPです。

## 使い方

```bash
npm install
npm run dev
```

`npm run build` / `npm run start` で本番ビルドと起動を確認できます。

## データ編集

`src/data/data.json` を編集すると質問・用語を追加できます。

- `questions`: 20問を前提に `weights` の長さを揃えてください。
- `terms`: `weights` は `-1 / 0 / 1` のみを使用してください。

## 仕様メモ

- 推論: `score(term)=Σ w[t][i]*a[i]`
- 次質問: 上位K候補で `min(pos,neg) - 0.5*zero` を最大化
- 停止: 最大8問 / margin>=3 / asked>=1かつconfidence>=0.75

