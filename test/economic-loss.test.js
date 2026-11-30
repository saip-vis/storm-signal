import test from 'node:test';
import assert from 'node:assert/strict';
import {economicLoss} from '../frontend/economic-loss.js';
const full={replacementCostUSD:1000000,physicalDamagePercent:20,contentsLossUSD:10000,extraRecoveryCostUSD:5000,dailyRevenueUSD:10000,contributionMarginPercent:40,closureDays:10,recoveryDays:20,postRecoveryDays:90,postRecoveryDemandLossPercent:10};
test('physical and business components reconcile without adding gross revenue twice',()=>{
 const r=economicLoss(full);
 assert.equal(r.repairCostUSD,200000);assert.equal(r.interruptionLossUSD,80000);assert.equal(r.futureBusinessLossUSD,36000);
 assert.equal(r.totalEconomicLossUSD,331000);assert.equal(r.grossRevenueAtRiskUSD,290000);
 assert.equal(r.physicalDamagePercent,20);assert.equal(r.economicLossRelativeToReplacementPercent,33.1);
 assert.equal(r.totalEconomicLossUSD,r.repairCostUSD+r.contentsLossUSD+r.interruptionLossUSD+r.futureBusinessLossUSD+r.extraRecoveryCostUSD);
});
test('blank and missing financial data remain unknown, never zero-valued forecasts',()=>{
 const r=economicLoss({replacementCostUSD:1000000,physicalDamagePercent:20});
 assert.equal(r.knownSubtotalUSD,200000);assert.equal(r.totalEconomicLossUSD,null);assert.equal(r.futureBusinessLossUSD,null);assert.equal(r.economicLossRelativeToReplacementPercent,null);
 assert.equal(economicLoss().repairCostUSD,null);assert.equal(economicLoss({dailyRevenueUSD:''}).interruptionLossUSD,null);
});
test('explicit zero inputs support a no-loss scenario and preserve a valid denominator',()=>{
 const r=economicLoss({...full,physicalDamagePercent:0,contentsLossUSD:0,extraRecoveryCostUSD:0,closureDays:0,recoveryDays:0,postRecoveryDays:0});
 assert.equal(r.totalEconomicLossUSD,0);assert.equal(r.economicLossRelativeToReplacementPercent,0);
});
test('future-demand horizon begins after recovery, and total ratio can exceed 100 percent',()=>{
 const r=economicLoss({...full,replacementCostUSD:1000});
 assert.ok(r.economicLossRelativeToReplacementPercent>100);assert.equal(r.futureBusinessLossUSD,36000);
 const noFuture=economicLoss({...full,replacementCostUSD:1000,postRecoveryDays:0});assert.equal(r.totalEconomicLossUSD-noFuture.totalEconomicLossUSD,36000);
 const noRecovery=economicLoss({...full,recoveryDays:0});assert.equal(r.interruptionLossUSD-noRecovery.interruptionLossUSD,40000);
});
test('invalid assumptions reject negative, non-finite, out-of-range, and non-numeric values',()=>{
 for(const [key,value] of [['replacementCostUSD',0],['dailyRevenueUSD',NaN],['closureDays',-1],['physicalDamagePercent',101],['contributionMarginPercent',-10],['postRecoveryDays',Infinity],['postRecoveryDemandLossPercent','oops'],['contentsLossUSD',true],['extraRecoveryCostUSD',' ']])assert.throws(()=>economicLoss({...full,[key]:value}),Error);
});
test('more downtime or persistent demand loss increases exposure; margin excludes variable costs',()=>{
 const base=economicLoss(full);
 assert.ok(economicLoss({...full,closureDays:20}).totalEconomicLossUSD>base.totalEconomicLossUSD);
 assert.ok(economicLoss({...full,postRecoveryDemandLossPercent:20}).totalEconomicLossUSD>base.totalEconomicLossUSD);
 assert.equal(economicLoss({...full,contributionMarginPercent:0}).interruptionLossUSD,0);
});
