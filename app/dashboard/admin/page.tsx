"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/app/hooks/useAuth";
import { useRouter } from "next/navigation";

type User = {
	_id: string;
	name: string;
	email: string;
	role: string;
};

export default function AdminDashboard() {
	useAuth("admin"); // ✅ restrict access
	const router = useRouter();

	const [users, setUsers] = useState<User[]>([]);
	const [loading, setLoading] = useState(false);
	const [form, setForm] = useState({
		name: "",
		email: "",
		password: "",
		role: "citizen",
	});
	const token =
		typeof window !== "undefined" ? localStorage.getItem("token") : "";

	const fetchUsers = async () => {
		const res = await fetch(
			"https://smartcity-connect-backend.onrender.com/api/admin/users",
			{
				headers: { Authorization: `Bearer ${token}` },
			},
		);
		const data = await res.json();
		setUsers(data);
	};

	useEffect(() => {
		fetchUsers();
	}, []);

	const handleCreate = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		const res = await fetch(
			"https://smartcity-connect-backend.onrender.com/api/admin/users",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(form),
			},
		);

		setLoading(false);
		if (res.ok) {
			setForm({ name: "", email: "", password: "", role: "citizen" });
			fetchUsers();
		}
	};

	const handleDelete = async (id: string) => {
		if (!confirm("Delete this user?")) return;
		await fetch(
			`https://smartcity-connect-backend.onrender.com/api/admin/users/${id}`,
			{
				method: "DELETE",
				headers: { Authorization: `Bearer ${token}` },
			},
		);
		fetchUsers();
	};

	const handleLogout = () => {
		localStorage.removeItem("token");
		router.push("/login"); // redirect to login page
	};

	return (
		<div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-10 relative">
			{/* Logout Button */}
			<button
				onClick={handleLogout}
				className="absolute top-5 right-5 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold"
			>
				Logout
			</button>

			<h1 className="text-3xl font-bold mb-6 text-blue-400">Admin Dashboard</h1>

			{/* Create User Form */}
			<div className="bg-gray-800 p-6 rounded-lg w-full max-w-md mb-10 shadow-lg">
				<h2 className="text-xl font-semibold mb-4 text-center">
					Create New User
				</h2>
				<form onSubmit={handleCreate} className="space-y-3">
					<input
						type="text"
						name="name"
						placeholder="Full Name"
						value={form.name}
						onChange={(e) => setForm({ ...form, name: e.target.value })}
						className="w-full p-2 rounded bg-gray-700 focus:outline-none"
					/>
					<input
						type="email"
						name="email"
						placeholder="Email"
						value={form.email}
						onChange={(e) => setForm({ ...form, email: e.target.value })}
						className="w-full p-2 rounded bg-gray-700 focus:outline-none"
					/>
					<input
						type="password"
						name="password"
						placeholder="Password"
						value={form.password}
						onChange={(e) => setForm({ ...form, password: e.target.value })}
						className="w-full p-2 rounded bg-gray-700 focus:outline-none"
					/>
					<select
						value={form.role}
						onChange={(e) => setForm({ ...form, role: e.target.value })}
						className="w-full p-2 rounded bg-gray-700"
					>
						<option value="citizen">Citizen</option>
						<option value="government">Government</option>
						<option value="admin">Admin</option>
					</select>

					<button
						type="submit"
						disabled={loading}
						className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold"
					>
						{loading ? "Creating..." : "Create User"}
					</button>
				</form>
			</div>

			{/* Users List */}
			<div className="bg-gray-800 p-6 rounded-lg w-full max-w-4xl shadow-lg">
				<h2 className="text-xl font-semibold mb-4 text-center">
					Existing Users
				</h2>
				<table className="w-full text-sm border-collapse">
					<thead>
						<tr className="border-b border-gray-700 text-gray-400">
							<th className="text-left p-2">Name</th>
							<th className="text-left p-2">Email</th>
							<th className="text-left p-2">Role</th>
							<th className="text-center p-2">Action</th>
						</tr>
					</thead>
					<tbody>
						{users.map((user) => (
							<tr key={user._id} className="border-b border-gray-700">
								<td className="p-2">{user.name}</td>
								<td className="p-2">{user.email}</td>
								<td className="p-2 capitalize">{user.role}</td>
								<td className="p-2 text-center">
									<button
										onClick={() => handleDelete(user._id)}
										className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
									>
										Delete
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>

				{users.length === 0 && (
					<p className="text-center text-gray-500 mt-4">No users found.</p>
				)}
			</div>
		</div>
	);
}
