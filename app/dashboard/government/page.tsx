"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/hooks/useAuth";
import axios from "axios";
import { useRouter } from "next/navigation";

interface Report {
	_id: string;
	heading: string;
	summary: string;
	address: string;
	tags: string[];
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
		"latest"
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
					"https://smartcity-connect-backend.onrender.com/api/reports"
				);
				const sorted = res.data.sort(
					(a: Report, b: Report) =>
						new Date(b.date).getTime() - new Date(a.date).getTime()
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
				}
			);
			setReports((prev) =>
				prev.map((r) => (r._id === id ? { ...r, status: newStatus } : r))
			);
		} catch (error) {
			console.error("Error updating status:", error);
		}
	};

	// ✅ Logout handler
	const handleLogout = () => {
		localStorage.removeItem("token");
		router.push("/login");
	};

	// ✅ Filter, Search, Sort, Tag Filter
	useEffect(() => {
		let updated = [...reports];

		if (search.trim()) {
			updated = updated.filter((r) =>
				r.heading.toLowerCase().includes(search.toLowerCase())
			);
		}

		if (statusFilter !== "All") {
			updated = updated.filter((r) => r.status === statusFilter);
		}

		if (selectedTags.length > 0) {
			updated = updated.filter((r) =>
				r.tags.some((tag) => selectedTags.includes(tag))
			);
		}

		if (sortBy === "latest") {
			updated.sort(
				(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
			);
		} else if (sortBy === "oldest") {
			updated.sort(
				(a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
			);
		} else if (sortBy === "status") {
			updated.sort((a, b) => a.status.localeCompare(b.status));
		}

		setFilteredReports(updated);
	}, [reports, search, sortBy, statusFilter, selectedTags]);

	const toggleTag = (tag: string) => {
		setSelectedTags((prev) =>
			prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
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
			{/* 🚪 Logout Button */}
			<button
				onClick={handleLogout}
				className="absolute top-5 right-5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold shadow-md"
			>
				Logout
			</button>

			<h1 className="text-3xl font-bold text-blue-700 text-center mb-6">
				Government Dashboard
			</h1>

			{/* 🔍 Search + Sort + Status Filter */}
			<div className="flex flex-wrap gap-4 mb-6 justify-between items-center bg-blue-100 p-4 rounded-lg shadow-sm">
				<input
					type="text"
					placeholder="Search by heading..."
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					className="border border-gray-500 rounded-lg px-3 py-2 w-full sm:w-1/3"
				/>

				<div className="flex gap-3">
					<select
						value={sortBy}
						onChange={(e) =>
							setSortBy(e.target.value as "latest" | "oldest" | "status")
						}
						className="border border-gray-500 rounded-lg px-3 py-2"
					>
						<option value="latest">Sort by Latest</option>
						<option value="oldest">Sort by Oldest</option>
					</select>

					<select
						value={statusFilter}
						onChange={(e) => setStatusFilter(e.target.value)}
						className="border border-gray-500 rounded-lg px-3 py-2"
					>
						<option value="All">All Statuses</option>
						<option value="Submitted">Submitted</option>
						<option value="In Progress">In Progress</option>
						<option value="Completed">Completed</option>
						<option value="Not Proceeding">Not Proceeding</option>
					</select>
				</div>
			</div>

			{/* 🏷️ Tag Bubbles */}
			<div className="flex flex-wrap gap-2 mb-6">
				{TAG_OPTIONS.map((tag) => (
					<button
						key={tag}
						onClick={() => toggleTag(tag)}
						className={`px-3 py-1 rounded-full text-sm border transition ${
							selectedTags.includes(tag)
								? "bg-blue-500 text-white border-blue-500"
								: "bg-white text-gray-700 border-gray-300 hover:bg-blue-100"
						}`}
					>
						{tag}
					</button>
				))}
			</div>

			{/* 📋 Reports Table */}
			<div className="overflow-x-auto bg-white rounded-xl shadow-md">
				<table className="min-w-full text-sm text-gray-700">
					<thead className="bg-blue-100 text-gray-800">
						<tr>
							<th className="py-3 px-4 text-left">Date</th>
							<th className="py-3 px-4 text-left">Heading</th>
							<th className="py-3 px-4 text-left">Photo</th>
							<th className="py-3 px-4 text-left">Summary</th>
							<th className="py-3 px-4 text-left">Address</th>
							<th className="py-3 px-4 text-left">Tags</th>
							<th className="py-3 px-4 text-left">Status</th>
							<th className="py-3 px-4 text-center">Action</th>
						</tr>
					</thead>
					<tbody>
						{filteredReports.length === 0 ? (
							<tr>
								<td
									colSpan={8}
									className="text-center py-6 text-gray-500 italic"
								>
									No reports found
								</td>
							</tr>
						) : (
							filteredReports.map((report) => (
								<tr
									key={report._id}
									className="border-b hover:bg-gray-50 transition duration-200"
								>
									<td className="py-3 px-4">
										{new Date(report.date).toLocaleDateString()}
									</td>
									<td className="py-3 px-4 font-medium">{report.heading}</td>
									<td className="py-3 px-4">
										{report.photoUrl ? (
											<img
												src={report.photoUrl}
												alt="Report Photo"
												className="w-16 h-16 object-cover rounded-lg shadow-sm"
											/>
										) : (
											<span className="text-gray-400 italic">No photo</span>
										)}
									</td>
									<td className="py-3 px-4">{report.summary}</td>
									<td className="py-3 px-4">{report.address}</td>
									<td className="py-3 px-4">
										<div className="flex flex-wrap gap-1">
											{report.tags.map((tag, index) => (
												<span
													key={index}
													className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-md"
												>
													{tag}
												</span>
											))}
										</div>
									</td>
									<td
										className={`py-3 px-4 font-semibold ${
											report.status === "Completed"
												? "text-green-600"
												: report.status === "In Progress"
												? "text-blue-600"
												: report.status === "Not Proceeding"
												? "text-red-600"
												: "text-gray-500"
										}`}
									>
										{report.status}
									</td>
									<td className="py-3 px-4 text-center">
										<select
											value={report.status}
											onChange={(e) =>
												handleStatusChange(report._id, e.target.value)
											}
											className="border border-gray-300 rounded-lg px-2 py-1 text-sm"
										>
											<option value="Submitted">Submitted</option>
											<option value="In Progress">In Progress</option>
											<option value="Completed">Completed</option>
											<option value="Not Proceeding">Not Proceeding</option>
										</select>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
