"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/hooks/useAuth";
import axios from "axios";
import { useRouter } from "next/navigation";

interface Report {
	_id: string;
	summary: string;
	address: string;
	tag: string; // ✅ single tag
	date: string;
	status: string;
	photoUrl?: string;
}

export default function GovernmentDashboard() {
	useAuth("government");
	const router = useRouter();

	const [reports, setReports] = useState<Report[]>([]);
	const [filteredReports, setFilteredReports] = useState<Report[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState("");
	const [sortBy, setSortBy] = useState<"latest" | "oldest" | "status">(
		"latest",
	);
	const [statusFilter, setStatusFilter] = useState("All");
	const [selectedTags, setSelectedTags] = useState<string[]>([]);

	const TAG_OPTIONS = [
		"Broken Streetlight",
		"Broken Footpath",
		"Open or damaged Potholes",
		"Water Blockage",
		"Open Manholes",
		"Garbage dump",
		"Sanitation Issues",
		"Others",
	];

	useEffect(() => {
		const fetchReports = async () => {
			try {
				const res = await axios.get(
					"https://smartcity-connect-backend.onrender.com/api/reports",
				);
				const sorted = res.data.sort(
					(a: Report, b: Report) =>
						new Date(b.date).getTime() - new Date(a.date).getTime(),
				);
				setReports(sorted);
				setFilteredReports(sorted);
			} catch (error) {
				console.error("Error fetching reports:", error);
			} finally {
				setLoading(false);
			}
		};
		fetchReports();
	}, []);

	// ✅ Update report status
	const handleStatusChange = async (id: string, newStatus: string) => {
		try {
			await axios.put(
				`https://smartcity-connect-backend.onrender.com/api/reports/${id}`,
				{
					status: newStatus,
				},
			);
			setReports((prev) =>
				prev.map((r) => (r._id === id ? { ...r, status: newStatus } : r)),
			);
		} catch (error) {
			console.error("Error updating status:", error);
		}
	};

	// ✅ Logout
	const handleLogout = () => {
		localStorage.removeItem("token");
		router.push("/login");
	};

	// ✅ Filter / Search / Sort
	useEffect(() => {
		let updated = [...reports];

		if (search.trim()) {
			updated = updated.filter((r) =>
				r.summary.toLowerCase().includes(search.toLowerCase()),
			);
		}

		if (statusFilter !== "All") {
			updated = updated.filter((r) => r.status === statusFilter);
		}

		if (selectedTags.length > 0) {
			updated = updated.filter((r) => selectedTags.includes(r.tag));
		}

		if (sortBy === "latest") {
			updated.sort(
				(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
			);
		} else if (sortBy === "oldest") {
			updated.sort(
				(a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
			);
		} else if (sortBy === "status") {
			updated.sort((a, b) => a.status.localeCompare(b.status));
		}

		setFilteredReports(updated);
	}, [reports, search, sortBy, statusFilter, selectedTags]);

	const toggleTag = (tag: string) => {
		setSelectedTags((prev) =>
			prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
		);
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center h-screen">
				<p className="text-gray-500">Loading reports...</p>
			</div>
		);
	}

	return (
		<div className="p-6 relative min-h-screen bg-gray-50">
			<button
				onClick={handleLogout}
				className="absolute top-5 right-5 bg-red-600 text-white px-4 py-2 rounded-lg"
			>
				Logout
			</button>

			<h1 className="text-3xl font-bold text-blue-700 text-center mb-6">
				Government Dashboard
			</h1>

			{/* Search + Filters */}
			<div className="flex flex-wrap gap-4 mb-6 bg-blue-100 p-4 rounded-lg">
				<input
					type="text"
					placeholder="Search by summary..."
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					className="border rounded-lg px-3 py-2 w-full sm:w-1/3"
				/>

				<select
					value={sortBy}
					onChange={(e) =>
						setSortBy(e.target.value as "latest" | "oldest" | "status")
					}
					className="border rounded-lg px-3 py-2"
				>
					<option value="latest">Latest</option>
					<option value="oldest">Oldest</option>
				</select>

				<select
					value={statusFilter}
					onChange={(e) => setStatusFilter(e.target.value)}
					className="border rounded-lg px-3 py-2"
				>
					<option value="All">All Status</option>
					<option value="Submitted">Submitted</option>
					<option value="In Progress">In Progress</option>
					<option value="Completed">Completed</option>
					<option value="Not Proceeding">Not Proceeding</option>
				</select>
			</div>

			{/* Tag Filter */}
			<div className="flex flex-wrap gap-2 mb-6">
				{TAG_OPTIONS.map((tag) => (
					<button
						key={tag}
						onClick={() => toggleTag(tag)}
						className={`px-3 py-1 rounded-full text-sm border ${
							selectedTags.includes(tag)
								? "bg-blue-500 text-white"
								: "bg-white text-gray-700"
						}`}
					>
						{tag}
					</button>
				))}
			</div>

			{/* Reports Table */}
			<div className="overflow-x-auto bg-white rounded-xl shadow">
				<table className="min-w-full text-sm">
					<thead className="bg-blue-100">
						<tr>
							<th className="p-3 text-left">Date</th>
							<th className="p-3 text-left">Photo</th>
							<th className="p-3 text-left">Summary</th>
							<th className="p-3 text-left">Address</th>
							<th className="p-3 text-left">Category</th>
							<th className="p-3 text-left">Status</th>
							<th className="p-3 text-center">Action</th>
						</tr>
					</thead>
					<tbody>
						{filteredReports.map((report) => (
							<tr key={report._id} className="border-t">
								<td className="p-3">
									{new Date(report.date).toLocaleDateString()}
								</td>
								<td className="p-3">
									{report.photoUrl ? (
										<img
											src={report.photoUrl}
											className="w-16 h-16 object-cover rounded"
										/>
									) : (
										"No photo"
									)}
								</td>
								<td className="p-3">{report.summary}</td>
								<td className="p-3">{report.address}</td>
								<td className="p-3">
									<span className="px-2 py-1 bg-gray-100 rounded text-xs">
										{report.tag}
									</span>
								</td>
								<td className="p-3 font-semibold">{report.status}</td>
								<td className="p-3 text-center">
									<select
										value={report.status}
										onChange={(e) =>
											handleStatusChange(report._id, e.target.value)
										}
										className="border rounded px-2 py-1"
									>
										<option>Submitted</option>
										<option>In Progress</option>
										<option>Completed</option>
										<option>Not Proceeding</option>
									</select>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
