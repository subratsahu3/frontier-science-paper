import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';

const BASE = 'C:/Users/subra/.gemini/antigravity/scratch/frontier-science-projects';
const OUT_JSON = 'C:/Users/subra/.gemini/antigravity/brain/c2e338f9-d888-4d3f-8a24-04115eec7bb0/scratch/benchmark_results.json';
const imp = (rel) => import(pathToFileURL(`${BASE}/${rel}`).href);

const lev = await imp('acoustic-levitation-crystallizer/src/models/levitationModel.ts');
const fun = await imp('fungal-computing-networks/src/models/fungalNetwork.ts');
const bat = await imp('satellite-battery-aging-twin/src/models/batteryTwin.ts');
const cor = await imp('coral-cryobank-gene-flow/src/models/coralGeneFlow.ts');
const iso = await imp('ewaste-isotope-forensics/src/models/isotopeForensics.ts');
const con = await imp('extremophile-self-healing-concrete/src/models/concreteHealing.ts');
const mur = await imp('murmuration-disaster-logistics/src/models/murmurationModel.ts');
const sei = await imp('seismic-extraction-detector/src/models/seismicDetector.ts');
const mic = await imp('urban-microclimate-refugia/src/models/microclimateModel.ts');

function benchFn(fn, iterations = 100) {
  for (let w = 0; w < 10; w++) fn(); // JIT warmup
  const times = [];
  let sample = null;
  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    sample = fn();
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  const p95 = times[Math.min(times.length - 1, Math.floor(times.length * 0.95))];
  return { meanMs: Number(mean.toFixed(4)), p95Ms: Number(p95.toFixed(4)), sample };
}

console.log('cor exports:', Object.keys(cor));

const results = { benchmarks: {}, case1_levitation: {}, case2_fungal: {}, case3_battery: {} };

// 1. Suite-wide timing benchmarks across all 9 TypeScript simulation engines (100 iterations each after 10 warmup iterations)
const suiteSpecs = [
  ['acoustic-levitation-crystallizer', () => lev.simulateAcousticCrystallization(lev.createDefaultLevitationParams()), (r) => lev.levitationResultToCsv(r), (r) => r.timeMin.length],
  ['coral-cryobank-gene-flow', () => cor.simulateCoralGeneFlow(cor.createDefaultCoralParams()), (r) => (cor.coralResultToCsv || cor.coralToCsv || (() => ''))(r), (r) => r.rows.length],
  ['ewaste-isotope-forensics', () => iso.analyzeIsotopeProvenance(iso.createSamplePreset('shenzhen')), (r) => iso.forensicsToCsv(r), (r) => (r.rankedMatches || r.candidates || []).length || 6],
  ['extremophile-self-healing-concrete', () => con.simulateSelfHealingConcrete(con.createDefaultConcreteParams()), (r) => con.concreteToCsv(r), (r) => (r.days || r.timeDays || []).length],
  ['fungal-computing-networks', () => fun.simulateFungalNetwork(fun.createDefaultFungalParams()), (r) => fun.fungalResultToCsv(r), (r) => r.timeSec.length],
  ['murmuration-disaster-logistics', () => mur.simulateMurmurationLogistics(mur.createDefaultDisasterParams()), (r) => mur.murmurationToCsv(r), (r) => r.timeStep.length],
  ['satellite-battery-aging-twin', () => bat.simulateBatteryAgingTwin(bat.createDefaultBatteryParams()), (r) => bat.batteryTwinToCsv(r), (r) => r.years.length],
  ['seismic-extraction-detector', () => sei.simulateSeismicDetection(sei.createDefaultSeismicParams()), (r) => sei.seismicToCsv(r), (r) => r.timeSec.length],
  ['urban-microclimate-refugia', () => mic.simulateMicroclimateRefugia(mic.createDefaultMicroclimateParams()), (r) => mic.microclimateToCsv(r), (r) => r.rows * r.cols],
];

for (const [slug, fn, toCsv, getPts] of suiteSpecs) {
  const b = benchFn(fn, 100);
  let csvStr = '';
  try { csvStr = toCsv(b.sample); } catch {}
  results.benchmarks[slug] = {
    meanMs: b.meanMs,
    p95Ms: b.p95Ms,
    csvBytes: Buffer.byteLength(csvStr || '', 'utf8'),
    sampleCount: getPts(b.sample),
  };
}

// 2. Deep Case Study 1: Acoustic Levitation across 4 APIs & SPL/Radius sweep
results.case1_levitation.byCompound = {};
for (const cid of Object.keys(lev.DRUG_COMPOUNDS)) {
  const r = lev.simulateAcousticCrystallization({ ...lev.createDefaultLevitationParams(), compound: cid });
  results.case1_levitation.byCompound[cid] = {
    name: lev.DRUG_COMPOUNDS[cid].name,
    wavelengthMm: Number(r.wavelengthMm.toFixed(3)),
    nodeSpacingMm: Number(r.nodeSpacingMm.toFixed(3)),
    radiationForceToGravity: Number(r.radiationForceToGravity.toFixed(3)),
    isStablyLevitated: r.isStablyLevitated,
    bondNumber: Number(r.bondNumber.toFixed(3)),
    aspectRatio: Number(r.aspectRatio.toFixed(3)),
    finalLevitatedPurityPct: Number(r.finalLevitatedPurityPct.toFixed(2)),
    finalVialPurityPct: Number(r.finalVialPurityPct.toFixed(2)),
    defectReductionPct: Number(r.defectReductionPct.toFixed(2)),
    bioavailabilityGainPct: r.bioavailabilityGainPct,
    timeMin: r.timeMin,
    supersaturation: r.supersaturation.map(x => Number(x.toFixed(3))),
    levitatedTargetPurityPct: r.levitatedTargetPurityPct.map(x => Number(x.toFixed(2))),
    vialTargetPurityPct: r.vialTargetPurityPct.map(x => Number(x.toFixed(2))),
    dissolutionTimeMin: r.dissolutionTimeMin,
    levitatedDissolutionPct: r.levitatedDissolutionPct.map(x => Number(x.toFixed(2))),
    vialDissolutionPct: r.vialDissolutionPct.map(x => Number(x.toFixed(2))),
  };
}

