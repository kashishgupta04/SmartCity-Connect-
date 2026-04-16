"use client";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
	const [formData, setFormData] = useState({
		email: "",
		password: "",
	});
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState("");

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setMessage("");

		try {
			const res = await fetch(
				"https://smartcity-connect-backend.onrender.com/api/auth/login",
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(formData),
				},
			);

			const data = await res.json();

			if (!res.ok) throw new Error(data.message || "Login failed");

			// You can store the token for session use
			localStorage.setItem("token", data.token);
			localStorage.setItem("role", data.user.role);
			localStorage.setItem(
				"user",
				JSON.stringify({
					id: data.user.id,
					name: data.user.name,
				}),
			);

			setMessage("Login successful! Redirecting...");

			// Optional: redirect based on role
			if (data.user.role === "admin")
				window.location.href = "./dashboard/admin";
			else if (data.user.role === "government")
				window.location.href = "./dashboard/government";
			else window.location.href = "./dashboard/citizen";
		} catch (err: any) {
			setMessage(err.message);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-b from-black to-gray-900 text-white">
			<div className="bg-gray-800 p-8 rounded-2xl shadow-lg w-96">
				<h2 className="text-2xl font-bold mb-4 text-center">Log In</h2>

				<form onSubmit={handleSubmit} className="space-y-4">
					<input
						type="email"
						name="email"
						placeholder="Email"
						onChange={handleChange}
						className="w-full p-2 rounded bg-gray-700 focus:outline-none"
					/>
					<input
						type="password"
						name="password"
						placeholder="Password"
						onChange={handleChange}
						className="w-full p-2 rounded bg-gray-700 focus:outline-none"
					/>

					<button
						type="submit"
						className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold"
						disabled={loading}
					>
						{loading ? "Logging in..." : "Log In"}
					</button>
				</form>

				<p className="mt-4 text-center text-sm text-gray-400">
					Don’t have an account?{" "}
					<Link href="/signup" className="text-blue-400 font-bold">
						Sign Up
					</Link>
				</p>

				{message && (
					<p className="mt-4 text-center text-green-400">{message}</p>
				)}
			</div>
		</div>
	);
}
