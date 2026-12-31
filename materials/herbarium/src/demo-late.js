// Each step uses the preview's own controls and yields to the host between actions.
const click = (selector, i = 0) => ({tap}) => tap(selector, i)
const edit = (selector, text, i = 0) => ({input}) => input(selector, text, i)
const press = (selector, name) => ({key}) => key(selector, name)
const change = fields => ({set}) => set(fields)
const menu = click('.h-mtrigger')
const command = index => click('.h-mboard button', index)
const column = i => click('.h-mbar button', i)
const garden = i => click('.h-mpaths button', i)
const second = click('.h-mstops button', 1)
const send = click('.h-moutbox .h-mtrigger')
const faces = click('.h-t-more')
const all = click('.h-t-shells .h-t-head button')
const hex = text => ({input, key}) => {
  input('.h-t-hex input', text)
  key('.h-t-hex input', 'Enter')
}
const calendar = click('.h-dtrigger')
const cell = n => click('.h-dgrid button', n - 1)
const deliver = click('.h-b-mail [type="submit"]')
const crop = i => click('.h-b-controls button', i)
const swatch = click('.i-chip')
const shade = i => click('.i-shade', i)
const palette = click('.i-list')
const run = press('.i-commands input', 'Enter')
const example = click('.i-boat > div button')
const move = name => press('.i-stack [data-key="0"]', name)

export const late = {
  '77': [menu, command(0), menu, command(1)],
  '78': [menu, command(0), menu, command(1)],
  '79': [
    column(0),
    ({tap, value}) => tap('.h-mboard button', (value.page + 1) % 3),
    column(1), command(0), column(2), command(0)
  ],
  '80': [garden(2), second, garden(0), second, garden(1), second],
  '81': [
    click('.h-mwindow .h-mtrigger'),
    edit('.h-mrename input', '月'),
    ({input, value}) => input('.h-mrename input', value.title === '月照西窗' ? '月出东山' : '月照西窗'),
    click('.h-mrename [type="submit"]')
  ],
  '82': [send, send, ({root, tap}) => {
    if (root.querySelector('.h-mtoast button')) tap('.h-mtoast button')
  }],
  '83': [faces, click('[data-face="5"]'), faces, click('.h-t-globe'), click('[data-face="0"]')],
  '84': [click('.h-t-option', 2), click('.h-t-option', 0), all, all, click('.h-t-option', 1)],
  // Returning to a scrolled-away preview may resume with a tag already removed.
  '85': [({value, tap}) => {
    if (value.items.length < 4) tap('.h-t-tags .h-t-head button')
    else if (value.selected.includes(2)) tap('.h-t-tag [aria-label^="移除"]', 2)
    else tap('.h-t-tag', 2)
  }],
  '86': [change({start:'09:30'}), change({end:'21:45'}), change({end:'04:20'}), change({start:'06:15', end:'18:40'})],
  '87': [change({s:76,b:62}), change({s:29,b:95}), change({s:55,b:45}), change({s:41,b:83})],
  '88': [hex('#739B87'), hex('#9585AF'), hex('#D4849A')],
  '89': [change({h:217}), change({a:36}), change({h:343}), change({a:100})],
  '90': [edit('.h-ddigit input', '26', 2), change({date:'2026-08-05'}), change({date:'2026-03-17'})],
  '91': [calendar, cell(24), calendar, cell(8)],
  '92': [cell(4), cell(13), cell(17), cell(26)],
  '93': [edit('.h-ddigit input', '12', 2), change({end:'2026-05-12'}), change({start:'2026-04-04', end:'2026-04-21'})],
  '94': [calendar, cell(24), click('.h-dhead button', 1), cell(10), calendar, cell(5), cell(18)],
  '95': [cell(4), cell(6), cell(10), cell(1), cell(5)],
  '96': [cell(6), cell(10), cell(3), cell(5)],
  '97': [cell(2), cell(5), cell(11), cell(7)],
  '98': [cell(4), cell(11), cell(2), cell(7)],
  '99': [
    ({input, key}) => { input('.h-b-field input', '白'); key('.h-b-field input', 'Enter') },
    edit('.h-b-field input', '白玉兰'), edit('.h-b-field input', '白玉兰花苞')
  ],
  '100': [
    ({value, input}) => input('.h-b-mail input', value.name === '凤仙花' ? '紫茉莉' : '凤仙花'),
    ({value, input}) => input('.h-b-mail input', value.name === '凤仙花' ? 'seed@example.com' : 'flora@example.com', 1),
    change({fail:true}), deliver, deliver
  ],
  // Signal the focus pose without moving the user's caret or opening a mobile keyboard.
  '101': [
    ({root, input}) => {
      root.querySelector('.h-b-label input').dispatchEvent(new FocusEvent('focus'))
      input('.h-b-label input', '西')
    },
    edit('.h-b-label input', '西湖'), edit('.h-b-label input', '西湖孤山北麓'),
    ({root, input}) => { root.querySelector('.h-b-label input').dispatchEvent(new FocusEvent('blur')); input('.h-b-label input', '') }
  ],
  '102': [crop(0), change({x:.84,y:.3}), crop(2), press('.h-b-view', 'Home'), crop(1)],
  '103': [crop(1), crop(0)],
  '104': [swatch, edit('.i-trans input', '35'), edit('.i-trans input', '95'), edit('.i-trans input', '80'), swatch],
  '105': [shade(5), shade(1), shade(5), shade(1)],
  '106': [({root, value, tap}) => {
    if (value.depth !== 3) tap('.i-place button')
    else if (root.querySelector('.i-path nav [aria-expanded="true"]')) tap('.i-ancestors button')
    else tap('.i-path nav [aria-expanded]')
  }],
  '107': [
    palette, ({input, value}) => input('.i-commands input', ['松下', '湖上', '雨后'][value.page]), run,
    palette, edit('.i-commands input', '正文'), run
  ],
  // The built-in sample stays local. Never activate the file picker.
  '108': [example, example],
  '109': [move('ArrowDown'), move('ArrowDown'), move('Enter'), move('Home'), move('Enter')]
}
