export async function generateTranslationImage(element) {
  // html2canvas must see the actual Aurebesh font, including on a cold first visit.
  await document.fonts.load('24px "Conv_Aurek-Besh"');
  await document.fonts.ready;
  const { default: html2canvas } = await import('html2canvas');
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: Math.min(window.devicePixelRatio || 1, 2),
    logging: false,
  });
  const image = canvas.toDataURL('image/png');
  if (!image.startsWith('data:image/png')) {
    throw new Error('The browser could not create a PNG image.');
  }
  return image;
}
