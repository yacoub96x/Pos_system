import { useEffect, useRef } from 'react';

/**
 * Hook to listen for barcode scanner input globally.
 * Scanners act like keyboards but type very fast and usually append an "Enter" key at the end.
 * @param {Function} onScan - Callback when a full barcode is scanned.
 * @param {number} timeout - Ms between keystrokes to consider it a human vs scanner.
 */
const useBarcodeScanner = (onScan, timeout = 5000) => {
  const barcodeBuffer = useRef('');
  const lastKeyTime = useRef(Date.now());

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if the user is typing into an input/textarea
      const activeElementName = document.activeElement.tagName.toLowerCase();
      if (activeElementName === 'input' || activeElementName === 'textarea') {
        return;
      }

      const currentTime = Date.now();

      // If time since last keypress is larger than our timeout,
      // it's likely a human typing. Reset the buffer.
      if (currentTime - lastKeyTime.current > timeout) {
        barcodeBuffer.current = '';
      }

      if (e.key === 'Enter') {
        if (barcodeBuffer.current.length > 2) {
          onScan(barcodeBuffer.current);
          e.preventDefault(); // Prevent default enter behavior
        }
        barcodeBuffer.current = '';
      } else if (e.key.length === 1) { // Printable characters
        barcodeBuffer.current += e.key;
      }

      lastKeyTime.current = currentTime;
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onScan, timeout]);
};

export default useBarcodeScanner;
