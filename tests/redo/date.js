// Izoliuojama išorinė datos biblioteka. Tikrinami puslapio perduoti argumentai.
export default function dayjs(value) {
  return {format(pattern) { return value + ' / ' + pattern; }};
}
