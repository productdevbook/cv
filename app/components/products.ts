import { Img } from '@hamur/image/html'
import { products as list, type Product, type Shot } from '../../src/data/cv.ts'
import { esc, host, out } from './html.ts'
import { scene, scenes } from './scene.ts'

const image = ({ src, width, height, alt }: Shot, sizes: string) => Img({ src, width, height, alt, sizes, loading: 'lazy' })

const heading = ({ name, means }: Product) => `<h3>${esc(name)}${means ? ` <span>${esc(means)}</span>` : ''}</h3>`

/* The first one, with a site for each half. */
const headline = (product: Product) => `<article id="${product.id}" class="headline">
<div class="split"><div class="picture">${scene(product.id)}</div><div class="beside">${heading(product)}<p>${esc(product.description)}</p></div></div>
<div class="sites">${product
  .sites!.map(
    ({ url, caption, shot }) =>
      `<figure>${image(shot, '100vw lg:46vw xl:568px')}<figcaption>${esc(caption)}<br>${out(url, host(url))}</figcaption></figure>`,
  )
  .join('')}</div></article>`

const article = (product: Product) => {
  const { id, description, url, shot } = product
  const tall = shot!.height > shot!.width
  return `<article id="${id}" class="product"><div class="about">${id in scenes ? scene(id) : ''}${heading(product)}<p>${esc(description)}</p><p class="url">${out(url, host(url))}</p></div>
<div class="beside${tall ? ' tall' : ''}">${image(shot!, tall ? '380px' : '100vw lg:56vw xl:692px')}</div></article>`
}

export const products = () => `<section id="products" class="deep"><div class="wrap band">
<div class="intro"><h2>Products</h2><p>Apps I build and sell, and an open source framework.</p></div>
${list.map((product) => (product.sites ? headline(product) : article(product))).join('\n')}
</div></section>`
