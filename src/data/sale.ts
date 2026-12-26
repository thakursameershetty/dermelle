/** The seasonal sale. Set `on` to false to take it off the whole site; it also stops by itself after the last day. */
const settings = { on: true, name: 'Winter sale', off: 0.2, lastDay: '2027-01-31' }

// For showing both versions: add ?sale=off or ?sale=on to any address. It lasts until the tab is closed.
const asked = () => {
  try {
    const q = new URLSearchParams(location.search).get('sale')
    if (q === 'on' || q === 'off') sessionStorage.setItem('dermelle.sale', q)
    return sessionStorage.getItem('dermelle.sale')
  } catch { return null }
}
const choice = asked()
const running = Date.now() < Date.parse(`${settings.lastDay}T23:59:59+05:30`)

export const sale = choice === 'off' || (choice !== 'on' && !(settings.on && running)) ? null : {
  name: settings.name, off: settings.off, percent: `${Math.round(settings.off * 100)}%`,
  until: new Date(`${settings.lastDay}T12:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }),
}
