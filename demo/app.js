import BpmnModeler from 'bpmn-js/lib/Modeler';

import DocOverlayModule from '../client/DocOverlay';
import { OVERVIEW_BELOW } from '../client/DocOverlay/DocOverlay';
import showcase from './showcase.bpmn';
import sample from './sample.bpmn';

// The plugin inside a plain bpmn-js Modeler: the dev harness (`npm run dev`) and the public demo
// (`npm run build:demo`, deployed to GitHub Pages).
const modeler = window.modeler = new BpmnModeler({
  container: '#canvas',
  additionalModules: [ DocOverlayModule ]
});

const diagrams = { showcase, sample };
const $ = id => document.getElementById(id);

// Fit the diagram, leaving room for the bpmn-js palette (left) and the plugin toolbar (top). On a
// small screen, stop just above the plugin's overview threshold so the doc icons stay visible.
const MIN_FIT_SCALE = OVERVIEW_BELOW + 0.05;

function fit() {
  const canvas = modeler.get('canvas');
  const { inner, outer } = canvas.viewbox();
  if (!inner.width || !inner.height) return;
  const toolbar = document.querySelector('#canvas .itba-doc-toolbar');
  const pad = { left: 90, top: toolbar ? toolbar.offsetTop + toolbar.offsetHeight + 16 : 70, right: 24, bottom: 24 };
  const scale = Math.max(MIN_FIT_SCALE, Math.min(1,
    (outer.width - pad.left - pad.right) / inner.width,
    (outer.height - pad.top - pad.bottom) / inner.height));
  canvas.viewbox({
    x: inner.x - pad.left / scale,
    y: inner.y - pad.top / scale,
    width: outer.width / scale,
    height: outer.height / scale
  });
}

async function open(xml) {
  try {
    await modeler.importXML(xml);
    fit();
  } catch (err) {
    alert('Could not open diagram: ' + err.message);
  }
}

// ---------- diagram picker, file input, drag and drop ----------

$('diagram').addEventListener('change', e => open(diagrams[e.target.value]));

async function openFile(file) {
  if (!file) return;
  const opt = $('diagram').querySelector('option[value="file"]') || $('diagram').appendChild(new Option('', 'file'));
  opt.textContent = file.name;
  $('diagram').value = 'file';
  open(await file.text());
}

$('file').addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
const canvasEl = $('canvas');
document.addEventListener('dragover', e => { e.preventDefault(); canvasEl.classList.add('dropping'); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) canvasEl.classList.remove('dropping'); });
document.addEventListener('drop', e => {
  e.preventDefault();
  canvasEl.classList.remove('dropping');
  openFile(e.dataTransfer.files[0]);
});

// ---------- guide panel ----------

const panel = $('panel'), toggle = $('panel-toggle');
function showPanel(show) {
  panel.hidden = !show;
  toggle.setAttribute('aria-expanded', String(show));
  modeler.get('canvas').resized();
}
toggle.addEventListener('click', () => showPanel(panel.hidden));
if (window.matchMedia('(max-width: 760px)').matches) showPanel(false);

// ---------- documentation editor (stands in for the Modeler's properties panel) ----------

const text = $('doc-text'), target = $('doc-target');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let editing = null, saveTimer = null;

const typeLabel = el => el.businessObject.$type.replace(/^bpmn:/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
const docText = bo => (bo.documentation || []).map(d => d.text || '').join('\n\n');

function edit(el) {
  flush();
  editing = el && el.businessObject && el.type !== 'label' ? el : null;
  text.disabled = !editing;
  text.value = editing ? docText(editing.businessObject) : '';
  target.innerHTML = editing
    ? `Editing <b>${esc(editing.businessObject.name || typeLabel(editing))}</b>. Markdown works.`
    : 'Select an element on the canvas to edit its documentation. Markdown works.';
}

function flush() {
  if (!saveTimer) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!editing || docText(editing.businessObject) === text.value) return;
  const documentation = text.value
    ? [ modeler.get('bpmnFactory').create('bpmn:Documentation', { text: text.value }) ]
    : [];
  modeler.get('modeling').updateProperties(editing, { documentation });
}

text.addEventListener('input', () => { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 300); });
text.addEventListener('blur', flush);

const eventBus = modeler.get('eventBus');
eventBus.on('selection.changed', e => edit(e.newSelection.length === 1 ? e.newSelection[0] : null));
eventBus.on('import.done', () => edit(null));
// Undo / redo can change the documentation under the editor
eventBus.on('commandStack.changed', () => {
  if (editing && !saveTimer && document.activeElement !== text) text.value = docText(editing.businessObject);
});

open(showcase);
