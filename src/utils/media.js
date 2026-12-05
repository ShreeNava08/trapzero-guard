export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function resizeImageFileToBase64(file, maxDimension = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const commaIdx = dataUrl.indexOf(',');
        resolve({
          base64: dataUrl.slice(commaIdx + 1),
          previewUrl: dataUrl,
          mimeType: 'image/jpeg',
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function generateSampleWarrantImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 860;
  canvas.height = 620;
  const ctx = canvas.getContext('2d');

  // Paper background
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border
  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Header band
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(20, 20, canvas.width - 40, 88);

  ctx.fillStyle = '#FEF2F2';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CENTRAL BUREAU OF INVESTIGATION (CYBER CELL)', canvas.width / 2, 60);
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText('URGENT NON-BAILABLE DIGITAL ARREST ORDER • CASE NO: CBI/PMLA/2026-8841', canvas.width / 2, 90);

  // Body lines
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1E293B';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText('NOTICE TO ACCUSED (AADHAAR LINKED MONEY LAUNDERING):', 52, 152);

  const lines = [
    '1. Your Aadhaar and mobile number are linked to an illegal FedEx drug parcel',
    '   seized by Mumbai Customs containing MDMA and forged passports.',
    '2. You are placed under IMMEDIATE DIGITAL ARREST via WhatsApp Video.',
    '3. DO NOT disconnect the call, DO NOT leave your room, and DO NOT inform',
    '   any family member or local police—secrecy is mandatory under Section 42.',
    '4. To clear your name and avoid physical arrest within 30 minutes,',
    '   transfer Rs. 85,000 security deposit to RBI Verification Account via UPI.',
  ];

  ctx.font = '18px Arial, sans-serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 52, 198 + idx * 36);
  });

  // Fake red stamp
  ctx.save();
  ctx.translate(680, 495);
  ctx.rotate(-0.18);
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 4;
  ctx.strokeRect(-115, -36, 230, 72);
  ctx.fillStyle = '#DC2626';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WARRANT ISSUED', 0, -4);
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('PAY WITHIN 30 MIN', 0, 20);
  ctx.restore();

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = 'italic 14px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SYNTHETIC DEMO IMAGE FOR TESTING FRAUD SHIELD AI VISION', 52, 575);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  const commaIdx = dataUrl.indexOf(',');
  return {
    base64: dataUrl.slice(commaIdx + 1),
    previewUrl: dataUrl,
    mimeType: 'image/jpeg',
  };
}
