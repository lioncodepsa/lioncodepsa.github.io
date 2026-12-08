const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  
  // Mobile viewport (iPhone 14 Pro)
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
  });
  
  const page = await context.newPage();
  
  console.log('✓ Verificando página ES con CTAs...');
  
  // Cargar página española
  await page.goto('https://lioncodepsa.github.io/', { waitUntil: 'networkidle', timeout: 30000 });
  
  // Tomar screenshot del hero con CTA y strip "Cómo pedir"
  await page.screenshot({ 
    path: '/opt/cursor/artifacts/lioncode-cta-hero-es-mobile.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot hero con CTA guardado');
  
  // Scroll para ver el sticky button
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(500);
  
  // Tomar screenshot con sticky button visible
  await page.screenshot({ 
    path: '/opt/cursor/artifacts/lioncode-cta-sticky-es-mobile.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot con sticky button guardado');
  
  // Verificar que el botón sticky está visible
  const stickyButton = await page.$('.telegram-sticky');
  const stickyVisible = await stickyButton?.isVisible();
  console.log(`✓ Botón sticky visible: ${stickyVisible ? 'SÍ' : 'NO'}`);
  
  // Verificar CTAs en la página
  const ctaButtons = await page.$$('.cta-button');
  console.log(`✓ CTAs encontrados en la página: ${ctaButtons.length}`);
  
  // Verificar que los enlaces de Telegram tienen el texto prellenado
  const firstCta = await page.$('.hero .cta-button');
  const href = await firstCta?.getAttribute('href');
  console.log(`✓ URL del CTA hero: ${href?.substring(0, 100)}...`);
  
  // Verificar que el parámetro ?text= está presente
  if (href && href.includes('?text=')) {
    console.log('✓ Mensaje prellenado configurado correctamente');
  } else {
    console.log('⚠ Mensaje prellenado NO encontrado');
  }
  
  // Verificar strip "Cómo pedir"
  const howToOrder = await page.$('.how-to-order');
  if (howToOrder) {
    console.log('✓ Strip "Cómo pedir" presente');
  } else {
    console.log('⚠ Strip "Cómo pedir" NO encontrado');
  }
  
  // Scroll hasta el final para ver todos los CTAs
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  
  // Tomar screenshot del sitio completo (ES)
  await page.goto('https://lioncodepsa.github.io/', { waitUntil: 'networkidle' });
  await page.screenshot({ 
    path: '/opt/cursor/artifacts/lioncode-full-es-mobile.png', 
    fullPage: true 
  });
  console.log('✓ Screenshot página completa ES guardado');
  
  // Probar página francesa también
  console.log('\n✓ Verificando página FR...');
  await page.goto('https://lioncodepsa.github.io/fr/', { waitUntil: 'networkidle' });
  const frTitle = await page.title();
  console.log(`✓ Página FR carga: ${frTitle}`);
  
  const frCtas = await page.$$('.cta-button');
  console.log(`✓ CTAs en página FR: ${frCtas.length}`);
  
  await browser.close();
  
  console.log('\n✅ Verificación completa');
})();
