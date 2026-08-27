# Eleventy + Nunjucks + TypeScript Template

- 概要：EleventyでNunjucksをHTMLへ変換し、TypeScriptをバンドルせずにJavaScriptへ変換する静的コーディング用テンプレートです。
- 目的：静的コーディングの成果物を別のエンジニアへ引き継ぐ案件において、引き継ぎ先には通常のHTML・CSS・JavaScriptを渡しつつ、制作者側ではTypeScriptやテンプレート言語を使ったモダンな環境で効率的に開発できるようにすることです。

## 初回セットアップ（3段階）

### 1. プロジェクト名とアセット名を設定

`sample-site`の部分を案件名へ置き換えて実行します。

```powershell
npm run setup -- sample-site
```

`src/assets/`が`src/sample-site-assets/`へ変更され、出力先、監視対象、HTMLの参照先も同じ名前へ自動的に切り替わります。処理が完了すると、次に打つコマンドがターミナルへ表示されます。

### 2. 依存関係を導入

```powershell
npm install
```

### 3. 開発を開始

```powershell
npm run dev
```

## 後からアセット名を変更する

初期設定後に名前を変える場合は、`new-name`を新しい名前へ置き換えて実行します。末尾の`-assets`は書いても省略しても構いません。

```powershell
npm run rename:assets -- new-name
```

たとえば`new-name`を指定すると、現在のアセットディレクトリ、Eleventyの監視・コピー先、TypeScriptの入出力先、HTMLのURLが一括で`new-name-assets`へ変わります。変更後は、ターミナルに表示される次のコマンドを実行してください。

起動時にTypeScriptの型チェックとJavaScript生成を行った後、Eleventyの開発サーバーが起動します。

TypeScriptを保存すると、型チェック、JavaScript生成、Eleventyの再ビルド、ブラウザ更新の順に実行されます。開発中に型エラーが発生した場合は、直前の正常なJavaScriptを配信したまま監視を継続します。

## ビルド

```powershell
npm run build
```

`dist`を削除してから、TypeScriptとEleventyを順番にビルドします。

TypeScriptは`tsc`で型チェックした後、`ts-blank-space`で型を除去し、Prettierで整形してJavaScriptへ変換します。バンドルや圧縮は行わず、ソースと同じファイル構成で`dist/<project-name>-assets/js/`へ出力します。JavaScriptの出力対象はES2022です。

本番ビルドと開発サーバーの初回起動では、型エラーがある場合は処理を停止します。

## 主なディレクトリ

```text
src/
├─ _includes/       Nunjucksの共通部品
├─ _data/           Eleventyのデータ
├─ <project-name>-assets/
│  ├─ css/          そのままdistへコピー
│  ├─ images/       そのままdistへコピー
│  └─ ts/           TypeScriptのソース
└─ index.njk

dist/
└─ <project-name>-assets/js/       型を除去して生成したJavaScript
```

ブラウザでそのままES Modulesとして読み込めるように、TypeScriptの相対importには`.js`拡張子を書きます。

```ts
import { initializeComponent } from "./component.js";
```

トップレベルのクラスや関数の間に置いた空行は、生成JavaScriptにも1行残ります。HTMLとJavaScriptのインデントにはタブ文字を使用します。
