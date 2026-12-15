// 固定词典（与 tools/scraper.py 保持一致）。词典没有的组件保留英文原名，不猜。
export const SEV_ZH = { Critical: '严重', High: '高危', Medium: '中危', Low: '低危' };
export const SEV_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };
export const TYPE_ZH = { RCE: '远程代码执行', EoP: '提权', ID: '信息泄露', DoS: '拒绝服务', 'N/A': '不适用' };
export const TYPE_ABBR = {
  'remote code execution': 'RCE', 'elevation of privilege': 'EoP',
  'information disclosure': 'ID', 'denial of service': 'DoS',
};
const COMP_ZH = {
  framework: '框架', system: '系统', kernel: '内核', media: '媒体', 'media framework': '媒体框架',
  mediaserver: '媒体服务', 'android runtime': '安卓运行时', runtime: '运行时', library: '库', libraries: '库',
  bluetooth: '蓝牙', telephony: '电话', 'google play system updates': '谷歌 Play 系统更新',
  'project mainline': '主线模块', 'kernel components': '内核组件', 'kernel lts': '内核 LTS',
  'wi-fi': 'Wi-Fi', nfc: 'NFC', vendor: '厂商组件', pixel: 'Pixel', widevine: 'Widevine',
};
const VENDOR_ZH = {
  qualcomm: '高通', 'qualcomm closed-source': '高通闭源', mediatek: '联发科', broadcom: '博通',
  nvidia: 'NVIDIA', unisoc: '紫光展锐', arm: 'Arm', 'imagination technologies': 'Imagination Technologies',
  samsung: '三星', lg: 'LG', huawei: '华为', htc: 'HTC', motorola: '摩托罗拉',
};
export function compZh(name) {
  const low = (name || '').trim().toLowerCase();
  if (COMP_ZH[low]) return COMP_ZH[low];
  const m = low.match(/^(.*?)\s+components?$/);
  if (m && VENDOR_ZH[m[1]]) return VENDOR_ZH[m[1]] + '组件';
  return name || '';
}
export const MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];
