'use strict';
const userNameInput = document.getElementById('user-name');
const drawButton = document.getElementById('draw');
const resultDivision = document.getElementById('result-area');
const tweetDivision = document.getElementById('tweet-area');
const tube = document.getElementById('tube');
const stick = document.getElementById('stick');
const stickNumber = document.getElementById('stick-number');

// 今日の日付の文字列(例:2026年11月29日)を作る
const now = new Date();
const todayText =
  now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日';
document.getElementById('today').innerText = todayText;

drawButton.addEventListener(
  'click',
  () => {
    const userName = userNameInput.value;
    if (userName.length === 0) {
      // 名前が空のときは処理を終了する
      return;
    }

    const result = omikuji(userName, todayText);

    // 前の結果を消す
    resultDivision.innerText = '';
    tweetDivision.innerText = '';

    // 演出:筒を振る → 棒が出る → 結果を表示する
    drawButton.disabled = true;
    stick.classList.remove('show');
    tube.classList.add('shake');

    // 1.2秒後に筒を止めて、番号の書かれた棒を出す
    setTimeout(() => {
      tube.classList.remove('shake');
      stickNumber.innerText = '第' + toKanji(result.number) + '番';
      stick.classList.add('show');
    }, 1200);

    // 2.1秒後に結果を表示する
    setTimeout(() => {
      showResult(userName, result);
      showTweetButton(userName, result);
      drawButton.disabled = false;
    }, 2100);
  }
);

userNameInput.addEventListener(
  'keydown',
  (event) => {
    if (event.key === 'Enter') {
      drawButton.dispatchEvent(new Event('click'));
    }
  }
);

/**
 * おみくじの結果を画面に表示する関数
 * @param {string} userName ユーザの名前
 * @param {object} result おみくじの結果
 */
function showResult(userName, result) {
  // 紙(paperDivision)の作成
  const paperDivision = document.createElement('div');
  paperDivision.setAttribute('class', 'paper');
  // 運勢ごとの色を紙に設定する
  paperDivision.style.setProperty('--rank-color', result.fortune.color);
  if (result.fortune.rank === '大吉') {
    // 大吉のときだけ紙を光らせる
    paperDivision.classList.add('great');
  }

  // 番号
  const numberParagraph = document.createElement('p');
  numberParagraph.setAttribute('class', 'paper-number');
  numberParagraph.innerText = userName + ' さんの第' + toKanji(result.number) + '番';
  paperDivision.appendChild(numberParagraph);

  // 運勢(大吉など)
  const rankParagraph = document.createElement('p');
  rankParagraph.setAttribute('class', 'rank');
  rankParagraph.innerText = result.fortune.rank;
  paperDivision.appendChild(rankParagraph);

  // メッセージ
  const messageParagraph = document.createElement('p');
  messageParagraph.setAttribute('class', 'message');
  messageParagraph.innerText = result.message;
  paperDivision.appendChild(messageParagraph);

  // 項目別の運勢(願望・学業など)
  const detailList = document.createElement('dl');
  detailList.setAttribute('class', 'details');
  for (const category of categories) {
    const term = document.createElement('dt');
    term.innerText = category.name;
    const description = document.createElement('dd');
    description.innerText = category.comments[result.fortune.level];
    detailList.appendChild(term);
    detailList.appendChild(description);
  }
  paperDivision.appendChild(detailList);

  // ラッキーアイテム
  const itemParagraph = document.createElement('p');
  itemParagraph.innerText = 'ラッキーアイテム:' + result.luckyItem;
  paperDivision.appendChild(itemParagraph);

  // ラッキーカラー(色の丸を付ける)
  const colorParagraph = document.createElement('p');
  const swatch = document.createElement('span');
  swatch.setAttribute('class', 'swatch');
  swatch.style.backgroundColor = result.luckyColor.code;
  colorParagraph.innerText = 'ラッキーカラー:';
  colorParagraph.appendChild(swatch);
  colorParagraph.appendChild(document.createTextNode(result.luckyColor.name));
  paperDivision.appendChild(colorParagraph);

  // paperDivision を resultDivision に差し込む
  resultDivision.appendChild(paperDivision);
}

/**
 * ツイートボタンを表示する関数
 * @param {string} userName ユーザの名前
 * @param {object} result おみくじの結果
 */
function showTweetButton(userName, result) {
  const anchor = document.createElement('a');
  const hrefValue =
    'https://x.com/intent/tweet?button_hashtag=' +
    encodeURIComponent('今日のおみくじ') +
    '&ref_src=twsrc%5Etfw';

  anchor.setAttribute('href', hrefValue);
  anchor.setAttribute('class', 'twitter-hashtag-button');
  anchor.setAttribute('data-text', todayText + '、' + userName + 'の運勢は「' + result.fortune.rank + '」でした!');
  anchor.innerText = 'Tweet #今日のおみくじ';

  tweetDivision.appendChild(anchor);

  const script = document.createElement('script');
  script.setAttribute('src', 'https://platform.twitter.com/widgets.js');
  tweetDivision.appendChild(script);
}

