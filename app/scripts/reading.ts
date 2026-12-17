for (const pre of document.querySelectorAll('.prose pre')) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'copy'
  button.textContent = 'copy'
  button.setAttribute('aria-label', 'Copy to clipboard')
  let timer = 0

  button.addEventListener('click', async () => {
    const code = pre.querySelector('code') ?? pre
    try {
      await navigator.clipboard.writeText(code.textContent ?? '')
      button.textContent = 'copied'
    } catch {
      /* Denied, or no clipboard over plain http. Select it instead so the
         keyboard shortcut still works. */
      getSelection()?.selectAllChildren(code)
      button.textContent = 'selected'
    }
    clearTimeout(timer)
    timer = window.setTimeout(() => (button.textContent = 'copy'), 1500)
  })

  /* Around the block, not in it: the block scrolls sideways and the button stays. */
  const block = document.createElement('div')
  block.className = 'block'
  pre.replaceWith(block)
  block.append(pre, button)
}

/* Code that runs off the side has to be reachable by keyboard to be read. */
for (const pre of document.querySelectorAll<HTMLElement>('.prose pre')) if (pre.scrollWidth > pre.clientWidth) pre.tabIndex = 0

/* The section being read is the last one whose heading has come up to the top, or the last
   of all once the page ends and its heading can come no higher. */
const headings = [...document.querySelectorAll('.prose h2')]
const links = [...document.querySelectorAll('.toc a')]

function mark() {
  const ended = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
  const at = ended ? headings.length - 1 : headings.findLastIndex((heading) => heading.getBoundingClientRect().top < 100)
  links.forEach((link, i) => (i === at ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')))
}

addEventListener('scroll', mark, { passive: true })
mark()

export {}
