const React = require("react")

// 애드센스 사이트 확인·자동 광고용 스크립트
exports.onRenderBody = ({ setHeadComponents }) => {
  setHeadComponents([
    <script
      key="adsense"
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5441820491374311"
      crossOrigin="anonymous"
    />,
  ])
}
