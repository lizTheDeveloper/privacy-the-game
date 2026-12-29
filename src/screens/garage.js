import { ACCOUNTS } from '../data/accounts.js';
import { CAR_MANUFACTURERS } from '../data/accounts-freeway.js';
import { renderHud } from '../components/hud.js';
import { renderBuilding } from '../components/building.js';
import { getBuildingState } from '../utils/calc.js';
import { fillBar } from '../components/fill-bar.js';
import { readLevel } from '../utils/reading.js';
import { MISSIONS } from '../data/missions.js';
import { isMissionInPlay, isMissionDoneIn } from '../utils/mission-status.js';
import { seeEverything, simpleLead } from '../components/see-everything.js';

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function findManufacturer(make) {
  const name = String(make || '').trim().toLowerCase();
  return CAR_MANUFACTURERS.find((m) =>
    m.makes.some((n) => n.toLowerCase() === name),
  );
}

function allMakes() {
  return CAR_MANUFACTURERS.flatMap((m) => m.makes).sort();
}

const BROKERS = ['car_broker_lexisnexis', 'car_broker_verisk'];
const isSecured = (bState) => bState === 'liberated' || bState === 'liberated-scarred';
// An old save may hold the literal make "Other" (before the form asked for its name).
const makeLabel = (make) => (make === 'Other' ? 'Unlisted make' : make);

function brokerLine() {
  const names = BROKERS.map((id) => ACCOUNTS[id]?.name).filter(Boolean).join(' and ');
  const what = ACCOUNTS[BROKERS[0]]?.dataCollected?.[0];
  return `${names} hold ${what || 'driving data'}; their opt-out missions apply to any car.`;
}

// The THREAT ASSESSMENT box on the add form: what the game's own car data says about this
// make (accounts-freeway.js), or that it has no maker opt-out for it. '' with no make.
export function threatAssessment(make) {
  if (!make) return '';
  const mfr = findManufacturer(make);
  const account = mfr && ACCOUNTS[mfr.id];
  if (!account) {
    return `Reclaim City has no maker opt-out for this make yet. ${brokerLine()}`;
  }
  const parts = [`${account.name} collects: ${account.dataCollected.join(', ')}. Risk: ${String(account.riskLevel).toUpperCase()}.`];
  if (account.insuranceProgram && account.insuranceStep) parts.push(account.insuranceStep.startsWith(account.insuranceProgram) ? account.insuranceStep : `${account.insuranceProgram}: ${account.insuranceStep}`);
  parts.push(brokerLine());
  return parts.join(' ');
}

