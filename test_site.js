const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
  });
  
  const page = await context.newPage();
  
  // Verificar página principal (ES)
  console.log('✓ Verificando página principal (ES)...');
  await page.goto('https://lioncodepsa.github.io/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: '/opt/cursor/artifacts/lioncode-home-es-mobile.png', fullPage: true });
  console.log('✓ Screenshot ES guardado');
  
  // Verificar página FR
  console.log('✓ Verificando página FR...');
  await page.goto('https://lioncodepsa.github.io/fr/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: '/opt/cursor/artifacts/lioncode-home-fr-mobile.png', fullPage: true });
  console.log('✓ Screenshot FR guardado');
  
  // Verificar página EN
  console.log('✓ Verificando página EN...');
  await page.goto('https://lioncodepsa.github.io/en/', { waitUntil: 'networkidle' });
  const enTitle = await page.title();
  console.log(`✓ Página EN carga: ${enTitle}`);
  
  // Verificar página DE
  console.log('✓ Verificando página DE...');
  await page.goto('https://lioncodepsa.github.io/de/', { waitUntil: 'networkidle' });
  const deTitle = await page.title();
  console.log(`✓ Página DE carga: ${deTitle}`);
  
  // Verificar página Credits
  console.log('✓ Verificando página Credits...');
  await page.goto('https://lioncodepsa.github.io/credits/', { waitUntil: 'networkidle' });
  const creditsTitle = await page.title();
  console.log(`✓ Página Credits carga: ${creditsTitle}`);
  
  // Verificar imágenes rotas en página principal
  await page.goto('https://lioncodepsa.github.io/');
  const brokenImages = await page.evaluate(() => {
    const images = Array.from(document.querySelectorAll('img'));
    return images.filter(img => !img.complete || img.naturalHeight === 0).map(img => img.src);
  });
  
  if (brokenImages.length > 0) {
    console.log(`⚠ Imágenes rotas encontradas: ${brokenImages.join(', ')}`);
  } else {
    console.log('✓ No hay imágenes rotas');
  }
  
  await browser.close();
  console.log('\n✓ Verificación completa');
})();
