"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import CitizenNavbar from "@/components/navbar/CitizenNavbar";

export default function CitizenDashboard() {
	const [photo, setPhoto] = useState<File | null>(null);
	const [summary, setSummary] = useState("");
	const [loading, setLoading] = useState(false);
	const [location, setLocation] = useState<GeolocationPosition | null>(null);
	const [permissionDenied, setPermissionDenied] = useState(false);

	// ✅ Ask for location permission on load
	useEffect(() => {
		if (!navigator.geolocation) {
			alert("Geolocation is not supported by your browser.");
			return;
		}

		navigator.geolocation.getCurrentPosition(
			(pos) => {
				setLocation(pos);
				setPermissionDenied(false);
			},
			(err) => {
				console.error("Location error:", err);
				setPermissionDenied(true);
			},
			{
				enableHighAccuracy: true,
				timeout: 20000,
				maximumAge: 0,
			},
		);
	}, []);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const storedUser = localStorage.getItem("user");
		const user = storedUser ? JSON.parse(storedUser) : null;

		if (!user?.id) {
			alert("User not logged in.");
			return;
		}

		if (!photo) {
			alert("Please upload a photo.");
			return;
		}

		if (!summary.trim()) {
			alert("Please enter a summary.");
			return;
		}

		if (!location) {
			alert(
				"Location is required to submit a report. Please allow location access.",
			);
			return;
		}

		setLoading(true);

		try {
			const { latitude, longitude, accuracy } = location.coords;

			if (accuracy > 1000) {
				const proceed = confirm(
					"Your location accuracy is low. Please move to an open area. Do you want to continue anyway?",
				);
				if (!proceed) {
					setLoading(false);
					return;
				}
			}

			const formData = new FormData();
			formData.append("userId", user.id);
			formData.append("summary", summary);
			formData.append("lat", latitude.toString());
			formData.append("lng", longitude.toString());
			formData.append("photo", photo);

			const res = await fetch(
				"https://smartcity-connect-backend.onrender.com/api/reports/create",
				{
					method: "POST",
					body: formData,
				},
			);

			if (res.status === 409) {
				const data = await res.json();
				alert(
					data.message ||
						"A similar issue at this location has already been reported.",
				);
				return;
			}

			if (!res.ok) throw new Error("Submission failed");

			alert("Report submitted successfully!");
			setSummary("");
			setPhoto(null);
		} catch (err) {
			console.error(err);
			alert("Error submitting report. Make sure location is enabled.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gray-900">
			<CitizenNavbar />

			<div className="flex justify-center items-center p-6">
				<Card className="w-full max-w-2xl bg-gray-800 border-t-4 border-blue-600 shadow-lg">
					<CardHeader>
						<CardTitle className="text-center text-2xl font-bold text-blue-400">
							Citizen Dashboard
						</CardTitle>
						<p className="text-center text-gray-300 text-sm">
							Issue category, date & location are detected automatically
						</p>
					</CardHeader>

					<CardContent>
						{permissionDenied && (
							<p className="text-red-400 text-sm mb-4 text-center">
								Location permission is required to submit a report. Please
								enable it in your browser settings.
							</p>
						)}

						<form onSubmit={handleSubmit} className="space-y-5">
							{/* 📷 Photo */}
							<div>
								<Label className="text-white">Upload Photo</Label>
								<Input
									type="file"
									accept="image/*"
									required
									onChange={(e) => setPhoto(e.target.files?.[0] || null)}
									className="m-2 file:text-white text-gray-500"
								/>
								{photo && (
									<img
										src={URL.createObjectURL(photo)}
										alt="Preview"
										className="mt-2 w-40 h-40 object-cover rounded-lg border"
									/>
								)}
							</div>

							{/* 📝 Summary */}
							<div className="text-white">
								<Label>Summary</Label>
								<Textarea
									required
									placeholder="Describe the issue briefly..."
									value={summary}
									onChange={(e) => setSummary(e.target.value)}
									className="m-2"
								/>
							</div>

							<Button
								type="submit"
								disabled={loading || permissionDenied}
								className="w-full bg-blue-600 hover:bg-blue-700"
							>
								{loading ? "Submitting..." : "Submit Report"}
							</Button>

							<p className="text-xs text-gray-400 text-center">
								📍 Location is captured automatically. Accuracy may vary
								indoors.
							</p>
						</form>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
