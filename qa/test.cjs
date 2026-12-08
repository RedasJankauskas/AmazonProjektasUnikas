const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const { createInstrumenter } = require('istanbul-lib-instrument');
const { createCoverageMap } = require('istanbul-lib-coverage');
const groups = require('./files.cjs');
async function run(root) {
  const relevant = Object.values(groups(root)).flat();
  const sources = new Map(relevant.map(file => {
    const tool = createInstrumenter({esModules:true, compact:false});
    return [file, tool.instrumentSync(fs.readFileSync(path.join(root,file),'utf8'),file)];
  }));
  const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css'};
  const server = http.createServer((req,res) => {
    const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);
    const file = path.resolve(root, name);
    if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end(); return;
    }
    res.setHeader('content-type',types[path.extname(file)] || 'application/octet-stream');
    res.end(sources.get(name) || fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.REDO_CHROME || undefined});
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:'+server.address().port+'/tests/redo.html?random=false');
    await page.waitForSelector('.jasmine-overall-result',{timeout:90000});
    const status = await page.locator('.jasmine-overall-result').innerText();
    console.log(status);
    if (!status.includes('14 specs, 0 failures')) throw Error(await page.locator('body').innerText());
    const coverage = createCoverageMap({});
    for (const result of await page.evaluate(() => window.redoCoverage)) coverage.merge(result);
    for (const [area,files] of Object.entries(groups(root))) {
      const part = createCoverageMap({});
      for (const file of files) part.addFileCoverage(coverage.fileCoverageFor(file));
      const s = part.getCoverageSummary();
      console.log(area, 'eilutės', s.lines.covered+'/'+s.lines.total, s.lines.pct+'%', 'šakos', s.branches.covered+'/'+s.branches.total, s.branches.pct+'%');
    }
  } finally { if(browser) await browser.close(); await new Promise(r=>server.close(r)); }
}
if(!process.argv[2]) throw Error('Nurodyk projekto aplanką.');
run(path.resolve(process.argv[2])).catch(e=>{console.error(e);process.exitCode=1;});