// ADD TO GARAGE: the vehicle, or what's missing. "Other" needs the make's name typed in;
// a typed name the game knows becomes that make.
export function vehicleFromForm({ make, otherMake, model, year, nickname } = {}, now = new Date()) {
  const typed = String(otherMake || '').trim();
  const chosen = make === 'Other' ? (findManufacturer(typed)?.makes.find((n) => n.toLowerCase() === typed.toLowerCase()) || typed) : String(make || '').trim();
  const y = Number(String(year || '').trim());
  const missing = [];
  if (!make) missing.push('a make');
  else if (!chosen) missing.push('the make’s name');
  if (!String(model || '').trim()) missing.push('the model');
  if (!Number.isInteger(y) || y < 1900 || y > now.getFullYear() + 1) missing.push('the year');
  if (missing.length) {
    const list = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing.at(-1)}` : missing[0];
    return { error: `Add ${list}, then ADD TO GARAGE.` };
  }
  const vehicle = { make: chosen, model: String(model).trim(), year: String(y), nickname: String(nickname || '').trim() };
  if (!findManufacturer(chosen)) vehicle.otherMake = true;
  return { vehicle };
}

function badge(text, rgb, color) {
  return `<div style="position: absolute; top: 12px; right: 12px;"><span data-vehicle-status style="font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 600; padding: 3px 8px; border: 1px solid rgba(${rgb},0.2); color: ${color}; background: rgba(${rgb},0.1);">${text}</span></div>`;
}

// A car's opt-outs: its maker's building and the two driving-data brokers.
export function carOptOuts(state, mfr) {
  const ids = [mfr.id, ...BROKERS];
  return { done: ids.filter((id) => isSecured(getBuildingState(state, id))).length, total: ids.length };
}

// REMOVE asks first, on the card itself (no browser dialog).
function removeControls(index, asking) {
  if (!asking) {
    return `<button type="button" class="btn-secondary" data-action="remove-vehicle-ask" data-index="${index}" style="min-height: 44px; padding: 0 16px;">REMOVE</button>`;
  }
  return `<div data-remove-confirm style="flex-basis: 100%; text-align: center;">
      <div style="font-size: 14px; color: var(--offwhite); margin-bottom: 8px;">Take this car out of your garage?</div>
      <div style="display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;">
        <button type="button" class="btn-secondary" data-action="remove-vehicle" data-index="${index}" style="min-height: 44px; padding: 0 16px; color: var(--magenta); border-color: rgba(255,45,155,0.6);">YES, REMOVE IT</button>
        <button type="button" class="btn-secondary" data-action="remove-vehicle-keep" style="min-height: 44px; padding: 0 16px;">KEEP IT</button>
      </div>
    </div>`;
}

export function renderVehicleCard(state, vehicle, index, { confirmRemove = false } = {}) {
  const mfr = findManufacturer(vehicle.make);
  let picture;
  let status;
  let note = '';
  let missionsHref = '#/district/freeway?tab=recon';
  let secured;
  if (mfr) {
    const bState = getBuildingState(state, mfr.id);
    secured = isSecured(bState);
    picture = renderBuilding(mfr.id, bState, 64);
    if (secured) status = badge(readLevel(state) === 'simplest' ? 'CHECKED AND FIXED' : 'SECURED', '198,255,0', '#C6FF00');
    else {
      // How far along, as a bar that fills: "1 of 3 opt-outs".
      const { done, total } = carOptOuts(state, mfr);
      status = '';
      note = `<div data-vehicle-progress style="margin-top: 10px;">${fillBar({ key: `car:${index}:${mfr.id}`, done, total, size: 'small', label: `${done} of ${total} opt-outs` })}<div style="font-size: 13px; color: var(--offwhite); margin-top: 6px;">${done} of ${total} opt-outs</div></div>`;
    }
  } else {
    // No maker in the game: what's left to do is the two broker opt-outs, so the card says that.
    secured = BROKERS.every((id) => isSecured(getBuildingState(state, id)));
    picture = `<img src="assets/buildings/car_generic${secured ? '' : '_dark'}.png" alt="" style="display: block; margin: 0 auto; width: 64px; height: auto; filter: brightness(${secured ? 1.1 : 0.5});">`;
    status = secured ? badge('BROKER OPT-OUTS DONE', '198,255,0', '#C6FF00') : badge('BROKER OPT-OUTS TO DO', '255,159,0', '#FF9F00');
    note = `<div data-vehicle-note style="font-size: 11px; color: rgba(237,239,243,0.5); line-height: 1.5; margin-top: 8px;">No maker opt-out in the game for ${esc(makeLabel(vehicle.make))}. ${esc(brokerLine())}</div>`;
    missionsHref = '#/district/freeway?tab=fortify';
  }

  return `
  <div style="background: rgba(26,31,43,0.5); border: 1px solid ${secured ? 'rgba(198,255,0,0.25)' : 'rgba(0,229,255,0.2)'}; padding: 20px; position: relative;">
    ${status}
    <div style="text-align: center; margin-bottom: 12px; margin-top: 12px;">
      ${picture}
    </div>
    <div style="text-align: center;">
      <div style="font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 700; color: #EDEFF3; letter-spacing: 0.5px;">${esc(vehicle.year)} ${esc(makeLabel(vehicle.make))} ${esc(vehicle.model)}</div>
      ${vehicle.nickname ? `<div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; color: rgba(0,229,255,0.6); margin-top: 4px;">"${esc(vehicle.nickname)}"</div>` : ''}
      <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; color: rgba(237,239,243,0.3); margin-top: 4px;">Added ${new Date(vehicle.addedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
      ${note}
    </div>
    <div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;">
      <a class="btn-secondary" href="${missionsHref}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; text-decoration: none;">MISSIONS</a>
      ${removeControls(index, confirmRemove)}
    </div>
  </div>`;
}

function renderAddCard() {
  return `
  <div data-action="show-add-vehicle" data-add-vehicle-card role="button" tabindex="0" style="background: rgba(26,31,43,0.3); border: 2px dashed rgba(0,229,255,0.2); padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 240px; cursor: pointer;">
    <div style="width: 64px; height: 64px; border: 2px solid rgba(0,229,255,0.3); background: rgba(0,229,255,0.04); display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <line x1="16" y1="6" x2="16" y2="26" stroke="#00E5FF" stroke-width="2" stroke-linecap="round"></line>
        <line x1="6" y1="16" x2="26" y2="16" stroke="#00E5FF" stroke-width="2" stroke-linecap="round"></line>
      </svg>
    </div>
    <div style="font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 700; color: #00E5FF; letter-spacing: 1px;">ADD VEHICLE</div>
    <div style="font-size: 11px; color: rgba(237,239,243,0.35); margin-top: 8px; text-align: center; line-height: 1.5;">Select your car's make and model to start reclaiming your data.</div>
  </div>`;
}

// Form labels: words to read, not decoration.
const LABEL = 'font-size: 13px; font-weight: 600; color: var(--offwhite); display: block; margin-bottom: 8px;';

export function renderAddForm() {
  const makes = allMakes();
  const options = makes.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join('');

  return `
  <div id="add-vehicle-form" style="background: rgba(26,31,43,0.7); border: 1px solid rgba(0,229,255,0.25); padding: 24px; margin-top: 16px; box-shadow: 0 0 30px rgba(0,229,255,0.05);">
    <div style="font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 700; color: #00E5FF; letter-spacing: 1px; margin-bottom: 20px;">ADD A VEHICLE</div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px;">
      <div>
        <label for="vehicle-make" style="${LABEL}">Make</label>
        <select id="vehicle-make" style="width: 100%; background: rgba(9,11,16,0.6); border: 1px solid rgba(0,229,255,0.2); padding: 12px 16px; box-sizing: border-box; font-family: 'JetBrains Mono', monospace; font-size: 16px; color: #EDEFF3; appearance: none;">
          <option value="">Select make...</option>
          ${options}
          <option value="Other">Other</option>
        </select>
        <input id="vehicle-make-other" type="text" hidden placeholder="Type the make" aria-label="The make, if it isn’t listed" style="width: 100%; margin-top: 8px; background: rgba(9,11,16,0.6); border: 1px solid rgba(0,229,255,0.2); padding: 12px 16px; box-sizing: border-box; font-family: 'JetBrains Mono', monospace; font-size: 16px; color: #EDEFF3;">
      </div>
      <div>
        <label for="vehicle-model" style="${LABEL}">Model</label>
        <input id="vehicle-model" type="text" placeholder="e.g. Civic, Camry, Model 3" style="width: 100%; background: rgba(9,11,16,0.6); border: 1px solid rgba(0,229,255,0.2); padding: 12px 16px; box-sizing: border-box; font-family: 'JetBrains Mono', monospace; font-size: 16px; color: #EDEFF3;">
      </div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 20px;">
      <div>
        <label for="vehicle-year" style="${LABEL}">Year</label>
        <input id="vehicle-year" type="number" min="1900" max="${new Date().getFullYear() + 1}" placeholder="e.g. 2019" style="width: 100%; background: rgba(9,11,16,0.6); border: 1px solid rgba(0,229,255,0.2); padding: 12px 16px; box-sizing: border-box; font-family: 'JetBrains Mono', monospace; font-size: 16px; color: #EDEFF3;">
      </div>
      <div>
        <label for="vehicle-nickname" style="${LABEL}">Nickname <span style="color: var(--text-quiet); font-weight: 400;">(optional)</span></label>
        <input id="vehicle-nickname" type="text" placeholder='e.g. "Daily Driver"' style="width: 100%; background: rgba(9,11,16,0.6); border: 1px solid rgba(0,229,255,0.15); padding: 12px 16px; box-sizing: border-box; font-family: 'JetBrains Mono', monospace; font-size: 16px; color: #EDEFF3;">
      </div>
    </div>
    <div id="threat-preview" hidden style="background: rgba(255,45,155,0.04); border: 1px solid rgba(255,45,155,0.15); padding: 14px 16px; margin-bottom: 20px;">
      <div style="font-family: var(--font-title); font-size: 11px; font-weight: 600; letter-spacing: 1px; color: rgba(255,45,155,0.6); margin-bottom: 8px;">THREAT ASSESSMENT</div>
      <div id="threat-text" style="font-size: 13px; color: rgba(237,239,243,0.65); line-height: 1.6;"></div>
    </div>
    <div data-vehicle-msg role="status" hidden style="font-size: 13px; color: var(--amber); line-height: 1.6; margin-bottom: 12px;"></div>
    <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
      <button type="button" class="btn-primary" data-action="add-vehicle" style="min-height: 44px;">ADD TO GARAGE</button>
      <button type="button" class="btn-secondary" data-action="cancel-add-vehicle" style="min-height: 44px;">CANCEL</button>
    </div>
  </div>`;
}

// Simple's one sentence (the GM case: data/leaks/location.js, gm-smart-driver).
export const GARAGE_LEAD = 'Car makers like GM sold how people drive to data brokers, and insurers used it to set prices.';

// The next opt-out for the player's cars: each car's maker's opt-outs, then the two driving-data
// brokers; the first one in play and not done. null when there's none left (or no car).
export function nextCarOptOut(state) {
  const accounts = [];
  for (const v of state.vehicles || []) {
    const mfr = findManufacturer(v.make);
    if (mfr && !accounts.includes(mfr.id)) accounts.push(mfr.id);
  }
  if (!accounts.length && !(state.vehicles || []).length) return null;
  for (const id of [...accounts, ...BROKERS]) {
    const m = MISSIONS.find((x) => x.accountId === id && x.phase === 'fortify' && !x.optional && !x.legacy && isMissionInPlay(state, x) && !isMissionDoneIn(state, x));
    if (m) return m;
  }
  return null;
}

// Simple's bright button: ADD YOUR CAR with no car (it opens the form here, and goes while the form
// is open, like the ADD VEHICLE card), else the next opt-out, else add another car.
function simpleGo(state) {
  const m = nextCarOptOut(state);
  if (m) {
    return `<a class="btn-primary" data-garage-next href="#/mission/${esc(m.id)}/briefing" style="display: inline-flex; align-items: center; min-height: 44px; text-decoration: none; text-transform: none; letter-spacing: 0.3px;">Next opt-out: ${esc(m.title)} ›</a>
      <p style="font-size: 14px; color: var(--offwhite); margin: 8px 0 0;">Opens the “${esc(m.title)}” mission.</p>`;
  }
  const any = (state.vehicles || []).length > 0;
  return `<button type="button" class="btn-primary" data-action="show-add-vehicle" data-add-vehicle-card style="min-height: 44px;">${any ? 'ADD ANOTHER CAR' : 'ADD YOUR CAR'}</button>
    <p style="font-size: 14px; color: var(--offwhite); margin: 8px 0 0;">${any ? 'Every opt-out for your cars is done.' : 'Opens a short form here: make, model and year.'}</p>`;
}

// confirmRemove: the index of the car whose REMOVE was tapped (app.js, in memory).
export function renderGarage(state, { confirmRemove = null } = {}) {
  const vehicles = state.vehicles || [];
  const simple = readLevel(state) === 'simplest';

  const cards = vehicles.map((v, i) => renderVehicleCard(state, v, i, { confirmRemove: confirmRemove === i })).join('');
  // Simple: the bright button is the way to add a car while it shows, so the dashed card is in the
  // grid only when the bright button is an opt-out.
  const addCard = !simple || nextCarOptOut(state) ? renderAddCard() : '';
  const grid = vehicles.length || addCard ? `
      <div style="font-family: var(--font-title); font-size: 11px; font-weight: 600; letter-spacing: 1px; color: rgba(0,229,255,0.4); margin-bottom: 16px;">YOUR VEHICLES ${vehicles.length > 0 ? `(${vehicles.length})` : ''}</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px;">
        ${cards}
        ${addCard}
      </div>` : '';
  if (simple) {
    return `
  <div class="scanlines" style="min-height: 100vh; background: linear-gradient(180deg, #090B10 0%, #0d1018 40%, #121828 100%);">
    ${renderHud(state)}
    <div style="padding: 20px 24px 0;">
      <a href="#/district/freeway" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 600; color: #00E5FF; background: rgba(0,229,255,0.08); border: 1px solid rgba(0,229,255,0.3); letter-spacing: 0.5px; text-decoration: none;">&#8592; DISTRICT</a>
      <div style="font-family: var(--font-title); line-height: 1.2; font-size: 22px; font-weight: 800; color: #00E5FF; letter-spacing: 0.5px; text-shadow: 0 0 20px rgba(0,229,255,0.4); margin-top: 14px;">YOUR GARAGE</div>
      ${simpleLead(GARAGE_LEAD)}
      ${simpleGo(state)}
    </div>
    <div style="padding: 0 24px 24px;">
      <div id="add-form-container"></div>
      ${seeEverything('garage', grid)}
    </div>
  </div>`;
  }

  return `
  <div class="scanlines" style="min-height: 100vh; background: linear-gradient(180deg, #090B10 0%, #0d1018 40%, #121828 100%);">
    ${renderHud(state)}
    <div style="padding: 20px 24px 0;">
      <div style="display: flex; align-items: center; gap: 16px;">
        <a href="#/district/freeway" style="flex-shrink: 0; padding: 8px 14px; font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 600; color: #00E5FF; background: rgba(0,229,255,0.08); border: 1px solid rgba(0,229,255,0.3); letter-spacing: 0.5px; text-decoration: none;">&#8592; DISTRICT</a>
        <div style="flex: 1;">
          <div style="font-family: var(--font-title); line-height: 1.2; font-size: 22px; font-weight: 800; color: #00E5FF; letter-spacing: 0.5px; text-shadow: 0 0 20px rgba(0,229,255,0.4);">VEHICLE GARAGE</div>
          <div style="font-size: 12px; color: rgba(237,239,243,0.5); margin-top: 4px;">Your connected vehicles. Add cars to see what data they share and opt out.</div>
        </div>
      </div>
    </div>
    <div style="padding: 24px;">${grid}
      <div id="add-form-container"></div>
    </div>
  </div>`;
}
