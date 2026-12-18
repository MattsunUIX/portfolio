const allProjects = [
  ['Inventory', 'Inventory.png'],
  ['Daily Rewards', 'Daily Rewards.png'],
  ['Quests', 'Quests.png'],
  ['Horror Menu', 'UI.png'],
  ['Arcade Chair', 'arcade.png'],
  ['Peppermint Chair', 'peppermint.png'],
  ['Shadow Chair', 'shadow.png'],
  ['Neon Chair', 'neon.png'],
  ['Racing Chair', 'racing.png'],
  ['Frost Chair', 'frost.png'],
  ['Dragon Chair', 'dragon.png'],
  ['Cloud Chair', 'cloud.png']
]
const ui = document.querySelector('#ui .grid')
const models = document.querySelector('#models .grid')
const projects = allProjects.filter((_, i) => i < 4 ? ui : models)
const viewer = document.querySelector('dialog')
const preview = viewer?.querySelector('img')
let current = 0
function show(index) {
  current = (index + projects.length) % projects.length
  const [title, file] = projects[current]
  preview.src = file
  preview.alt = title
  viewer.querySelector('span').textContent = title
  if (!viewer.open) viewer.showModal()
}
projects.forEach(([title, file], index) => {
  const button = document.createElement('button')
  button.innerHTML = '<span class="frame"><img loading="lazy" alt=""></span>'
  button.querySelector('img').src = file
  button.append(title)
  button.onclick = () => show(index)
  const gallery = allProjects.indexOf(projects[index]) < 4 ? ui : models
  gallery.append(button)
})
if (viewer) {
let swipeStart
preview.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null
}, {passive:true})
preview.addEventListener('touchend', event => {
  if (!swipeStart) return
  const end = event.changedTouches[0]
  const dx = end.clientX - swipeStart.clientX
  const dy = end.clientY - swipeStart.clientY
  swipeStart = null
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)*1.5) {
    show(current + (dx < 0 ? 1 : -1))
  }
})
viewer.querySelector('.close').onclick = () => viewer.close()
viewer.querySelector('.controls button').onclick = () => show(current - 1)
viewer.querySelector('.controls button:last-child').onclick = () => show(current + 1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') show(current - 1)
  if (event.key === 'ArrowRight') show(current + 1)
}
viewer.onclick = event => {
  if (event.target === viewer) viewer.close()
}
}
const motion = document.querySelector('#motion')
for (let i = 0; motion && i < (models ? 22 : 86); i++) {
  const spark = document.createElement('i')
  spark.style.left = Math.random()*100 + '%'
  spark.style.top = Math.random()*110 + '%'
  spark.style.setProperty('--length', (i%4 ? 4 + Math.random()*15 : 40 + Math.random()*135) + 'px')
  spark.style.setProperty('--time', 4 + Math.random()*8 + 's')
  spark.style.setProperty('--alpha', .15 + Math.random()*.65)
  spark.style.animationDelay = -Math.random()*12 + 's'
  motion.append(spark)
}
const pause = document.querySelector('#pause')
if (pause) pause.onclick = () => {
  const paused = document.querySelector('#home').classList.toggle('paused')
  pause.textContent = paused ? '▶' : 'Ⅱ'
  pause.title = paused ? 'Resume animation' : 'Pause animation'
  pause.setAttribute('aria-label', pause.title)
}
const letters = document.querySelectorAll('h1 path')
letters.forEach((letter,index) => letter.style.animationDelay = index * .075 + 's')
if (letters.length) document.querySelector('.brand').onclick = event => {
  event.preventDefault()
  window.scrollTo(0,0)
  letters.forEach(letter => letter.getAnimations().forEach(animation => {
    animation.cancel()
    animation.play()
  }))
}

for (const rail of document.querySelectorAll('.rail')) {
  let manual = false
  const takeControl = () => { manual = true }
  rail.addEventListener('pointerdown', takeControl)
  rail.addEventListener('focusin', takeControl)
  rail.addEventListener('wheel', event => {
    if (event.deltaX || event.shiftKey) takeControl()
  })
  function slide() {
    if (manual || matchMedia('(max-width:760px), (pointer:coarse), (prefers-reduced-motion:reduce)').matches) return
    const bounds = rail.getBoundingClientRect()
    const travel = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    const start = Math.max(0, scrollY + bounds.top - innerHeight)
    const end = Math.min(travel, scrollY + bounds.top - 90)
    const progress = (scrollY - start) / Math.max(1, end - start)
    rail.scrollLeft = Math.max(0, Math.min(1, progress)) * (rail.scrollWidth - rail.clientWidth)
  }
  addEventListener('scroll', slide, {passive:true})
  addEventListener('resize', slide)
  slide()
}
