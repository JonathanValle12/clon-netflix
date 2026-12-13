import { cookies } from "next/headers";
import { KIDS_COOKIE } from "./kids";

// Lee en el servidor si la petición viene de un perfil infantil
export async function isKidsRequest(): Promise<boolean> {
    return (await cookies()).get(KIDS_COOKIE)?.value === "1";
}
