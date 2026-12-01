// Config editabile: mappature e classificazioni di K-Claims.
// Modifica qui senza toccare il codice di app.js.

// ===== Gruppo -> membri =====
const GROUP_MEMBERS = {
  ATEEZ: ['Hongjoong', 'Seonghwa', 'Yunho', 'Yeosang', 'San', 'Mingi', 'Wooyoung', 'Jongho'],
  'Stray Kids': ['Bangchan', 'LeeKnow', 'Changbin', 'Hyunjin', 'Han', 'Felix', 'Seungmin', 'Jeongin'],
  P1H: ['Keeho', 'Theo', 'Jiung', 'Intak', 'Soul', 'Jongseob'],
  WayV: ['Kun', 'Ten', 'WinWin', 'Lucas', 'Xiaojun', 'Hendery', 'YangYang'],
  'AMPERS&ONE': ['Kamden', 'Brian', 'Siyun', 'Kyrell', 'Mackiah', 'Seungmo', 'Jiho'],
  TXT: ['Soobin', 'Yeonjun', 'Beomgyu', 'Taehyun', 'Huening Kai'],
  BTS: ['RM', 'Jin', 'Suga', 'J-Hope', 'Jimin', 'V', 'Jungkook'],
  Xikers: ['Minjae', 'Junmin', 'Sumin', 'Jinsik', 'Hyunwoo', 'Junghoon', 'Seeun', 'Yujun', 'Hunter', 'Yechan'],
  'NCT 127': ['Taeyong', 'Johnny', 'Yuta', 'Doyoung', 'Jaehyun', 'Jungwoo', 'Mark', 'Haechan'],
  ALD1: ['Junseo', 'Arno', 'Leo', 'Geonwoo', 'Sangwon', 'Xinlong', 'Anxin', 'Sanghyeon'],
  LNGSHOT: ['Ohyul', 'Ryul', 'Woojin', 'Louis'],
  Seventeen: ['S.Coups', 'Jeonghan', 'Joshua', 'Jun', 'Hoshi', 'Wonwoo', 'Woozi', 'DK', 'Mingyu', 'The8', 'Seungkwan', 'Vernon', 'Dino'],
  V8: ['The8', 'Vernon'],
  Shinee: ['Onew', 'Key', 'Minho', 'Taemin'],
  'Monsta X': ['Shownu', 'Minhyuk', 'Kihyun', 'Hyungwon', 'Joohoney', 'I.M'],
  Taeyong: ['Taeyong'],
  Ten: ['Ten'],
  Yeonjun: ['Yeonjun'],
  'Agust D': ['Agust D'],
  'T.O.P.': ['T.O.P.'],
  Taemin: ['Taemin'],
};

// ===== Gruppo -> comeback =====
const GROUP_COMEBACKS = {
  ATEEZ: ['GHP4', 'GHP5', 'GHP6', 'ETERNAL SUNSHINE'],
  P1H: ['UNIQUE', 'BLOW UP'],
  BTS: ['ARIRANG'],
  'AMPERS&ONE': ['Definitions'],
  'Stray Kids': ['DO IT'],
  WayV: ['Vision Wings'],
  TXT: ['Perfect Storm'],
  Xikers: ['ROUTE ZERO: The CALLING'],
  'NCT 127': ['Blingy'],
  LNGSHOT: ['S.W.I.S.H.'],
};

// ===== Classificazione status =====
const CANCELLED = new Set(['Cancelled']);
const DONE = new Set(['Received']);
const ARCHIVED = new Set(['Received', 'Cancelled', 'Gifted']);

// ===== Etichette categoria (badge e filtri) =====
const CAT_LABEL = { Album: 'album', POB: 'POB', Merch: 'merch', Altro: 'altro' };

// ===== Metodi di pagamento suggeriti =====
const PAYMENT_METHODS = ['Revolut', 'Paypal', 'Bancomat Pay'];

// ===== Ordine di ordinamento degli status (numero più basso = prima) =====
const STATUS_RANK = {
  'Claimed & Waiting': 0, Proxy: 1, GOM: 2, Friend: 3, Received: 4, Gifted: 5, Cancelled: 6,
};
