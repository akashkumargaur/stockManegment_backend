import JWT from "jsonwebtoken";
import { JWTUser } from "./interfaces";

const JWT_SECRET = process.env.JWT_SECRET || "secretmaruti@123";

 class JWTService {
  public static generateTokenForUser(user: any,warehouse_id:string) {
    const payload: JWTUser = {
      id: user?.id,
      contact_number: user?.contactNumber,
      warehouse_id: warehouse_id,
      role: user?.role,
    };
    const token = JWT.sign(payload, JWT_SECRET);
    return token;
  }

  public static decodeToken(token: string) {
    try {
      return JWT.verify(token, JWT_SECRET) as JWTUser;
    } catch (error) {
      return null;
    }
  }
}

export default JWTService;
