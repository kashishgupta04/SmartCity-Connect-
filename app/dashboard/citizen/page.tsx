"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import CitizenNavbar from "@/components/navbar/CitizenNavbar";

const TAGS = [
	"Broken Streetlight",
	"Broken Footpath",
	"Open or damaged Potholes",
	"Water Blockage",
	"Open Manholes",
	"Garbage dump",
	"Sanitation Issues",
	"Others",
];

export default function CitizenDashboard() {
	const [photo, setPhoto] = useState<File | null>(null);
	const [form, setForm] = useState({
		heading: "",
		summary: "",
		address: "",
		date: "",
		tags: [] as string[],
	});

	const handleTagToggle = (tag: string) => {
		setForm((prev) => ({
			...prev,
			tags: prev.tags.includes(tag)
				? prev.tags.filter((t) => t !== tag)
				: [...prev.tags, tag],
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const storedUser = localStorage.getItem("user");
		const user = storedUser ? JSON.parse(storedUser) : null;

		if (!user?.id) {
			alert("User id not found. Please log in again.");
			return;
		}

		const formData = new FormData();
		formData.append("userId", user.id);
		formData.append("heading", form.heading);
		formData.append("summary", form.summary);
		formData.append("address", form.address);
		formData.append("date", form.date);
		formData.append("tags", JSON.stringify(form.tags));
		if (photo) formData.append("photo", photo);

		try {
			const res = await fetch(
				"https://smartcity-connect-backend.onrender.com/api/reports/create",
				{
					method: "POST",

					body: formData,
				}
			);

			if (!res.ok) throw new Error("Failed to submit report");

			const data = await res.json();
			alert("Report submitted successfully!");
			console.log("Saved:", data);
			setForm({ heading: "", summary: "", address: "", date: "", tags: [] });
			setPhoto(null);
		} catch (error) {
			console.error(error);
			alert("Error submitting report. Try again later.");
		}
	};

	return (
		<div className="min-h-screen bg-gray-900">
			<CitizenNavbar />
			<div className="flex justify-center items-center p-6">
				<Card className="w-full max-w-2xl shadow-md border-t-4 bg-gray-800 border-blue-600">
					<CardHeader>
						<CardTitle className="text-center text-2xl font-bold text-blue-400">
							Citizen Dashboard
						</CardTitle>
						<p className="text-center text-gray-300 text-sm">
							Upload your city issue report
						</p>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-5">
							{/* Photo Upload */}
							<div>
								<Label className="text-white">Upload Photo</Label>
								<Input
									type="file"
									accept="image/*"
									onChange={(e) => setPhoto(e.target.files?.[0] || null)}
									className="text-gray-500 file:text-white file:bg-blue-500 file:border-none file:px-2 file:rounded-md file:cursor-pointer hover:file:bg-blue-400 m-2 "
								/>
								{photo && (
									<img
										src={URL.createObjectURL(photo)}
										alt="Preview"
										className="mt-2 rounded-lg w-40 h-40 object-cover border"
									/>
								)}
							</div>

							{/* Heading */}
							<div className="text-white">
								<Label>Heading</Label>
								<Input
									placeholder="e.g. Broken Streetlight near Park"
									value={form.heading}
									onChange={(e) =>
										setForm((prev) => ({ ...prev, heading: e.target.value }))
									}
									className="m-2"
								/>
							</div>

							{/* Summary */}
							<div className="text-white">
								<Label>Summary</Label>
								<Textarea
									placeholder="Describe the issue in detail..."
									value={form.summary}
									onChange={(e) =>
										setForm((prev) => ({ ...prev, summary: e.target.value }))
									}
									className="m-2"
								/>
							</div>

							{/* Address */}
							<div className="text-white">
								<Label>Address</Label>
								<Input
									placeholder="Enter location or address"
									value={form.address}
									onChange={(e) =>
										setForm((prev) => ({ ...prev, address: e.target.value }))
									}
									className="m-2"
								/>
							</div>

							{/* Date */}
							<div>
								<Label className="text-white">Date</Label>
								<Input
									type="date"
									value={form.date}
									onChange={(e) =>
										setForm((prev) => ({ ...prev, date: e.target.value }))
									}
									className="text-gray-500 placeholder-white  focus:ring-blue-500 focus:border-blue-500 m-2"
								/>
							</div>

							{/* Tags */}
							<div className="text-white">
								<Label>Select Tags</Label>
								<div className="flex flex-wrap gap-2 mt-2">
									{TAGS.map((tag) => (
										<button
											type="button"
											key={tag}
											onClick={() => handleTagToggle(tag)}
											className={cn(
												"px-3 py-1 rounded-full text-sm border transition-all",
												form.tags.includes(tag)
													? "bg-blue-600 text-white border-blue-600"
													: " text-white border-gray-300 hover:bg-blue-500"
											)}
										>
											{tag}
										</button>
									))}
								</div>
							</div>

							{/* Submit */}
							<Button
								type="submit"
								className="w-full bg-blue-600 hover:bg-blue-700"
							>
								Submit Report
							</Button>
						</form>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
