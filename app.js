const el = id => document.getElementById(id)
const tg = window.Telegram?.WebApp
const params = new URLSearchParams(location.hash.slice(1))
let config
try {
  const raw = params.get('form').replaceAll('-', '+').replaceAll('_', '/')
  config = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw), c => c.charCodeAt(0))))
} catch {}
const demo = !config?.key || !tg || tg.platform === 'unknown'
if (demo) {
  config = {members:['Persona A','Persona B'], cats:['🛒 Despensa','🚌 Transporte público'], date:new Date().toISOString().slice(0,10), payer:0}
} else {
  el('project').textContent = config.project
  el('notice').hidden = true
  tg.ready()
  tg.expand()
}
el('date').value = config.date
config.cats.forEach((name,i) => el('category').add(new Option(name,i)))
const members = config.members.map((name,i) => {
  el('payer').add(new Option(name,i))
  const row = document.createElement('div')
  row.className = 'row'
  row.innerHTML = '<label><input type="checkbox" checked><span></span></label><input type="number" min="1" max="100" required><b></b>'
  row.querySelector('span').textContent = name
  const [check,pct] = row.querySelectorAll('input')
  pct.setAttribute('aria-label','Porcentaje de '+name)
  pct.value = Math.floor(100/config.members.length) + Number(i < 100%config.members.length)
  el('people').append(row)
  return {check,pct,output:row.querySelector('b')}
})
el('payer').value = config.payer
const form = document.querySelector('form')
const submit = form.querySelector('button')
function refresh() {
  const currency = el('currency').value
  const usd = currency === 'USD'
  el('symbol').textContent = usd ? '$' : '₡'
  el('hint').textContent = usd ? 'Dólares con hasta dos decimales' : 'Colones enteros, sin separadores de miles'
  const amount = el('amount').value.trim().replace(',','.')
  const units = Math.round(Number(amount)*(usd?100:1))
  const valid = (usd ? /^\d+([.]\d{1,2})?$/ : /^\d+$/).test(amount) && units>0 && units<=99999999999
  const personal = form.elements.mode.value === 'personal'
  const payer = Number(el('payer').value)
  el('people').hidden = personal
  const custom = form.elements.mode.value === 'percent'
  const weights = members.map(({check,pct},i) => {
    pct.hidden = !custom
    pct.disabled = !custom || !check.checked
    if (personal) return Number(i === payer)
    return check.checked ? (custom ? Number(pct.value) : 1) : 0
  })
  const sum = weights.reduce((a,b)=>a+b,0)
  const ok = sum>0 && (!custom || sum===100) && weights.every(n=>Number.isInteger(n)&&n>=0)
  const shares = weights.map(w=>ok&&valid ? Math.floor(units*w/sum) : 0)
  if (ok && valid) {
    const order = weights.map((w,i)=>({i,r:units*w%sum})).sort((a,b)=>b.r-a.r)
    const extra = units - shares.reduce((a,b)=>a+b,0)
    order.slice(0,extra).forEach(({i})=>shares[i]++)
  }
  members.forEach(({output},i)=>output.textContent = ok&&valid ? el('symbol').textContent+(usd?(shares[i]/100).toFixed(2):shares[i].toLocaleString('es-CR')) : '—')
  el('status').textContent = personal
    ? config.members[payer]+' cubre el 100 %'+(valid ? ' · '+members[payer].output.textContent : '')+' · Sin deuda'
    : custom ? 'Asignado '+sum+' % de 100 %' : sum+' participante(s)'
  submit.disabled = demo || !valid || !ok || !el('detail').value.trim()
  return {key:config.key, currency, amount, detail:el('detail').value.trim(), date:el('date').value, category:Number(el('category').value), payer, personal, custom, weights}
}
form.addEventListener('input',refresh)
form.addEventListener('submit',event=>{
  event.preventDefault()
  const data = refresh()
  if (!submit.disabled && form.reportValidity()) tg.sendData(JSON.stringify(data))
})
refresh()
