const el = id => document.getElementById(id)
const tg = window.Telegram?.WebApp
let config
try {
  const raw = new URLSearchParams(location.hash.slice(1)).get('form').replaceAll('-', '+').replaceAll('_', '/')
  config = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw), c => c.charCodeAt(0))))
} catch {}
const live = config?.key && tg && tg.platform !== 'unknown'
const form = document.querySelector('form')
const submit = form.querySelector('button')
if (config?.key) {
  if (config.edit) {
    document.querySelector('h1').textContent = 'Editar recordatorio'
    submit.textContent = 'Guardar cambios'
  }
  for (const field of ['description','repeat','date','hour']) el(field).value = config[field]
  const enabled = document.createElement('input')
  enabled.type = 'checkbox'
  enabled.checked = config.enabled !== false
  const state = document.createElement('div')
  state.className = 'row'
  const label = document.createElement('label')
  label.append(enabled, 'Recordatorio activo')
  state.append(label)
  el('hint').after(state)
  const users = config.members.map((name,i) => {
    const row = document.createElement('div')
    row.className = 'row'
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.checked = config.selected.includes(i)
    label.append(input, name + (i === 0 ? ' (tú)' : ''))
    row.append(label)
    el('people').append(row)
    return input
  })
  const selected = () => users.flatMap((u,i) => u.checked ? [i] : [])
  function refresh() {
    const repeat = el('repeat').value
    const date = new Date(el('date').value + 'T12:00:00')
    let hint = ''
    if (!isNaN(date)) {
      if (repeat === 'weekly') hint = 'Cada ' + date.toLocaleDateString('es-CR',{weekday:'long'})
      if (repeat === 'monthly') hint = 'Día ' + date.getDate() + ' de cada mes. En meses más cortos se usará el último día.'
    }
    el('hint').textContent = hint
    el('hint').hidden = !hint
    if (!live) return
    el('notice').textContent = selected().length ? '' : 'Elige al menos una persona.'
    submit.disabled = !selected().length || !el('description').value.trim()
  }
  function send(data) {
    if (live) tg.sendData(JSON.stringify({kind:'reminder',key:config.key,...data}))
  }
  form.addEventListener('input',refresh)
  form.addEventListener('submit',event => {
    event.preventDefault()
    if (!submit.disabled) send({description:el('description').value.trim(),repeat:el('repeat').value,
      date:el('date').value,hour:el('hour').value,selected:selected(),enabled:enabled.checked})
  })
  el('cancel').onclick = () => send({cancel:true})
  refresh()
  if (live) {
    tg.ready()
    tg.expand()
  }
}
