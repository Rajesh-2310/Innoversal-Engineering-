/**
 * Client-side image compression utility.
 * Compresses images to a base64 data URL that can be stored directly in Firestore,
 * completely bypassing Firebase Storage (and its CORS requirements).
 *
 * Firestore docs have a 1MB limit. We target ~200-400KB compressed base64 strings
 * by resizing to max 800px wide and using JPEG quality 0.7.
 */

const MAX_WIDTH = 800;
const MAX_HEIGHT = 600;
const QUALITY = 0.7;
const MAX_FILE_SIZE = 750_000; // ~750KB base64 budget (leaves room for other doc fields)

/**
 * Reads a File, draws it on a canvas at reduced dimensions, and returns
 * a compressed base64 data URL (JPEG).
 *
 * @param {File} file - The image file to compress
 * @returns {Promise<string>} base64 data URL
 */
export function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Please select a valid image file.'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the file.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to load the image.'));
      img.onload = () => {
        // Calculate dimensions preserving aspect ratio
        let { width, height } = img;
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
        if (height > MAX_HEIGHT) {
          width = Math.round((width * MAX_HEIGHT) / height);
          height = MAX_HEIGHT;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Start at target quality and reduce if still too large
        let quality = QUALITY;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);

        while (dataUrl.length > MAX_FILE_SIZE && quality > 0.2) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
