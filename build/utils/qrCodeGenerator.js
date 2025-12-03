"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateQRCode = void 0;
const qrcode_1 = __importDefault(require("qrcode"));
const generateQRCode = (data) => __awaiter(void 0, void 0, void 0, function* () {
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
        const qrCodeImage = yield qrcode_1.default.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            margin: 1,
            width: 300
        });
        return qrCodeImage;
    }
    catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error('Failed to generate QR code');
    }
});
exports.generateQRCode = generateQRCode;
