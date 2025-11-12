"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import CitizenNavbar from "@/components/navbar/CitizenNavbar";

interface Report {
	_id: string;
	heading: string;
	summary: string;
	address: string;
	date: string;
	tags: string[];
	status: string;
	photoUrl?: string;
}

export default function CitizenProfile() {
	const { id } = useParams();
	const [reports, setReports] = useState<Report[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!id) return;

		const fetchReports = async () => {
			try {
				const res = await fetch(
					`https://smartcity-connect-backend.onrender.com/api/reports/user/${id}`
				);
				if (!res.ok) throw new Error("Failed to fetch reports");

				const data = await res.json();
				setReports(data);
			} catch (error) {
				console.error("Error fetching reports:", error);
			} finally {
				setLoading(false);
			}
		};

		fetchReports();
	}, [id]);

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center text-gray-600">
				Loading reports...
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50">
			<CitizenNavbar />

			<div className="max-w-5xl mx-auto mt-8 p-4">
				<h1 className="text-3xl font-bold text-blue-700 text-center mb-6">
					My Reports
				</h1>

				{reports.length === 0 ? (
					<p className="text-center text-gray-500">No reports submitted yet.</p>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
						{reports.map((report) => (
							<Card
								key={report._id}
								className="border-t-4 border-blue-600 shadow-md"
							>
								{report.photoUrl && (
									<img
										src={report.photoUrl}
										alt="Report"
										className="w-full h-48 object-cover rounded-t-lg"
									/>
								)}

								<CardHeader>
									<CardTitle className="text-lg font-semibold text-blue-700">
										{report.heading}
									</CardTitle>
								</CardHeader>

								<CardContent className="space-y-2">
									<p className="text-sm text-gray-700 line-clamp-3">
										{report.summary}
									</p>

									<p className="text-sm text-gray-500">
										📍 <strong>Address:</strong> {report.address}
									</p>

									<p className="text-sm text-gray-500">
										📅 <strong>Date:</strong>{" "}
										{new Date(report.date).toLocaleDateString()}
									</p>

									<div className="flex flex-wrap gap-1">
										{report.tags.map((tag) => (
											<Badge key={tag} className="bg-blue-100 text-blue-700">
												{tag}
											</Badge>
										))}
									</div>

									<div className="pt-2">
										<Badge
											className={`text-white ${
												report.status === "Completed"
													? "bg-green-600"
													: report.status === "In Progress"
													? "bg-yellow-500"
													: report.status === "Not Proceeding"
													? "bg-red-600"
													: "bg-gray-500"
											}`}
										>
											{report.status || "Pending"}
										</Badge>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
