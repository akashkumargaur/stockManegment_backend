"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || "secretmaruti@123";
class JWTService {
    static generateTokenForUser(user, warehouse_id) {
        const payload = {
            id: user === null || user === void 0 ? void 0 : user.id,
            contact_number: user === null || user === void 0 ? void 0 : user.contactNumber,
            warehouse_id: warehouse_id,
            role: user === null || user === void 0 ? void 0 : user.role,
        };
        const token = jsonwebtoken_1.default.sign(payload, JWT_SECRET);
        return token;
    }
    static decodeToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, JWT_SECRET);
        }
        catch (error) {
            return null;
        }
    }
}
exports.default = JWTService;
