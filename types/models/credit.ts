export interface Credit {
    transaction_id: number;
    purchase_date: string;
    credit_type: "PP" | "GP" | "PO" | "GO";
    format_credit: "Individual" | "Dupla" | "Grupal";
    used_credits: number;
    available_credits: number;
    expiration_date: string;
    linked_user: null | {
        id: number;
        first_name: string | null;
        last_name: string | null;
        email: string;
    };
}
