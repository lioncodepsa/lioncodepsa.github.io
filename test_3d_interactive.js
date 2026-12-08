const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  
  console.log('=== VERIFICACIÓN VISOR 3D INTERACTIVO ===\n');
  
  // 1. Móvil - Ver visor inline
  console.log('✓ Verificando visor 3D inline (móvil)...');
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15',
    hasTouch: true
  });
  
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('https://lioncodepsa.github.io/', { waitUntil: 'networkidle', timeout: 30000 });
  
  // Scroll a la sección 3D
  await mobilePage.evaluate(() => {
    const section = document.querySelector('#visor-3d');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await mobilePage.waitForTimeout(3000); // Esperar IntersectionObserver + load
  
  // Screenshot antes de interactuar (debe mostrar overlay)
  await mobilePage.screenshot({ 
    path: '/opt/cursor/artifacts/3d-interactive-mobile-overlay.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot móvil con overlay guardado');
  
  // Click en overlay para activar
  const overlay = await mobilePage.$('#viewer-overlay');
  if (overlay) {
    await overlay.click();
    await mobilePage.waitForTimeout(1000);
  }
  
  // Screenshot después de activar (overlay oculto, visor activo)
  await mobilePage.screenshot({ 
    path: '/opt/cursor/artifacts/3d-interactive-mobile-active.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot móvil activo guardado');
  
  // Verificar elementos
  const iframe = await mobilePage.$('#viewer-iframe');
  const iframeSrc = await iframe?.getAttribute('src');
  console.log(`  Iframe src: ${iframeSrc}`);
  console.log(`  Overlay presente: ${overlay ? 'SÍ' : 'NO'}`);
  
  await mobileContext.close();
  
  // 2. Desktop - Ver visor inline
  console.log('\n✓ Verificando visor 3D inline (desktop)...');
  const desktopContext = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  
  const desktopPage = await desktopContext.newPage();
  await desktopPage.goto('https://lioncodepsa.github.io/', { waitUntil: 'networkidle', timeout: 30000 });
  
  // Scroll a la sección 3D
  await desktopPage.evaluate(() => {
    const section = document.querySelector('#visor-3d');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await desktopPage.waitForTimeout(3000);
  
  await desktopPage.screenshot({ 
    path: '/opt/cursor/artifacts/3d-interactive-desktop.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot desktop guardado');
  
  // Verificar que no hay overlay en desktop
  const desktopOverlay = await desktopPage.$('#viewer-overlay');
  const overlayDisplay = await desktopOverlay?.evaluate(el => window.getComputedStyle(el).display);
  console.log(`  Overlay en desktop (debe ser 'none'): ${overlayDisplay}`);
  
  // 3. Verificar fullscreen viewer
  console.log('\n✓ Verificando /3d/ fullscreen...');
  await desktopPage.goto('https://lioncodepsa.github.io/3d/', { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(2000);
  
  await desktopPage.screenshot({ 
    path: '/opt/cursor/artifacts/3d-fullscreen-desktop.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot fullscreen guardado');
  
  const header3d = await desktopPage.$('#brand-header');
  console.log(`  Header en /3d/ presente: ${header3d ? 'SÍ' : 'NO'}`);
  
  // 4. Verificar viewer.html (bare)
  console.log('\n✓ Verificando /3d/viewer.html (bare)...');
  await desktopPage.goto('https://lioncodepsa.github.io/3d/viewer.html', { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(2000);
  
  const headerBare = await desktopPage.$('#brand-header');
  console.log(`  Header en viewer.html (debe ser NO): ${headerBare ? 'SÍ' : 'NO'}`);
  
  await desktopContext.close();
  await browser.close();
  
  console.log('\n✅ Verificación del visor 3D interactivo completa');
})();
