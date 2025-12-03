import QRCode from 'qrcode';

interface ProductQRData {
    productId: string;
    serialNumber: string;
    productCode: string;
    productName: string;
    manufacturingDate: Date;
}

export const generateQRCode = async (data: ProductQRData): Promise<string> => {
    try {
        // Create a JSON string of product data
        const qrData = JSON.stringify({
            id: data.productId,
            sn: data.serialNumber,
            code: data.productCode,
            name: data.productName,
            mfg: data.manufacturingDate.toISOString()
        });

        // Generate QR code as base64 string
        const qrCodeImage = await QRCode.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            margin: 1,
            width: 300
        });

        return qrCodeImage;
    } catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error('Failed to generate QR code');
    }
}