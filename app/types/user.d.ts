export interface User {
	id: string;
	name: string;
	email: string;
	role: "citizen" | "admin" | "government";
}
