import { apiGet } from "@/lib/api";

const TIMEOUT_MS = 2500;

function fetchWithTimeout(path, params) {
  return apiGet(path, params).catch(() => null);
}

export async function loadPublicStats() {
  const res = await fetchWithTimeout("/stats/public");
  if (!res?.success) return null;
  return res.data;
}

export async function loadFeaturedDoctors(limit = 6) {
  const res = await fetchWithTimeout("/doctors/featured", { limit });
  if (!res?.success || !Array.isArray(res.data)) return null;
  return res.data;
}

export async function loadPatientStories(featured, count = 3) {
  if (!featured?.length) return [];
  const doctors = featured.slice(0, count);
  const results = await Promise.allSettled(
    doctors.map((doctor) => apiGet(`/reviews/doctor/${doctor._id}`, { limit: 1 }))
  );
  const stories = [];
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const res = result.status === "fulfilled" ? result.value : null;
    const review = res?.success ? res.data?.[0] : null;
    if (review) {
      stories.push({
        id: `${review._id ?? i}`,
        quote: review.reviewText,
        rating: review.rating,
        patient: review.patientId?.name || "Verified patient",
        doctor: doctors[i].doctorName,
        specialization: doctors[i].specialization,
      });
    }
  }
  return stories.slice(0, count);
}
