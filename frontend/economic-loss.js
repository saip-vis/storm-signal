// Conditional, user-supplied scenario inputs. No valuations or revenues are inferred.
const money = n => Math.round(n * 100) / 100;
function value(input,key,max=1e12) {
  const raw=input[key];
  if(raw===null||raw===undefined||raw==='')return null;
  const n=typeof raw==='number'?raw:typeof raw==='string'&&raw.trim()!==''?Number(raw):NaN;
  if(!Number.isFinite(n)||n<0||n>max)throw new Error(`${key} must be between 0 and ${max}.`);
  return n;
}
export function economicLoss(input={}) {
  const replacement=value(input,'replacementCostUSD'),damage=value(input,'physicalDamagePercent',100);
  const contents=value(input,'contentsLossUSD'),extra=value(input,'extraRecoveryCostUSD');
  const revenue=value(input,'dailyRevenueUSD',1e9),margin=value(input,'contributionMarginPercent',100);
  const closed=value(input,'closureDays',3650),recovery=value(input,'recoveryDays',3650);
  const future=value(input,'postRecoveryDays',3650),demand=value(input,'postRecoveryDemandLossPercent',100);
  if(replacement===0)throw new Error('Replacement cost must be greater than zero.');
  const repair=replacement===null||damage===null?null:money(replacement*damage/100);
  const interruption=revenue===null||margin===null||closed===null||recovery===null?null:money(revenue*margin/100*(closed+recovery/2));
  const futureLoss=revenue===null||margin===null||future===null||demand===null?null:money(revenue*margin/100*future*demand/100);
  const parts={repairCostUSD:repair,contentsLossUSD:contents,interruptionLossUSD:interruption,futureBusinessLossUSD:futureLoss,extraRecoveryCostUSD:extra};
  const missing=Object.entries(parts).filter(([,v])=>v===null).map(([k])=>k);
  const knownSubtotalUSD=money(Object.values(parts).reduce((sum,v)=>sum+(v??0),0));
  const totalEconomicLossUSD=missing.length?null:knownSubtotalUSD;
  return {...parts,knownSubtotalUSD,totalEconomicLossUSD,missing,
    physicalDamagePercent:damage,
    // May exceed 100%. This is NOT a change in property market value.
    economicLossRelativeToReplacementPercent:totalEconomicLossUSD===null||replacement===null?null:money(totalEconomicLossUSD/replacement*100),
    grossRevenueAtRiskUSD:revenue===null||closed===null||recovery===null||future===null||demand===null?null:money(revenue*(closed+recovery/2+future*demand/100))};
}
