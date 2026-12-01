// Recreate the original abstract artwork. No product or technical design is used.
import { writeFile } from 'node:fs/promises';
const project = new URL('../', import.meta.url);
const projectPoint = (x, y, z) => [310 + (x - y) * .84, 300 + (x + y) * .39 - z];
const contour = (radius, height, phase = 0) => Array.from({ length: 9 }, (_, i) => {
  const angle = (i % 8) * Math.PI / 4 + phase;
  const point = projectPoint(Math.cos(angle) * radius, Math.sin(angle) * radius, height);
  return `${i ? 'L' : 'M'}${point.map(v => v.toFixed(2)).join(' ')}`;
}).join(' ') + ' Z';
const layers = Array.from({ length: 25 }, (_, i) => {
  const t = i / 24;
  const radius = 151 + Math.sin(t * Math.PI) * 39;
  const height = (t - .5) * 192;
  const phase = t * .38;
  return `<path d="${contour(radius, height, phase)}" opacity="${(.48 + t * .4).toFixed(2)}"/>`;
});
const ribs = Array.from({ length: 8 }, (_, i) => {
  const points = Array.from({ length: 25 }, (_, j) => {
    const t = j / 24, a = i * Math.PI / 4 + t * .38;
    const r = 151 + Math.sin(t * Math.PI) * 39;
    return projectPoint(Math.cos(a) * r, Math.sin(a) * r, (t - .5) * 192);
  });
  return `<path d="${points.map((p, j) => `${j ? 'L' : 'M'}${p.map(v => v.toFixed(2)).join(' ')}`).join(' ')}" opacity=".65"/>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 600" fill="none">
  <defs><pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" stroke="#bdccba" stroke-width=".5"/></pattern><radialGradient id="glow"><stop stop-color="#c8d8bf"/><stop offset="1" stop-color="#e4ebe0" stop-opacity="0"/></radialGradient></defs>
  <path fill="url(#grid)" opacity=".5" d="M0 0h620v600H0z"/>
  <ellipse cx="310" cy="350" rx="280" ry="230" fill="url(#glow)"/>
  <g stroke="#8fa68c" stroke-width=".65"><path d="M310 77v440M65 416l490-230M65 186l490 230" stroke-dasharray="3 6"/><path d="m302 95 8-5 8 5m231 86 6 5-1 8M65 408v8l8 3"/></g>
  <g stroke="#365f48" stroke-width=".95" stroke-linejoin="round">${layers.join('\n')}${ribs.join('\n')}</g>
  <g stroke="#8d6847" stroke-width=".8"><path d="M122 421v30h98M472 175h28v54"/><path d="m118 421h8m94 26v8M468 175h8m20 54h8"/></g>
  <g fill="#365f48"><circle cx="310" cy="300" r="3"/><circle cx="310" cy="90" r="2"/><circle cx="555" cy="186" r="2"/></g>
</svg>\n`;
await writeFile(new URL('assets/geometry.svg', project), svg);
console.log('Created assets/geometry.svg (original abstract geometry).');
