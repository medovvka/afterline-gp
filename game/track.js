export function makeTrack(name, controls, width = 100) {
  const points = [];
  for (let i = 0; i < controls.length; i++) {
    const a = controls[(i + controls.length - 1) % controls.length];
    const b = controls[i], c = controls[(i + 1) % controls.length], d = controls[(i + 2) % controls.length];
    for (let j = 0; j < 24; j++) {
      const t = j / 24, t2 = t * t, t3 = t2 * t;
      points.push({ x: .5 * (2*b[0] + (-a[0]+c[0])*t + (2*a[0]-5*b[0]+4*c[0]-d[0])*t2 + (-a[0]+3*b[0]-3*c[0]+d[0])*t3),
        y: .5 * (2*b[1] + (-a[1]+c[1])*t + (2*a[1]-5*b[1]+4*c[1]-d[1])*t2 + (-a[1]+3*b[1]-3*c[1]+d[1])*t3) });
    }
  }
  let length = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i], q = points[(i+1)%points.length];
    p.s = length; p.dx = q.x-p.x; p.dy = q.y-p.y; p.length = Math.hypot(p.dx,p.dy);
    length += p.length;
  }
  const track = { name, points, length, width, start:140 };
  track.gates=Array.from({length:16},(_,i)=>atDistance(track,track.start+length*i/16));
  return track;
}

export const hookyard = makeTrack('Hookyard', [[220,542],[820,542],[1085,505],[1100,300],[1000,180],[800,180],[695,245],[690,375],[485,395],[425,230],[255,175],[165,310]]);
export const tracks = [hookyard,
  makeTrack('Twin Silo', [[240,550],[655,565],[1020,540],[1120,410],[1090,240],[950,175],[800,210],[730,350],[590,395],[505,270],[380,175],[220,210],[155,370]],104),
  makeTrack('Switchback Works', [[230,565],[650,565],[1030,550],[1110,425],[1080,215],[935,165],[820,310],[690,325],[610,170],[425,165],[465,340],[305,395],[185,295],[150,435]],96)
];

export function atDistance(track, distance) {
  const s = ((distance % track.length) + track.length) % track.length;
  const p = track.points.find(p => p.s+p.length >= s) || track.points[0];
  const t = (s-p.s)/p.length;
  return { x:p.x+p.dx*t, y:p.y+p.dy*t, angle:Math.atan2(p.dy,p.dx), s };
}

export function nearest(track, x, y) {
  let best = { distance:Infinity };
  for (const p of track.points) {
    const t = Math.max(0, Math.min(1, ((x-p.x)*p.dx+(y-p.y)*p.dy)/(p.length*p.length)));
    const px=p.x+p.dx*t, py=p.y+p.dy*t, distance=Math.hypot(x-px,y-py);
    if (distance < best.distance) best={ x:px, y:py, distance, s:p.s+p.length*t, angle:Math.atan2(p.dy,p.dx) };
  }
  return best;
}
