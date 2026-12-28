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
function swatchRules() {
  if (typeof textileTile !== 'function') return ''
  return Object.keys(fabrics).map(id => {
    const tile = textileTile(id, swatchCloth, id === 'tartan' ? .9 : id === 'herringbone' ? 1.5 : 1.1)
    if (!tile) return ''
    return `.fabricPicker [data-fabric=${id}] {
      background-image: url(${tile.toDataURL()});
      background-size: ${tile.units}px ${tile.units}px;
      background-position: center;
    }`
  }).join('')
}

function fabricPicker(select) {
  if (select.classList.contains('fabricNative')) {
    select.dispatchEvent(new Event('change'))
    return
  }
  if (!document.getElementById('fabricPickerStyles')) {
    const style = document.createElement('style')
    style.id = 'fabricPickerStyles'
    style.textContent = `
      select.fabricNative {
        position: absolute;
        clip-path: inset(50%);
        inline-size: var(--ds-space-2);
        block-size: var(--ds-space-2);
        min-height: 0;
        padding: 0;
        border: none;
        overflow: hidden;
      }
      .fabricPicker {
        display: flex;
        min-width: 0;
        max-width: 100%;
        gap: var(--ds-space-6);
        padding: var(--ds-space-4);
        overflow-x: auto;
        overscroll-behavior-inline: contain;
        scrollbar-width: thin;
        scroll-padding-inline: var(--ds-space-4);
      }
      .fabricPicker button {
        display: grid;
        /* Three and a half swatches, so the cut-off one shows that the row scrolls. */
        flex: 0 0 calc((100% - var(--ds-space-6) * 3) / 3.5);
        justify-items: center;
        align-content: center;
        gap: var(--ds-space-4);
        min-width: var(--ds-space-64);
        min-height: var(--ds-size-target-min);
        padding: var(--ds-space-6);
        font: var(--ds-text-body-sm);
        white-space: nowrap;
        color: var(--ds-color-text-primary);
        border-radius: var(--ds-radius-8);
      }
      .fabricPicker button[aria-pressed=true] {
        background: var(--ds-color-bg-accent-subtle);
        border-color: var(--ds-color-border-focus);
        color: var(--ds-color-text-accent);
        font-weight: var(--ds-font-weight-heading);
      }
      select.fabricNative:focus-visible + .fabricPicker button[aria-pressed=true] {
        outline: var(--ds-space-2) solid var(--ds-color-border-focus);
        outline-offset: calc(var(--ds-space-2) * -1);
      }
      /* Swatches show cloth, so their colour stays the same in both themes. */
      .fabricPicker span {
        width: var(--ds-space-48);
        height: var(--ds-space-32);
        border-radius: var(--ds-radius-4);
        background-color: ${swatchCloth};
      }
      @media (min-width: 48rem) {
        .fabricPicker { flex-wrap: wrap }
        .fabricPicker button { flex-basis: auto }
      }
    ` + swatchRules()
    document.head.append(style)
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
