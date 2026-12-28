const fabrics = {
  plain: 'Trơn',
  pinstripe: 'Sọc dọc',
  stripe: 'Sọc ngang',
  check: 'Kẻ ô',
  gingham: 'Caro nhỏ',
  tartan: 'Caro lớn',
  herringbone: 'Xương cá'
}

// Each swatch is the same weave tile that dresses the mannequin.
const swatchCloth = '#3d5478'
function dressSwatch(sample, id) {
  sample.style.backgroundColor = swatchCloth
  const tile = typeof textileTile === 'function' && textileTile(id, swatchCloth, id === 'tartan' ? .9 : id === 'herringbone' ? 1.5 : 1.1)
  if (!tile) return
  sample.style.backgroundImage = 'url(' + tile.toDataURL() + ')'
  sample.style.backgroundSize = tile.units + 'px ' + tile.units + 'px'
}

function fabricPicker(select) {
  if (select.classList.contains('fabricNative')) {
    select.dispatchEvent(new Event('change'))
    return
  }
  const initial = select.value || 'plain'
  const picker = document.createElement('div')
  picker.className = 'fabricPicker'
  picker.setAttribute('role', 'group')
  // Keeps the scrolling row from becoming a second tab stop.
  picker.tabIndex = -1
  const label = select.getAttribute('aria-label') || 'Họa tiết vải'
  picker.setAttribute('aria-label', label)
  select.setAttribute('aria-label', label)
  select.classList.add('fabricNative')
  select.replaceChildren()
  for (const [id, title] of Object.entries(fabrics)) {
    select.add(new Option(title, id))
    const button = document.createElement('button')
    button.type = 'button'
    const sample = document.createElement('span')
    sample.dataset.fabric = id
    sample.setAttribute('aria-hidden','true')
    dressSwatch(sample, id)
    button.append(sample, title)
    button.value = id
    // The native select is the single tab stop; arrow keys change it.
    button.tabIndex = -1
    button.onclick = () => {
      select.value = id
      select.dispatchEvent(new Event('change', {bubbles:true}))
    }
    picker.append(button)
  }
  select.after(picker)
  select.value = Object.hasOwn(fabrics, initial) ? initial : 'plain'
  function sync() {
    for (const button of picker.children) {
      const chosen = button.value === select.value
      button.setAttribute('aria-pressed', String(chosen))
      if (chosen) reveal(button)
    }
  }
  // Scroll only the swatch row, never the page.
  function reveal(button) {
    const row = picker.getBoundingClientRect()
    const box = button.getBoundingClientRect()
    if (!row.width) return
    if (box.left < row.left) picker.scrollLeft -= row.left - box.left
    else if (box.right > row.right) picker.scrollLeft += box.right - row.right
  }
  select.addEventListener('focus', sync)
  select.addEventListener('change', sync)
  select.form?.addEventListener('reset', () => queueMicrotask(sync))
  sync()
  return sync
}
