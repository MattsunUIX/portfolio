const planet = document.querySelector('#planet')
const space = planet.getContext('2d')
const sky = document.createElement('canvas')
sky.width = 900
sky.height = 650
const stars = sky.getContext('2d')
for (let i = 0; i < 280; i++) {
  stars.fillStyle = 'rgba(255,225,226,' + Math.random() * .9 + ')'
  stars.beginPath()
  stars.arc(Math.random()*900, Math.random()*650, .35 + Math.random()**4 * 1.3, 0, 2*Math.PI)
  stars.fill()
}
const home = planet.parentElement
home.style.setProperty('--stars', 'url(' + sky.toDataURL() + ')')

// Paint a periodic atmosphere so the cloud belts wrap at the meridian.
const clouds = document.createElement('canvas')
clouds.width = 1200
clouds.height = 480
const paint = clouds.getContext('2d')
paint.fillStyle = '#ec4e4e'
paint.fillRect(0,0,1200,480)
for (let y = -20; y < 500; y++) {
  const tone = 60 + 18*Math.sin(y*.04) + 8*Math.cos(y*.18) + 10*Math.random()
  paint.strokeStyle = 'hsl(' + (5+5*Math.cos(y*.07)) + ' 85% ' + tone + '%)'
  paint.lineWidth = 2.5
  paint.beginPath()
  for (let x = 0; x <= 1200; x += 4) {
    const angle = x*Math.PI/600
    const wave = 5*Math.sin(angle*3+y*.06) + 2*Math.cos(angle*7-y*.1)
    paint.lineTo(x,y+wave+Math.random())
  }
  paint.stroke()
}
function gradient(fill, stops) {
  for (const [offset,color] of stops) fill.addColorStop(offset,color)
  return fill
}
function disc(x,y,radius,fill) {
  space.fillStyle = fill
  space.beginPath()
  space.arc(x,y,radius,0,2*Math.PI)
  space.fill()
}
function rings(front) {
  space.save()
  space.scale(1,.22)
  const dust = gradient(space.createRadialGradient(0,0,265,0,0,594), [
    [0,'#ff675900'],[.17,'#ff563d60'],[.2,'#ff9985cc'],[.35,'#ffb39aaa'],
    [.38,'#ff4539aa'],[.4,'#32020e44'],[.43,'#30040822'],[.44,'#ffaf99ee'],
    [.61,'#ff5744cc'],[.72,'#b1193380'],[.73,'#ff9a9588'],[1,'#ff123000']
  ])
  space.fillStyle = dust
  space.beginPath()
  space.arc(0,0,594,front?0:Math.PI,front?Math.PI:2*Math.PI)
  space.fill()
  for (let r=323;r<534;r+=3.7) {
    space.strokeStyle = 'rgba(255,207,174,' + (.18+.17*Math.sin(r)) + ')'
    space.lineWidth = 1.6
    space.beginPath()
    space.arc(0,0,r,front?0:Math.PI,front?Math.PI:2*Math.PI)
    space.stroke()
  }
  space.restore()
}
let drag = null
let longitude = 0
let tilt = 0
let velocity = 0
const pointer = {x:0, y:0}
const offset = {x:0, y:0}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

planet.addEventListener('pointerdown', event => {
  if (drag || event.button !== 0) return
  planet.setPointerCapture(event.pointerId)
  drag = {id:event.pointerId, x:event.clientX, y:event.clientY, time:event.timeStamp}
  velocity = 0
})
home.addEventListener('pointermove', event => {
  if (drag) {
    if (drag.id !== event.pointerId) return
    const scale = 1200 / planet.clientWidth
    const dx = (event.clientX - drag.x) * scale
    const dy = (event.clientY - drag.y) * scale
    longitude -= dx * .85
    if (event.pointerType !== 'touch' || Math.abs(dx) > Math.abs(dy)) {
      tilt = Math.max(-.12, Math.min(.30, tilt + dy * .0025))
    }
    velocity = Math.max(-850, Math.min(850, -850 * dx / Math.max(12,event.timeStamp-drag.time)))
    drag.x = event.clientX
    drag.y = event.clientY
    drag.time = event.timeStamp
    draw(elapsed)
  } else if (event.pointerType === 'mouse') {
    const bounds = planet.getBoundingClientRect()
    pointer.x = Math.max(-1, Math.min(1, 2*(event.clientX-bounds.left)/bounds.width-1))
    pointer.y = Math.max(-1, Math.min(1, 2*(event.clientY-bounds.top)/bounds.height-1))
  }
})
planet.addEventListener('lostpointercapture', event => {
  if (drag?.id !== event.pointerId) return
  if (event.timeStamp-drag.time > 90 || reduced.matches || home.classList.contains('paused')) velocity = 0
  drag = null
})
home.addEventListener('pointerleave', () => {
  pointer.x = pointer.y = 0
})
function draw(time) {
  space.clearRect(0,0,1200,820)
  space.save()
  space.translate(600+offset.x*18,410+10*Math.sin(time*.65)+offset.y*14)
  space.rotate(-.45+tilt+.025*Math.sin(time*.35)+offset.y*.07)
  const angle = time*.32 + 3.9
  function moon() {
    const x = Math.cos(angle)*495
    const y = Math.sin(angle)*272
    disc(x,y,23,gradient(space.createRadialGradient(x+13,y-10,0,x,y,24),
      [[0,'#fff1cc'],[.44,'#f29284'],[.77,'#49091a'],[1,'#13040b']]))
  }
  if (Math.sin(angle)<0) moon()
  disc(0,0,370,gradient(space.createRadialGradient(0,0,260,0,0,370),[[0,'#ff182b12'],[1,'#ff002000']]))
  rings(false)
  space.save()
  space.scale(1.16,1.16)
  disc(0,0,224,'#50121c')
  space.clip()
  // Orthographic projection of longitude and latitude on the visible hemisphere.
  for (let x=-224;x<224;x+=2) {
    const z = Math.sqrt(224**2-(x+1)**2)
    const meridian = 600+Math.asin((x+1)/224)*600/Math.PI
    const u = ((meridian + longitude - offset.x*38)%1200 + 1200)%1200
    space.drawImage(clouds,Math.min(u,1198),0,2,480,x,-224+(z-224)*.12,2.4,448)
  }
  disc(0,0,225,gradient(space.createRadialGradient(142,-109,0,116,-88,360),[
    [0,'#fff5dcbb'],[.27,'#ffc29944'],[.45,'#ad001822'],[.66,'#45021799'],
    [.84,'#160310ed'],[1,'#07040cfa']]))
  disc(0,0,225,gradient(space.createRadialGradient(0,0,190,0,0,224),
    [[0,'#ff354000'],[.9,'#ff615122'],[1,'#ffb99caa']]))
  space.restore()
  rings(true)
  if (Math.sin(angle)>=0) moon()
  space.restore()
}
let elapsed = 0
let last = 0
function animate(now) {
  if (now-last>=33) {
    if (!reduced.matches && !home.classList.contains('paused') && home.getBoundingClientRect().bottom>0) {
      const dt = Math.min(now-last,100)/1000
      elapsed += dt
      if (!drag) {
        longitude += (31+velocity)*dt
        velocity *= Math.exp(-4*dt)
        const ease = 1-Math.exp(-6*dt)
        offset.x += (pointer.x-offset.x)*ease
        offset.y += (pointer.y-offset.y)*ease
        draw(elapsed)
      }
    }
    last = now
  }
  requestAnimationFrame(animate)
}
draw(0)
requestAnimationFrame(animate)
