import { JWTUser } from "./interfaces";
declare class JWTService {
    static generateTokenForUser(user: any, warehouse_id: string): string;
    static decodeToken(token: string): JWTUser | null;
}
export default JWTService;
//# sourceMappingURL=JWT.d.ts.map