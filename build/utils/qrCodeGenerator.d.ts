interface ProductQRData {
    productId: string;
    serialNumber: string;
    productCode: string;
    productName: string;
    manufacturingDate: Date;
}
export declare const generateQRCode: (data: ProductQRData) => Promise<string>;
export {};
//# sourceMappingURL=qrCodeGenerator.d.ts.map