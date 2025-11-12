"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CitizenNavbar() {
	const router = useRouter();
	const [userId, setUserId] = useState<string | null>(null);

	useEffect(() => {
		// ✅ Example: get userId from localStorage or token payload
		const storedUser = localStorage.getItem("user");
		if (storedUser) {
			const user = JSON.parse(storedUser);
			setUserId(user?.id || null);
		}
	}, []);

	const handleProfile = () => {
		router.push(`/dashboard/citizen/${userId}`);
	};

	const handleLogout = () => {
		localStorage.removeItem("user");
		router.push("/login");
	};

	return (
		<nav className="bg-blue-700 text-white p-4 flex justify-between items-center shadow-md">
			<h1 className="text-2xl font-bold">Citizen Dashboard</h1>

			<div className="flex items-center gap-4">
				{userId && (
					<span className="text-sm bg-blue-600 px-3 py-1 rounded-lg">
						ID: {userId}
					</span>
				)}

				<button
					onClick={handleProfile}
					className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-lg hover:bg-gray-100 transition"
				>
					View Profile
				</button>

				<button
					onClick={handleLogout}
					className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg transition"
				>
					Logout
				</button>
			</div>
		</nav>
	);
}
