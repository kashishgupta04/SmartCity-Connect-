"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
	const router = useRouter();
	const [formData, setFormData] = useState({
		name: "",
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
				"https://smartcity-connect-backend.onrender.com/api/auth/signup",
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ ...formData, role: "citizen" }), // Default citizen
				},
			);

			const data = await res.json();

			if (!res.ok) throw new Error(data.message || "Signup failed");

			setMessage("Signup successful! Redirecting to login...");
			setTimeout(() => router.push("/login"), 1500); // ⏱ Redirect after 1.5 seconds
		} catch (err: any) {
			setMessage(err.message);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-b from-black to-gray-900 text-white">
			<div className="bg-gray-800 p-8 rounded-2xl shadow-lg w-96">
				<h2 className="text-2xl font-bold mb-4 text-center">Sign Up</h2>

				<form onSubmit={handleSubmit} className="space-y-4">
					<input
						type="text"
						name="name"
						placeholder="Full Name"
						onChange={handleChange}
						className="w-full p-2 rounded bg-gray-700 focus:outline-none"
					/>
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
						{loading ? "Signing up..." : "Sign Up as Citizen"}
					</button>
				</form>

				<p className="mt-4 text-center text-sm text-gray-400">
					If you are an <span className="text-blue-400">Organization</span> and
					want to join, <br></br>Email us at{" "}
					<span className="text-pink-400 font-bold">
						smartcityconnect@gmail.com
					</span>
				</p>

				<p className="mt-2 text-center text-sm text-gray-400">
					Already have an account?{" "}
					<Link href="/login" className="text-blue-400 font-bold">
						Log in
					</Link>
				</p>

				{message && (
					<p className="mt-4 text-center text-green-400">{message}</p>
				)}
			</div>
		</div>
	);
}
