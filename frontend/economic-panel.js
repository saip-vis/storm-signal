import {economicLoss} from './economic-loss.js';
const saved=new Map();
const fields=[
 ['replacementCostUSD','Building replacement cost ($)'],['physicalDamagePercent','Assumed physical repair (%)',100],
 ['contentsLossUSD','Contents / inventory loss ($)'],['extraRecoveryCostUSD','Extra recovery costs ($)'],
 ['dailyRevenueUSD','Business revenue per day ($)',1e9],['contributionMarginPercent','Contribution margin (%)',100],
 ['closureDays','Full closure (days)',3650],['recoveryDays','Gradual reopening (days)',3650],
 ['postRecoveryDays','After-recovery horizon (days)',3650],['postRecoveryDemandLossPercent','Reduced demand after recovery (%)',100]
];
const dollars=n=>n===null?'Unknown':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
export function mountEconomicPanel(host,{key='scenario'}={}) {
  const section=document.createElement('details');section.className='economic-panel';
  section.innerHTML=`<summary>Property & business loss scenario</summary><p>Supply your assumptions. Property valuations, business income and recovery times are not in the geographic records. Blank means unknown; enter 0 only if a component does not apply.</p><form class="economic-fields">${fields.map(([name,label,max])=>`<label>${label}<input name="${name}" aria-label="${label}" type="number" min="${name==='replacementCostUSD'?'.01':'0'}" max="${max??1e12}" step="any" inputmode="decimal" placeholder="Unknown"></label>`).join('')}<button type="submit" class="secondary">Calculate scenario</button></form><div class="economic-output" aria-live="polite">Add assumptions to estimate a loss breakdown.</div><details class="economic-method"><summary>How this is calculated</summary><p>Repairs = replacement cost × assumed physical repair %. Interruption = daily revenue × contribution margin × (full closure days + half the reopening days), assuming linear recovery. Contribution margin is the share of revenue remaining after variable costs. Future business loss = daily revenue × contribution margin × reduced demand × days after recovery. The after-recovery horizon begins after closure and reopening, so days do not overlap.</p><p>Total = repairs + contents/inventory loss + interruption + future business loss + extra recovery costs. Revenue at risk is shown separately and is not added again. Extra costs must exclude repairs, contents and expenses already counted in the contribution margin. These are undiscounted scenario amounts, not a property appraisal or a calibrated forecast.</p><p>Physical repair % uses building replacement cost, excluding land. Combined economic loss % uses the same denominator and may exceed 100%; it is not property-value depreciation. Insurance, taxes, price changes, regional spillovers and discounting are not modeled.</p><a href="https://www.ready.gov/sites/default/files/2020-07/business-impact-analysis-worksheet.pdf" target="_blank" rel="noopener">Ready.gov impact categories</a> · <a href="https://www.fema.gov/sites/default/files/documents/fema_hazus-flood-model-technical-manual-6-1.pdf" target="_blank" rel="noopener">FEMA loss-category reference</a></details>`;
  host.append(section);
  const form=section.querySelector('form'),output=section.querySelector('.economic-output');
  for(const [name] of fields)form.elements[name].value=saved.get(key)?.[name]??'';
  form.addEventListener('input',()=>{saved.set(key,Object.fromEntries(new FormData(form)));output.textContent='Assumptions changed. Calculate again to update the results.';});
  form.addEventListener('submit',event=>{
    event.preventDefault();if(!form.reportValidity())return;
    try {
      const input=Object.fromEntries(new FormData(form));saved.set(key,input);const r=economicLoss(input);
      const rows=[['Physical repairs',r.repairCostUSD],['Contents & inventory',r.contentsLossUSD],['Closure & reopening',r.interruptionLossUSD],['Future business loss',r.futureBusinessLossUSD],['Extra recovery costs',r.extraRecoveryCostUSD]];
      output.innerHTML=`<p class="economic-label">${r.missing.length?'Incomplete scenario · known components only':'Conditional scenario · all components supplied'}</p><dl>${rows.map(([label,amount])=>`<dt>${label}</dt><dd>${dollars(amount)}</dd>`).join('')}<dt><b>${r.missing.length?'Known subtotal':'Total economic loss'}</b></dt><dd><b>${dollars(r.missing.length?r.knownSubtotalUSD:r.totalEconomicLossUSD)}</b></dd><dt>Economic loss / replacement cost</dt><dd>${r.economicLossRelativeToReplacementPercent===null?'Unknown':r.economicLossRelativeToReplacementPercent+'%'}</dd><dt>Gross revenue at risk (not added)</dt><dd>${dollars(r.grossRevenueAtRiskUSD)}</dd></dl><p>${r.missing.length?'A total is unavailable while any component is unknown.':'Physical damage and economic loss are separate metrics. Future reduced demand is your assumption, not an agent prediction.'}</p>`;
    } catch(error){output.textContent=error.message;}
  });
}