// 運勢の一覧(level:0 = 良い、1 = 普通、2 = 悪い)
const fortunes = [
  { rank: '大吉', level: 0, color: '#c8361d', message: '###userName###は何をやってもうまくいく最高の一日。迷っていたことに挑戦してみましょう。' },
  { rank: '中吉', level: 0, color: '#d35400', message: '###userName###の努力がしっかり実を結ぶ日。周りの人への感謝を忘れずに。' },
  { rank: '小吉', level: 1, color: '#b08a00', message: '###userName###には小さな幸せがたくさん見つかる日。いつもと違う道を歩いてみて。' },
  { rank: '吉', level: 1, color: '#2e8b57', message: '###userName###にとって穏やかで安定した一日。コツコツ続けてきたことを大切に。' },
  { rank: '末吉', level: 1, color: '#2c6fa8', message: '###userName###は今はまだ準備の時期。後になるほど運気が上がっていきます。' },
  { rank: '凶', level: 2, color: '#5d6d7e', message: '###userName###は慎重さが吉と出る日。急がず、確認を一つ多くしましょう。' },
  { rank: '大凶', level: 2, color: '#2c3e50', message: '###userName###の運気はあとは上がるだけ!めったに出ないレアな一日です。' }
];

// 項目別の運勢 comments は [良い, 普通, 悪い] の順
const categories = [
  { name: '願望', comments: ['思いのほか早く叶う', '時間をかければ叶う', '焦らず時期を待て'] },
  { name: '学業', comments: ['集中力が冴えわたる', '復習が力になる', '基礎に立ち返るべし'] },
  { name: '仕事', comments: ['大きな成果が出る', '地道な作業が評価される', '一人で抱え込まないこと'] },
  { name: '恋愛', comments: ['素直な気持ちが届く', 'さりげない気遣いが鍵', '今は自分磨きの時'] },
  { name: '健康', comments: ['心身ともに絶好調', 'よく寝ることが大切', '無理は禁物、早めに休め'] }
];

const luckyItems = [
  '温かいお茶', '青いペン', '折りたたみ傘', 'チョコレート', '古い写真',
  'ハンカチ', '好きな音楽', 'メモ帳', '観葉植物', 'スニーカー'
];

const luckyColors = [
  { name: '朱色', code: '#e2412e' },
  { name: '藍色', code: '#1f3a6d' },
  { name: '若草色', code: '#a8c97f' },
  { name: '山吹色', code: '#f2a900' },
  { name: '桜色', code: '#f5c6cf' },
  { name: '紫', code: '#7b4b94' },
  { name: '白', code: '#ffffff' },
  { name: '黒', code: '#222222' }
];

/**
 * 名前と日付の文字列を渡すとおみくじの結果を返す関数
 * @param {string} userName ユーザの名前
 * @param {string} dateText 日付の文字列
 * @return {object} おみくじの結果
 */
function omikuji(userName, dateText) {
  // 名前と日付をつなげた文字列の、全文字のコード番号を足し合わせる
  // (日付を混ぜることで、日が変わると結果も変わる)
  const text = userName + dateText;
  let sumOfCharCode = 0;
  for (let i = 0; i < text.length; i++) {
    sumOfCharCode = sumOfCharCode + text.charCodeAt(i);
  }

  // 文字のコード番号の合計を運勢の数で割った余りを添字にする
  const fortune = fortunes[sumOfCharCode % fortunes.length];
  // 同じように、それぞれの数で割った余りでラッキーアイテムと色を決める
  const luckyItem = luckyItems[sumOfCharCode % luckyItems.length];
  const luckyColor = luckyColors[sumOfCharCode % luckyColors.length];
  // おみくじの番号(1〜100)
  const number = (sumOfCharCode % 100) + 1;

  const message = fortune.message.replaceAll('###userName###', userName);

  return {
    fortune: fortune,
    message: message,
    luckyItem: luckyItem,
    luckyColor: luckyColor,
    number: number
  };
}

/**
 * 1〜100の数字を漢数字にする関数(例:23 → 二十三)
 * @param {number} number 数字
 * @return {string} 漢数字
 */
function toKanji(number) {
  const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (number === 100) {
    return '百';
  }
  const tens = Math.floor(number / 10);
  const ones = number % 10;
  let result = '';
  if (tens > 1) {
    result = result + digits[tens];
  }
  if (tens >= 1) {
    result = result + '十';
  }
  result = result + digits[ones];
  return result;
}

// テストを行う関数
function test() {
  console.log('おみくじの文章のテスト');

  // 太郎
  console.log('太郎');
  console.assert(
    omikuji('太郎', '2026年11月29日').message ===
    '太郎にとって穏やかで安定した一日。コツコツ続けてきたことを大切に。',
    'おみくじの文言の特定の部分を名前に置き換える処理が正しくありません。'
  );

  // 花子
  console.log('花子');
  console.assert(
    omikuji('花子', '2026年11月29日').message ===
    '花子の運気はあとは上がるだけ!めったに出ないレアな一日です。',
    'おみくじの文言の特定の部分を名前に置き換える処理が正しくありません。'
  );
  console.log('おみくじの文章のテスト終了');

  console.log('同じ名前・同じ日なら、同じ結果を出力することのテスト');
  console.log('太郎');
  console.assert(
    omikuji('太郎', '2026年11月29日').message === omikuji('太郎', '2026年11月29日').message,
    '入力が同じ名前・同じ日なら同じ結果を出力する処理が正しくありません。'
  );
  console.log('同じ名前・同じ日なら、同じ結果を出力することのテスト終了');

  console.log('漢数字のテスト');
  console.assert(toKanji(7) === '七', '1桁の漢数字が正しくありません。');
  console.assert(toKanji(15) === '十五', '10台の漢数字が正しくありません。');
  console.assert(toKanji(46) === '四十六', '2桁の漢数字が正しくありません。');
  console.assert(toKanji(100) === '百', '100の漢数字が正しくありません。');
  console.log('漢数字のテスト終了');
}

test();