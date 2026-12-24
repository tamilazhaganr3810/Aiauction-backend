'use strict';

const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

function maskSecrets(text) {
  if (!text) return '';
  return String(text)
    .replace(/(password|token|secret|authorization)["']?\s*[:=]\s*["']?[^\s,"'}]+/gi, '$1=***MASKED***');
}

function loadResults() {
  const jsonPath = path.resolve(__dirname, '../reports/json/master-results.json');
  if (!fs.existsSync(jsonPath)) {
    return { stats: { passes: 0, failures: 0, pending: 0, tests: 0, duration: 0 }, tests: [] };
  }
  return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
}

const ANDROID_SAST_FINDINGS = [
  ['SEC-AND-001', 'AndroidManifest.xml:14', 'Medium', 'android:allowBackup="true" allows ADB/cloud backup of app data', 'Open', 'Set android:allowBackup="false" or configure fullBackupContent'],
  ['SEC-AND-002', 'AndroidManifest.xml:15', 'High', 'android:usesCleartextTraffic="true" permits unencrypted HTTP traffic', 'Open', 'Disable cleartextTraffic in release and use HTTPS + network_security_config.xml'],
  ['SEC-AND-003', 'AndroidManifest.xml:30,49', 'Low', 'android:exported="true" on launcher/receiver components', 'Open', 'Ensure only launcher SplashActivity and required receivers are exported'],
  ['SEC-AND-004', 'app/build.gradle.kts:21', 'Medium', 'isMinifyEnabled = false disables R8/ProGuard obfuscation', 'Open', 'Enable isMinifyEnabled = true and isShrinkResources = true for release'],
  ['SEC-AND-005', 'app/build.gradle.kts:44', 'Medium', 'okhttp3:logging-interceptor:4.9.3 included in dependencies', 'Open', 'Restrict HttpLoggingInterceptor.Level.BODY to BuildConfig.DEBUG only'],
  ['SEC-AND-006', 'AndroidManifest.xml:6,10', 'Low', 'READ_EXTERNAL_STORAGE & SCHEDULE_EXACT_ALARM permissions', 'Open', 'Migrate READ_EXTERNAL_STORAGE to READ_MEDIA_IMAGES on API 33+'],
  ['SEC-AND-007', 'app/build.gradle.kts:41-46', 'Low', 'retrofit:2.9.0, okhttp:4.9.3, glide:4.16.0', 'Open', 'Update okhttp (4.12+) and retrofit (2.11+) for latest security patches'],
];

async function generateExcel(data) {
  const outDir = path.resolve(__dirname, '../reports/excel');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'MASTER_SOFTWARE_TEST_REPORT.xlsx');

  const wb = new ExcelJS.Workbook();
  wb.creator = 'AI Auction QA Automation';

  const allTests = data.tests || [];
  let passCount = 0;
  let failCount = 0;
  let blockedCount = 0;
  for (const t of allTests) {
    if (t.err && Object.keys(t.err).length > 0) failCount += 1;
    else if (t.pending) blockedCount += 1;
    else passCount += 1;
  }

  const dash = wb.addWorksheet('Dashboard');
  dash.addRow(['AI Auction Master Software Test Report']);
  dash.addRow(['Generated At', new Date().toISOString()]);
  dash.addRow(['Total Tests', { formula: 'COUNTA(\'Master Test Cases\'!A2:A3000)', result: allTests.length }]);
  dash.addRow(['Passed', { formula: 'COUNTIF(\'Master Test Cases\'!C2:C3000,"PASS")', result: passCount }]);
  dash.addRow(['Failed', { formula: 'COUNTIF(\'Master Test Cases\'!C2:C3000,"FAIL")', result: failCount }]);
  dash.addRow(['Blocked/Skipped', { formula: 'COUNTIF(\'Master Test Cases\'!C2:C3000,"BLOCKED")', result: blockedCount }]);

  const master = wb.addWorksheet('Master Test Cases');
  master.addRow(['Test ID', 'Title', 'Status', 'Duration (ms)', 'Error / Notes']);

  const failedSheet = wb.addWorksheet('Failed & Blocked');
  failedSheet.addRow(['Test ID', 'Title', 'Status', 'Error / Notes']);

  for (const t of allTests) {
    const title = t.title || '';
    const id = title.split(':')[0].trim();
    const status = t.err && Object.keys(t.err).length > 0 ? 'FAIL' : (t.pending ? 'BLOCKED' : 'PASS');
    const errMsg = maskSecrets(t.err && t.err.message ? t.err.message : '');
    const row = master.addRow([id, title, status, t.duration || 0, errMsg]);
    const statusCell = row.getCell(3);
    statusCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: status === 'PASS' ? 'FFC6EFCE' : status === 'FAIL' ? 'FFFFC7CE' : 'FFFFEB9C' },
    };
    if (status !== 'PASS') {
      failedSheet.addRow([id, title, status, errMsg]);
    }
  }

  const defectSheet = wb.addWorksheet('Defect Register');
  defectSheet.addRow(['Finding ID', 'File / Location', 'Severity', 'Summary', 'Status', 'Remediation']);
  for (const f of ANDROID_SAST_FINDINGS) {
    defectSheet.addRow(f);
  }

  const traceSheet = wb.addWorksheet('Traceability Matrix');
  traceSheet.addRow(['Module', 'Prefix', 'Mapped']);
  ['WEB', 'AND', 'API', 'DB', 'INT', 'VAL', 'AUTH', 'SEC', 'SEC-AND', 'PERF', 'ACC', 'REL', 'AI'].forEach((p) => {
    traceSheet.addRow([p, `${p}-*`, 'Yes']);
  });

  await wb.xlsx.writeFile(outFile);
  console.log(`[REPORT] Excel generated: ${outFile}`);
}

