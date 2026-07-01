// The ten-second loop follows Ishika's glance, blink and head turn in the clips.
// A glance leads the head, and the mouth opens only after she starts to turn.
const ease = (t, from, to) => {
  const u = Math.max(0, Math.min(1, (t - from) / (to - from)))
  return u * u * (3 - 2 * u)
}
const hold = (t, a, b, c, d) => ease(t,a,b) - ease(t,c,d)

export function expression(time, greeting) {
  const t = time % 10
  const blink = hold(t,3.91,4,4.066,4.18) + hold(t,7.82,7.9,7.96,8.09)
  if (!greeting) {
    return { blink, smile: 0, open: 0, turn: 0, gaze: 5*Math.sin(t*3.14), lift: -3 }
  }
  const smile = hold(t,.33,.79,1.98,2.51)
  const turn = hold(t,4.06,4.62,6.12,6.97)
  const gaze = 12*hold(t,2.6,2.76,3.32,3.55) - 11*hold(t,4.04,4.25,6.18,6.6)
  const open = .68*hold(t,.5,.79,1.17,1.66) + hold(t,4.31,4.67,6.03,6.53)
  return { blink, smile, open, turn, gaze, lift: 4*turn }
}
