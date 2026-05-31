export const convertImage = async (file: File, targetFormat: string): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas context not available'));
      
      // Draw image
      ctx.drawImage(img, 0, 0);
      
      // Determine mime
      let mime = 'image/png';
      if (targetFormat === 'jpg' || targetFormat === 'jpeg') {
         mime = 'image/jpeg';
         // Fill white background for jpg (since it doesn't support alpha)
         ctx.globalCompositeOperation = 'destination-over';
         ctx.fillStyle = '#ffffff';
         ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      if (targetFormat === 'webp') mime = 'image/webp';
      
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas toBlob failed (possibly unsupported format on this browser)'));
        }
      }, mime, 0.9);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image failed to decode (corrupted or unsupported format)'));
    };
    
    img.src = url;
  });
};

export const simulateConversion = async (file: File, targetFormat: string): Promise<Blob> => {
    // For non-image files where true WASM is required, we simulate a pipeline 
    // failure to adhere to the strict architecture of not pretending we converted video when we can't in browser without FFmpeg.
    return new Promise((resolve, reject) => {
        setTimeout(() => {
           reject(new Error(`Serverless worker for ${file.type} not available in local mode.`));
        }, 1500);
    });
};
