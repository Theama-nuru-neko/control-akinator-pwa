"use client";

export default function PrivacyPage() {
  return (
    <main className="app">
      <section className="frame">
        <div className="card card--result">
          <span className="eyebrow">プライバシーポリシー</span>
          <h1>広告配信について</h1>
          <p className="blurb">
            本サイトでは第三者配信の広告サービス（Google AdSense）を利用する予定です。
            広告配信事業者は、ユーザーの興味に応じた広告を表示するために Cookie
            を使用することがあります。
          </p>
          <p className="blurb">
            Cookieを無効にする方法やGoogleアドセンスに関する詳細は、
            以下のページをご確認ください。
          </p>
          <p className="blurb">
            <a href="https://policies.google.com/technologies/ads?hl=ja">
              https://policies.google.com/technologies/ads?hl=ja
            </a>
          </p>
          <p className="blurb">
            当サイトで収集される情報は広告表示のために限られ、個人を特定する目的では使用しません。
          </p>
          <a className="primary" href="/">
            トップへ戻る
          </a>
        </div>
      </section>
    </main>
  );
}
