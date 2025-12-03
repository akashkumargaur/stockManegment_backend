export interface JWTUser {
    id: string;
    contact_number: string;
    warehouse_id: string;
    role: string;
}
export interface GraphqlContext {
    user?: JWTUser;
}
//# sourceMappingURL=interfaces.d.ts.map