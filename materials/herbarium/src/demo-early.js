// Each beat runs synchronously. The gallery owns scheduling and disposal.
// Use the same sequence of targets for designs shown next to one another.
const click = (selector, index = 0) => ({ tap }) => tap(selector, index)
const steps = (selector, indices) => indices.map(i => click(selector, i))
const levels = (field, values) => values.map(v => ({ set }) => set({ [field]: v }))
const stages = selector => steps(selector, [2, 0, 1])
const pages = selector => steps(selector, [2, 3, 4, 3, 2, 1, 0, 1])
const rating = field => levels(field, [4, 5, 2, 2.5, 3.5])
const action = click('.aca-touch')
// A sibling can scroll into view half-way through an existing cycle.
const alternate = selector => [true, false].map(target => ({ value, tap }) => {
  const active = typeof value === 'boolean' ? value : value.open ?? value.stamp
  if (active !== target) tap(selector)
})
const send = ({ value, tap, input }) => {
  // A row may return to view just after a successful send cleared its input.
  if (!value.text) input('input', '等一阵花信')
  tap('.aca-touch')
}

// The two bell groups start with different times checked. Ring only the
// changing bells and keep the same times selected throughout the comparison.
const bells = ['110', '111', '011', '001', '101', '100'].map(pattern =>
  ({ tap, value }) => (value.checks || value.picked).forEach((on, i) => {
    if (on !== (pattern[i] === '1')) tap('[role="checkbox"]', i)
  })
)

const month = selector => [
  click(selector, 15), click(selector, 25), click('[aria-label="下个月"]'),
  click(selector, 4), click('[aria-label="上个月"]'), click(selector, 8)
]

// An outside click can close either popover between two beats.
const popover = select => ctx => {
  if (ctx.root.querySelector('.aca-touch[aria-expanded="true"]')) select(ctx)
  else action(ctx)
}

export const early = {
  '01': [click('.bloom')],
  '02': [click('.send'), ({ key }) => key('.send', ' '), ({ set, tap }) => {
    set({ failNext: true })
    tap('.send')
  }, click('.send')],
  '03': [click('.bloom')],
  '04': stages('[role="radio"]'),
  '04a': stages('.g-option'),
  '05': alternate('.tunnel'),
  '05a': alternate('.g-action'),
  '05b': alternate('.g-action'),
  '06': [76, 100, 56, 12, 43].map(n => ({ set }) => set(n)),
  '07': stages('[role="radio"]'),
  '07a': stages('.g-option'),
  '08': pages('.number'),
  '08a': pages('.g-option'),
  '09': alternate('.g-fold-head'),
  '09b': alternate('.g-fold-head'),
  '09c': alternate('.g-fold-head'),

  // Let the copy confirmation expire before replaying. In demo mode the
  // component performs the local animation without touching the clipboard.
  '10': [({ root, tap }) => {
    if (root.querySelector('[role="status"]').textContent === '复制') tap('.aca-touch')
  }],
  '11': [send, ({ input }) => input('input', '白梅开了'), send,
    ({ input }) => input('input', '等一阵花信')],
  '12': [action],
  '13': [action],
  '14': alternate('.aca-touch'),
  '14a': alternate('.g-action'),
  '14b': alternate('.g-action'),
  '14c': alternate('.g-action'),
  '15': [({ key }) => key('.aca-touch', 'Enter'), ({ root }) =>
    root.querySelector('.aca-touch').dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }))],
  '16': [popover(click('.aca-seeds button:last-child'))], // Local save, never a clipboard target.
  '17': bells,
  '17a': bells,
  '18': stages('[role="radio"]'),
  '18a': stages('.g-option'),
  '19': levels('val', [65, 93, 52, 16, 36]),
  '20': [click('.aca-sound'), click('.aca-sound'), ...levels('vol', [[90], [24], [58]])],
  '21': rating('val'),
  '21a': rating('rating'),
  '22': [click('.aca-corolla')],
  '23': [[71, 78], [90, 36], [50, 15], [12, 40], [32, 59]]
    .map(([x, y]) => ({ set }) => set({ x, y })),
  '24': levels('range', [[46, 78], [46, 49], [18, 49], [18, 90], [24, 78]]),
  '25': [popover(({ tap, value }) => tap('[role="option"]', [2, 0, 3, 1][value.sort]))],

  '26': [click('.b-letter')],
  '27': steps('.b-rotate button', [1, 1, 0, 0, 0, 1]),
  '27a': [45, 90, 45, 0, -45, 0].map((angle, i) =>
    ({ set }) => set({ angle, open: i !== 2 && i !== 3 })),
  '28': [({ set, value, tap }) => {
    if (value.marks.length) tap('.b-frost .b-link')
    else set({ marks: [[.28, .55, .61, .3]] })
  }],
  '29': [click('.b-paper')],
  '30': [({ value, tap }) => {
    if (!value.open || value.doc === 1) tap('.b-row')
    else tap('.b-folio button', value.doc + 1)
  }],
  '31': [...steps('.b-inbox > button', [0, 1, 2]), click('.b-inbox .b-link')],
  '32': month('.b-month-days button'),
  '32a': month('.g-days button'),
  '33': steps('.b-network button', [1, 2, 3, 0]),
  '34': steps('.b-nest', [0, 1, 1])
}
