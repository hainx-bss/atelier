// Line icons drawn by hand for Phối (no third-party set, no outside licence).
// One 20 × 20 grid, 1.5 stroke, round caps. Colour follows the text (currentColor).
const iconPaths = {
  heart: 'M10 16.5C10 16.5 3.25 12.6 3.25 7.9A3.55 3.55 0 0 1 10 6.3a3.55 3.55 0 0 1 6.75 1.6C16.75 12.6 10 16.5 10 16.5Z',
  lock: 'M5.5 9h9a1 1 0 0 1 1 1v5.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM7 9V6.5a3 3 0 0 1 6 0V9M10 12v1.75',
  unlock: 'M5.5 9h9a1 1 0 0 1 1 1v5.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM7 9V6.5a3 3 0 0 1 5.9-.75M10 12v1.75',
  plus: 'M10 4.5v11M4.5 10h11',
  check: 'M4.5 10.5 8.25 14.25 15.5 6.25',
  close: 'M5.5 5.5l9 9M14.5 5.5l-9 9',
  more: 'M4.5 10h.01M10 10h.01M15.5 10h.01',
  edit: 'M12.5 4.75l2.75 2.75L7.5 15.25l-3.5.75.75-3.5ZM11 6.25 13.75 9',
  trash: 'M3.75 5.75h12.5M8 5.75V4h4v1.75M5.5 5.75l.7 10.25h7.6l.7-10.25M8.5 8.75v4.5M11.5 8.75v4.5',
  shuffle: 'M3 6h2.5c4 0 5 8 9 8H17M3 14h2.5c1.6 0 2.7-1.3 3.6-2.8M11 8.600c.9-1.4 2-2.6 3.500-2.600H17M14.750 3.750 17 6l-2.250 2.250M14.750 11.750 17 14l-2.250 2.250',
  download: 'M10 3.5v9M6.25 8.75 10 12.5l3.75-3.75M4 16.25h12',
  search: 'M8.75 3.75a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM12.400 12.400l3.850 3.850',
  bookmark: 'M6 3.5h8a.5.5 0 0 1 .5.5v12.500l-4.500-3-4.500 3V4a.5.5 0 0 1 .5-.5Z',
  chevron: 'M5.5 7.75 10 12.25l4.5-4.5',
  undo: 'M7.25 4.5 3.75 8l3.5 3.5M3.75 8h8.500a4 4 0 0 1 0 8H9',
  hanger: 'M8.250 5.500a1.750 1.750 0 1 1 1.750 1.750v2.250l6.900 4.400c.700.500.350 1.600-.500 1.600H3.600c-.850 0-1.200-1.100-.500-1.600L10 9.500',
  palette: 'M10 3.25a6.75 6.75 0 1 0 0 13.5c1.100 0 1.700-.700 1.700-1.500 0-.900-.700-1.200-.700-2s.700-1.450 1.750-1.450h1.500c1.500 0 2.500-1 2.500-2.550C16.750 5.750 13.750 3.25 10 3.25ZM6.500 10h.01M7.750 6.750h.01M11.25 6h.01M14 8.250h.01',
  shirt: 'M7.250 3.500 3 5.750l1.500 3.750 1.500-.500v7.500h8V9l1.500.500L17 5.750 12.750 3.500C12.500 4.900 11.400 5.750 10 5.750S7.500 4.900 7.250 3.500Z',
  trousers: 'M6 3.5h8l1 13h-3.500L10 8.500l-1.500 8H5ZM5.85 5.75h8.300',
  shoe: 'M3 7.500h4c.400 1.800 1.800 2.900 3.750 3.100l3.500.550c1.700.300 2.750 1.300 2.750 2.850v1H3ZM3 12.750h4.500M10.250 10.500l-1 1.750M12.750 11l-1 1.750',
  jacket: 'M7.5 3.500 4 5.250 2.750 15.500l2.750.500.750-6V16.500h7.500V10l.750 6 2.750-.500L16 5.250 12.500 3.500 10 8ZM10 8v8.500',
  knit: 'M7.5 3.5 4 5.25 2.75 15.5l2.75.5.75-6V16.5h7.5V10l.75 6 2.75-.5L16 5.25 12.5 3.5 10 8.25ZM6.25 13.75h7.5',
  sliders: 'M3.500 6h7M14.500 6h2M12.500 4v4M3.500 14h2M9.500 14h7M7.500 12v4'
}
iconPaths['heart-filled'] = iconPaths.heart

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const attributes = {
    class: 'icon',
    viewBox: '0 0 20 20',
    fill: name === 'heart-filled' ? 'currentColor' : 'none',
    stroke: 'currentColor',
    'stroke-width': name === 'more' ? '2.5' : '1.5',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
    focusable: 'false'
  }
  for (const [key, value] of Object.entries(attributes)) svg.setAttribute(key, value)
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', iconPaths[name] || '')
  svg.append(path)
  return svg
}
