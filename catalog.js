// Each style offers plain colourways. A colour enters the personal wardrobe only on selection.
const catalog = (() => {
  const palette = {
    white: ['Trắng', '#ffffff'],
    ivory: ['Trắng ngà', '#f6f3e9'],
    cream: ['Kem', '#fffaf0'],
    oatmeal: ['Yến mạch', '#ddd4c4'],
    sand: ['Be cát', '#c1a47c'],
    khaki: ['Kaki', '#ad9971'],
    camel: ['Nâu camel', '#b27e49'],
    taupe: ['Nâu xám', '#897b70'],
    brown: ['Nâu da bò', '#805438'],
    chocolate: ['Nâu sô-cô-la', '#49352b'],
    stone: ['Xám đá', '#a49f96'],
    silver: ['Xám nhạt', '#cbced1'],
    grey: ['Xám', '#858889'],
    charcoal: ['Xám than', '#43464b'],
    black: ['Đen', '#18191c'],
    blueBlack: ['Xanh đen', '#182338'],
    navy: ['Xanh navy', '#25354e'],
    cobalt: ['Xanh coban', '#3157a4'],
    royal: ['Xanh dương', '#4279b6'],
    sky: ['Xanh da trời', '#acd1ed'],
    powder: ['Xanh phấn', '#d4e5ed'],
    petrol: ['Xanh cổ vịt', '#22585c'],
    mint: ['Xanh bạc hà', '#c2e1d3'],
    sage: ['Xanh xô thơm', '#99ad94'],
    olive: ['Xanh ô liu', '#77784b'],
    moss: ['Xanh rêu', '#65704b'],
    forest: ['Xanh lá đậm', '#244f3f'],
    green: ['Xanh lá', '#498f55'],
    lemon: ['Vàng nhạt', '#f4e2a0'],
    yellow: ['Vàng', '#e9bf43'],
    mustard: ['Vàng mù tạt', '#bf8d32'],
    orange: ['Cam', '#db743a'],
    rust: ['Cam đất', '#ad5538'],
    red: ['Đỏ', '#bb3338'],
    burgundy: ['Đỏ rượu', '#742e3c'],
    pink: ['Hồng nhạt', '#efc9d0'],
    rose: ['Hồng đất', '#bd7d7c'],
    lavender: ['Tím nhạt', '#c9bfdf'],
    purple: ['Tím', '#765288'],
    indigo: ['Xanh chàm', '#233b59'],
    darkDenim: ['Xanh denim đậm', '#304f70'],
    denim: ['Xanh denim', '#456480'],
    washed: ['Xanh bạc màu', '#7094b4'],
    lightDenim: ['Xanh denim nhạt', '#9dbad0'],
    ice: ['Xanh băng', '#c2d5e2'],
    fadedBlack: ['Đen bạc màu', '#383b40']
  }

  const basics = ['white', 'ivory', 'cream', 'sand', 'silver', 'grey', 'charcoal', 'black', 'navy']
  const tees = [...basics, 'oatmeal', 'taupe', 'brown', 'chocolate', 'cobalt', 'royal', 'sky', 'petrol',
    'mint', 'sage', 'olive', 'forest', 'green', 'lemon', 'yellow', 'mustard', 'orange', 'rust',
    'red', 'burgundy', 'pink', 'rose', 'lavender', 'purple']
  const shirts = [...basics, 'blueBlack', 'powder', 'sky', 'royal', 'cobalt', 'denim', 'mint', 'sage',
    'moss', 'forest', 'lemon', 'pink', 'rose', 'lavender', 'burgundy', 'brown']
  const trousers = [...basics, 'stone', 'taupe', 'khaki', 'camel', 'brown', 'chocolate', 'blueBlack',
    'indigo', 'olive', 'moss', 'burgundy']
  const jeans = ['white', 'ivory', 'sand', 'ice', 'lightDenim', 'washed', 'denim', 'darkDenim',
    'indigo', 'blueBlack', 'silver', 'grey', 'charcoal', 'fadedBlack', 'black']
  const jackets = [...basics, 'stone', 'khaki', 'camel', 'taupe', 'brown', 'chocolate', 'blueBlack',
    'olive', 'moss', 'forest', 'burgundy']
  const shoes = ['white', 'ivory', 'cream', 'sand', 'silver', 'grey', 'charcoal', 'navy', 'black',
    'brown', 'chocolate', 'olive', 'burgundy']
  const leather = ['black', 'chocolate', 'brown', 'camel', 'sand', 'taupe', 'navy', 'burgundy']

  const knits = ['ivory', 'oatmeal', 'sand', 'camel', 'brown', 'chocolate', 'silver', 'grey', 'charcoal',
    'black', 'blueBlack', 'navy', 'royal', 'sky', 'petrol', 'sage', 'olive', 'forest', 'mustard',
    'rust', 'burgundy', 'rose', 'lavender']

  function style(group, cut, name, keys) {
    return { group, cut, name, colors: keys.map(key => palette[key]) }
  }

  return [
    style(0, 0, 'Áo phông cổ tròn', tees),
    style(0, 1, 'Sơ mi cổ bẻ', shirts),
    style(0, 2, 'Áo polo', [...basics, 'sky', 'cobalt', 'mint', 'olive', 'forest', 'red', 'burgundy', 'pink', 'brown']),
    style(0, 3, 'Áo len cổ lọ', [...jackets, 'oatmeal', 'mustard', 'rust']),
    style(0, 4, 'Sơ mi Oxford', shirts),
    style(0, 5, 'Sơ mi cổ trụ', [...basics, 'sky', 'powder', 'mint', 'sage', 'olive', 'pink', 'oatmeal']),
    style(0, 6, 'Sơ mi ngắn tay', shirts),
    style(0, 7, 'Áo thun dài tay', tees),
    style(0, 8, 'Áo thun cổ V', tees),
    style(4, 0, 'Áo len cổ tròn', knits),
    style(4, 1, 'Áo len cổ V', knits),
    style(4, 2, 'Áo cardigan', knits),
    style(4, 3, 'Áo gile len', knits),
    style(4, 4, 'Áo len khóa kéo', knits),
    style(4, 5, 'Sơ mi khoác', [...jackets, 'denim', 'rust']),
    style(1, 0, 'Quần âu', trousers),
    style(1, 1, 'Quần chino', trousers),
    style(1, 2, 'Quần jeans', jeans),
    style(1, 3, 'Quần ống rộng', trousers),
    style(1, 4, 'Quần short', [...basics, 'khaki', 'olive', 'moss', 'sage', 'sky', 'brown']),
    style(2, 0, 'Sneaker', shoes),
    style(2, 1, 'Loafer', leather),
    style(2, 2, 'Sneaker cổ cao', shoes),
    style(2, 3, 'Boot', leather),
    style(3, 0, 'Áo khoác jeans', jeans),
    style(3, 1, 'Áo khoác bomber', jackets),
    style(3, 2, 'Áo khoác dài', jackets),
    style(3, 3, 'Áo khoác Harrington', [...jackets, 'red', 'rust']),
    style(3, 4, 'Áo khoác blouson', jackets),
    style(3, 5, 'Áo gió', [...jackets, 'sky', 'cobalt', 'red', 'orange', 'yellow']),
    style(3, 6, 'Áo blazer', trousers)
  ]
})()
