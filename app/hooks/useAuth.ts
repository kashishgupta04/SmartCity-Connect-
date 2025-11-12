"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function useAuth(requiredRole?: "admin" | "citizen" | "government") {
	const router = useRouter();

	useEffect(() => {
		const token = localStorage.getItem("token");
		const role = localStorage.getItem("role");

		// If user is not logged in
		if (!token) {
			router.push("/login");
			return;
		}

		// If a specific role is required and doesn't match
		if (requiredRole && role !== requiredRole) {
			router.push("/unauthorized");
			return;
		}
	}, [requiredRole, router]);
}