function generateHtml(data) {
  const outDir = path.resolve(__dirname, '../reports/html');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'index.html');
  const stats = data.stats || { tests: 0, passes: 0, failures: 0, pending: 0, duration: 0 };

  const byPrefix = {};
  for (const t of data.tests || []) {
    const id = (t.title || '').split(':')[0].trim();
    const prefix = id.startsWith('SEC-AND') ? 'SEC-AND' : id.split('-')[0];
    if (!byPrefix[prefix]) byPrefix[prefix] = { total: 0, pass: 0, fail: 0, blocked: 0, duration: 0 };
    byPrefix[prefix].total += 1;
    byPrefix[prefix].duration += t.duration || 0;
    if (t.err && Object.keys(t.err).length > 0) byPrefix[prefix].fail += 1;
    else if (t.pending) byPrefix[prefix].blocked += 1;
    else byPrefix[prefix].pass += 1;
  }

  const rows = Object.entries(byPrefix)
    .map(([k, v]) => `<tr><td>${k}</td><td>${v.total}</td><td style="color:green">${v.pass}</td><td style="color:red">${v.fail}</td><td style="color:orange">${v.blocked}</td><td>${v.duration} ms</td></tr>`)
    .join('\n');

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>AI Auction QA Report</title>
<style>body{font-family:system-ui,sans-serif;padding:24px;max-width:1000px;margin:auto}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f4f4f4}</style>
</head><body>
<h1>AI Auction Master Test Report</h1>
<p><strong>Total:</strong> ${stats.tests || 0} | <strong>Passed:</strong> ${stats.passes || 0} | <strong>Failed:</strong> ${stats.failures || 0} | <strong>Blocked:</strong> ${stats.pending || 0} | <strong>Duration:</strong> ${((stats.duration || 0) / 1000).toFixed(1)}s</p>
<h2>Suite Breakdown</h2>
<table><thead><tr><th>Suite Prefix</th><th>Total</th><th>Passed</th><th>Failed</th><th>Blocked</th><th>Duration</th></tr></thead><tbody>${rows}</tbody></table>
<h2>Evidence</h2>
<ul><li><a href="../screenshots/android/android_final_state.png">Android Final State Screenshot</a></li><li><a href="../security/ANDROID_SAST_REPORT.md">Android SAST Report</a></li></ul>
</body></html>`;
  fs.writeFileSync(outFile, html, 'utf8');
  console.log(`[REPORT] HTML generated: ${outFile}`);
}

async function main() {
  const data = loadResults();
  await generateExcel(data);
  generateHtml(data);
}

main().catch((err) => {
  console.error('[REPORT ERROR]', err.message);
  process.exit(1);
});
