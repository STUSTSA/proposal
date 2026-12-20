// 南臺科大總務系統「場地租借」的可借用場地清單快照
// 來源：https://portal.stust.edu.tw/GAO/System/Place/Place_Schedule_All.aspx （「請選擇場地」下拉選單，2026-12-20 抓取）
// 學校網站不允許其他網站直接讀取，所以把清單放在 App 裡（離線也能選）；學校有新增場地時更新這個檔即可。
// name：填進企劃書的寫法；cap：容納人數；note：學校標註的借用限制；id：場地系統的編號
// 已略去非場地項目（公務車、旗幟懸掛、無人機空域、道路封閉、提醒事項）。
window.STUST_PLACES = {
  source: 'https://portal.stust.edu.tw/GAO/System/Place/Place_Schedule_All.aspx',
  updated: '2026-12-20',
  groups: [
    { unit: '學務處課外活動組', items: [
      { id: 94, name: 'G310系會聯合辦公室' },
      { id: 50, name: 'G201活動室' },
      { id: 22, name: 'G202會議室' },
      { id: 23, name: 'G301活動室' },
      { id: 21, name: 'G302會議室' },
      { id: 53, name: 'G棟中廊' },
      { id: 27, name: 'G棟前西側空地硬舖面（大）' },
      { id: 25, name: 'G棟前東側空地硬舖面（小）' },
      { id: 73, name: 'I棟中庭' },
      { id: 75, name: 'N棟音樂廳前庭', note: '音樂廳被借用時，前庭及中庭視情況借用' },
      { id: 76, name: 'S棟中庭' },
      { id: 77, name: 'T棟中庭' },
      { id: 79, name: '三連堂前大草皮' },
      { id: 78, name: '三連堂前水泥空地' },
      { id: 74, name: '三連堂旁水池（原烏龜池）' },
      { id: 89, name: '天圓地方北面（原射箭場）' },
      { id: 24, name: '天圓地方西側空地（鄰近優活館）' },
      { id: 26, name: '天圓地方東側木棧板（鄰近F棟）' },
      { id: 54, name: '天圓地方裝置藝術廣場' },
      { id: 84, name: '在水一方' },
      { id: 91, name: '優活館右側磚頭空地' }
    ] },
    { unit: '總務處保管組', items: [
      { id: 35, name: '三連堂', cap: 1500 },
      { id: 55, name: '三連堂舞台' },
      { id: 13, name: '文炳館音樂廳（N棟）', cap: 400, note: '禁止飲食' },
      { id: 20, name: 'S708', cap: 251, note: '不含S702貴賓室' },
      { id: 11, name: 'L008群英演藝廳', cap: 141 },
      { id: 14, name: 'S104階梯教室', cap: 132 },
      { id: 80, name: 'L001會議室', cap: 53 },
      { id: 81, name: 'L003會議室', cap: 53 },
      { id: 10, name: 'L007' },
      { id: 93, name: '貴賓室（L007及L008之間）' },
      { id: 3, name: 'E1301念慈國際會議廳', note: '禁止飲食，含整層' },
      { id: 4, name: 'E1302會議室1' },
      { id: 5, name: 'E1303貴賓室' },
      { id: 6, name: 'E1304會議室2' },
      { id: 7, name: 'E1305會議室3' },
      { id: 8, name: 'E棟13樓茶敘大廳' },
      { id: 57, name: 'W0305貴賓室', note: '僅限校內重要會議及貴賓使用' },
      { id: 56, name: 'W0306會議廳', note: '僅限校內重要會議及貴賓使用' },
      { id: 61, name: 'W棟1樓汽車廊道' },
      { id: 59, name: 'W棟前景觀草地', note: '限校內重要會議及貴賓使用' },
      { id: 33, name: '全校校園' }
    ] },
    { unit: '通識教育中心', items: [
      { id: 12, name: '集賢演藝廳（M棟4樓）', cap: 182, note: '17:00 後不供應冷氣、不開放借用' },
      { id: 88, name: '文理廳（M001）', note: '因淹水場地維修' },
      { id: 86, name: 'M棟1樓藝文展示廳' },
      { id: 87, name: '古機械展示廳（M101）、3D數位畫廊（M104）', note: '僅供參觀' },
      { id: 85, name: '校史館（M棟3樓）', note: '僅供參觀' }
    ] },
    { unit: '其他單位', items: [
      { id: 51, name: 'E棟一樓展覽廳', note: '圖書暨資訊處，整層含門外玄關' },
      { id: 48, name: 'T0004英語情境學習教室', note: '雙語教學推動中心' },
      { id: 82, name: 'L004推廣教育教室', note: '華語中心' },
      { id: 83, name: 'L005推廣教育教室', note: '華語中心' }
    ] }
  ]
};