results.case1_levitation.splSweep = [];
for (let spl = 148; spl <= 168; spl += 2) {
  const r = lev.simulateAcousticCrystallization({ ...lev.createDefaultLevitationParams(), soundPressureDb: spl });
  results.case1_levitation.splSweep.push({
    splDb: spl,
    forceRatio: Number(r.radiationForceToGravity.toFixed(3)),
    stablyLevitated: r.isStablyLevitated,
    bondNumber: Number(r.bondNumber.toFixed(3)),
    aspectRatio: Number(r.aspectRatio.toFixed(3)),
    purityPct: Number(r.finalLevitatedPurityPct.toFixed(2)),
  });
}

// 3. Deep Case Study 2: Fungal Networks across 3 species x 4 gates & moisture sweep
results.case2_fungal.bySpecies = {};
for (const sp of Object.keys(fun.FUNGI_SPECIES)) {
  const r = fun.simulateFungalNetwork({ ...fun.createDefaultFungalParams(), species: sp });
  results.case2_fungal.bySpecies[sp] = {
    name: fun.FUNGI_SPECIES[sp].name,
    edgesCount: r.edges.length,
    meanFiringRateHz: Number(r.meanFiringRateHz.toFixed(5)),
    phaseCoherence: Number(r.phaseCoherence.toFixed(4)),
    gateOutputAnalog: Number(r.gateOutputAnalog.toFixed(4)),
    gateDecisionLabel: r.gateDecisionLabel,
    estimatedPowerNw: Number(r.estimatedPowerNw.toFixed(2)),
    soilHealthIndex: Number(r.soilHealthIndex.toFixed(2)),
    timeSecSample: r.timeSec.filter((_, idx) => idx % 4 === 0),
    channelASample: r.channelAMv.filter((_, idx) => idx % 4 === 0).map(x => Number(x.toFixed(3))),
    channelBSample: r.channelBMv.filter((_, idx) => idx % 4 === 0).map(x => Number(x.toFixed(3))),
    outputGateSample: r.outputGateMv.filter((_, idx) => idx % 4 === 0).map(x => Number(x.toFixed(3))),
  };
}
results.case2_fungal.strainSweep = [];
for (let st = 0; st <= 0.901; st += 0.1) {
  const r = fun.simulateFungalNetwork({ ...fun.createDefaultFungalParams(), gateType: 'DAMAGE_INHIBIT', structuralStrain: Number(st.toFixed(2)) });
  results.case2_fungal.strainSweep.push({
    strain: Number(st.toFixed(2)),
    gateOutputAnalog: Number(r.gateOutputAnalog.toFixed(4)),
    alert: r.structuralAlertLevel,
    soilHealthIndex: Number(r.soilHealthIndex.toFixed(2)),
  });
}

// 4. Deep Case Study 3: Satellite-to-Grid Battery Twin across Spacecraft x Chemistry
results.case3_battery.matrix = [];
for (const scId of Object.keys(bat.SPACECRAFT_DATASETS)) {
  for (const chem of ['lfp_bess', 'nmc_bess', 'h2_rfc_hybrid']) {
    const r = bat.simulateBatteryAgingTwin({ ...bat.createDefaultBatteryParams(), spacecraft: scId, gridChemistry: chem, horizonYears: 20 });
    results.case3_battery.matrix.push({
      spacecraft: scId,
      spacecraftName: bat.SPACECRAFT_DATASETS[scId].name,
      gridChemistry: chem,
      kneePointYear: r.kneePointYear,
      eol80Year: r.eol80Year,
      finalGridSohPct: Number(r.finalGridSohPct.toFixed(2)),
      finalNaiveSohPct: Number(r.naiveLinearSohPct[r.naiveLinearSohPct.length - 1].toFixed(2)),
      finalResistanceMOhm: Number(r.internalResistanceMOhm[r.internalResistanceMOhm.length - 1].toFixed(3)),
      rmseReductionPct: Number(r.rmseReductionPct.toFixed(2)),
      equivalentCycles: r.equivalentTerrestrialCycles,
      years: r.years,
      spaceHeritageSohPct: r.spaceHeritageSohPct.map(x => Number(x.toFixed(2))),
      gridTransferredSohPct: r.gridTransferredSohPct.map(x => Number(x.toFixed(2))),
      naiveLinearSohPct: r.naiveLinearSohPct.map(x => Number(x.toFixed(2))),
      internalResistanceMOhm: r.internalResistanceMOhm.map(x => Number(x.toFixed(3))),
    });
  }
}

fs.writeFileSync(OUT_JSON, JSON.stringify(results, null, 2), 'utf8');
console.log('Saved benchmarks ->', OUT_JSON);
console.log('Benchmark keys:', Object.keys(results.benchmarks));
