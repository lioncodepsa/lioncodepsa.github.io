const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  
  console.log('=== VERIFICACIÓN FINAL DEL SITIO ===\n');
  
  // 1. Verificar página principal con logo corregido (móvil)
  console.log('✓ Verificando página principal (móvil)...');
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15'
  });
  
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('https://lioncodepsa.github.io/', { waitUntil: 'networkidle', timeout: 30000 });
  
  // Screenshot del hero con logo
  await mobilePage.screenshot({ 
    path: '/opt/cursor/artifacts/final-home-logo-mobile.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot home con logo (móvil) guardado');
  
  // Verificar que el logo se carga correctamente
  const logoImg = await mobilePage.$('header img.logo, header .logo');
  const logoSrc = await logoImg?.getAttribute('src');
  console.log(`  Logo src: ${logoSrc}`);
  
  // Scroll a la sección 3D
  await mobilePage.evaluate(() => {
    const section3d = document.querySelector('#visor-3d');
    if (section3d) section3d.scrollIntoView({ behavior: 'smooth' });
  });
  await mobilePage.waitForTimeout(1000);
  
  await mobilePage.screenshot({ 
    path: '/opt/cursor/artifacts/final-3d-section-mobile.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot sección 3D (móvil) guardado');
  
  // 2. Verificar visor 3D (móvil)
  console.log('\n✓ Verificando visor 3D (móvil)...');
  await mobilePage.goto('https://lioncodepsa.github.io/3d/', { waitUntil: 'networkidle', timeout: 30000 });
  await mobilePage.waitForTimeout(2000); // Esperar a que cargue el visor
  
  await mobilePage.screenshot({ 
    path: '/opt/cursor/artifacts/final-3d-viewer-mobile.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot visor 3D (móvil) guardado');
  
  // Verificar que no hay errores de consola
  const mobileErrors = [];
  mobilePage.on('console', msg => {
    if (msg.type() === 'error') mobileErrors.push(msg.text());
  });
  
  // Verificar elementos del visor
  const canvas = await mobilePage.$('canvas');
  const panel = await mobilePage.$('#panel');
  const header = await mobilePage.$('#brand-header');
  
  console.log(`  Canvas 3D presente: ${canvas ? 'SÍ' : 'NO'}`);
  console.log(`  Panel de controles presente: ${panel ? 'SÍ' : 'NO'}`);
  console.log(`  Header con logo presente: ${header ? 'SÍ' : 'NO'}`);
  
  await mobileContext.close();
  
  // 3. Verificar visor 3D (desktop)
  console.log('\n✓ Verificando visor 3D (desktop)...');
  const desktopContext = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  
  const desktopPage = await desktopContext.newPage();
  await desktopPage.goto('https://lioncodepsa.github.io/3d/', { waitUntil: 'networkidle', timeout: 30000 });
  await desktopPage.waitForTimeout(2000);
  
  await desktopPage.screenshot({ 
    path: '/opt/cursor/artifacts/final-3d-viewer-desktop.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot visor 3D (desktop) guardado');
  
  // Verificar CTA de Telegram
  const ctaDesktop = await desktopPage.$('#cta-3d');
  const stickyDesktop = await desktopPage.$('.telegram-sticky-3d');
  console.log(`  CTA desktop visible: ${ctaDesktop ? 'SÍ' : 'NO'}`);
  console.log(`  Sticky button (debe estar oculto en desktop): ${stickyDesktop ? 'presente' : 'ausente'}`);
  
  // 4. Verificar página principal desktop con logo
  console.log('\n✓ Verificando página principal (desktop)...');
  await desktopPage.goto('https://lioncodepsa.github.io/', { waitUntil: 'networkidle' });
  
  await desktopPage.screenshot({ 
    path: '/opt/cursor/artifacts/final-home-logo-desktop.png', 
    fullPage: false 
  });
  console.log('✓ Screenshot home con logo (desktop) guardado');
  
  // 5. Verificar PDF de guía
  console.log('\n✓ Verificando enlace al PDF...');
  const pdfButton = await desktopPage.$('a[href="/docs/LionCode_Guia_Cliente.pdf"]');
  console.log(`  Botón de PDF presente: ${pdfButton ? 'SÍ' : 'NO'}`);
  
  await desktopContext.close();
  await browser.close();
  
  console.log('\n✅ Verificación completa');
  console.log(`\nErrores de consola encontrados: ${mobileErrors.length}`);
  if (mobileErrors.length > 0) {
    console.log('Errores:', mobileErrors.slice(0, 5));
  }
})();
