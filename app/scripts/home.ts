const picks = [...document.querySelectorAll<HTMLAnchorElement>('[data-pick]')]
const panels = [...document.querySelectorAll<HTMLElement>('[data-panel]')]

function pick(id: string) {
  for (const button of picks) {
    const on = button.dataset.pick === id
    button.toggleAttribute('data-on', on)
    button.setAttribute('aria-pressed', String(on))
  }
  for (const panel of panels) panel.hidden = panel.dataset.panel !== id
}

for (const button of picks) {
  const id = button.dataset.pick!
  button.setAttribute('role', 'button')
  button.setAttribute('aria-pressed', String(button.hasAttribute('data-on')))
  button.addEventListener('click', (event) => {
    event.preventDefault()
    pick(id)
  })
  button.addEventListener('keydown', (event) => {
    if (event.key !== ' ') return
    event.preventDefault()
    pick(id)
  })
}

/* The printed CV has its own faces, and the screen never asks for them. Print does not
   wait for a font, so they are fetched first. */
const faces = ['300 40px Cormorant', '500 15px Cormorant', '11px Geist', '10px "Geist Mono"']
const ready = () => Promise.all(faces.map((face) => document.fonts.load(face))).catch(() => {})

document.querySelector('[data-print]')?.addEventListener('click', async () => {
  await ready()
  print()
})

/* Ctrl+P gives no time to wait; the modifier alone is the warning. */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Control' || event.key === 'Meta') void ready()
})

export {}
