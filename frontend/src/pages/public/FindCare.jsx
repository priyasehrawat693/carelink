import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Star,
  Loader2,
  ArrowRight,
  SlidersHorizontal,
  X,
} from "lucide-react";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { searchCaregivers } from "../../services/caregiver.service";

// Service type options — must match backend enum exactly
const SERVICE_OPTIONS = [
  { value: "", label: "All Services" },
  { value: "child_care", label: "Child Care" },
  { value: "elder_care", label: "Elder Care" },
  { value: "postnatal_care", label: "Postnatal Care" },
  { value: "accident_recovery", label: "Accident Recovery" },
  { value: "post_surgery_care", label: "Post-Surgery Care" },
  { value: "disability_support", label: "Disability Support" },
  { value: "special_needs", label: "Special Needs" },
];

function FindCare() {
  // Filters
  const [serviceType, setServiceType] = useState("");
  const [city, setCity] = useState("");
  const [minRating, setMinRating] = useState("");
  const [searchText, setSearchText] = useState("");

  // Data
  const [caregivers, setCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Fetch caregivers whenever filters change
  useEffect(() => {
    let cancelled = false;

    async function fetchCaregivers() {
      try {
        setLoading(true);
        setError("");

        const params = {};
        if (serviceType) params.serviceType = serviceType;
        if (city.trim()) params.city = city.trim();
        if (minRating) params.minRating = minRating;
        if (searchText.trim()) params.search = searchText.trim();

        const data = await searchCaregivers(params);

        if (!cancelled) {
          setCaregivers(data.caregivers || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load caregivers. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchCaregivers();

    return () => {
      cancelled = true;
    };
  }, [serviceType, city, minRating, searchText]);

  function clearFilters() {
    setServiceType("");
    setCity("");
    setMinRating("");
    setSearchText("");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Header */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Find a Caregiver
          </h1>
          <p className="text-slate-500 mt-3 max-w-2xl leading-7">
            Browse verified caregivers. Filter by service, location and rating
            to find the right fit for your family.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 grid lg:grid-cols-[280px_1fr] gap-8">

        {/* Sidebar filters — hidden on mobile, toggled */}
        <aside
          className={`${
            showFilters ? "block" : "hidden"
          } lg:block bg-white rounded-2xl p-6 border border-slate-100 shadow-sm h-fit lg:sticky lg:top-24`}
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <SlidersHorizontal size={18} />
              Filters
            </h2>
            <button
              onClick={clearFilters}
              className="text-sm text-teal-700 font-semibold hover:underline"
            >
              Clear
            </button>
          </div>

          {/* Service Type */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Service Type
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 text-sm"
            >
              {SERVICE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* City */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              City / Service Area
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Pune"
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 text-sm"
            />
          </div>

          {/* Min Rating */}
          <div className="mb-2">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 text-sm"
            >
              <option value="">Any rating</option>
              <option value="3">3+ stars</option>
              <option value="4">4+ stars</option>
              <option value="4.5">4.5+ stars</option>
            </select>
          </div>
        </aside>

        {/* Results */}
        <main>

          {/* Search bar + mobile filter toggle */}
          <div className="flex gap-3 mb-6">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search caregivers by name..."
                className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 bg-white"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 px-4 py-3 bg-white border border-slate-300 rounded-xl font-semibold text-slate-700"
            >
              {showFilters ? <X size={18} /> : <SlidersHorizontal size={18} />}
              Filters
            </button>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Loader2 size={36} className="animate-spin text-teal-700" />
              <p className="mt-4 font-medium">Finding caregivers...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && caregivers.length === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
              <div className="bg-teal-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={28} className="text-teal-700" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">
                No caregivers found
              </h3>
              <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                Try removing some filters or searching with different
                keywords.
              </p>
              <button
                onClick={clearFilters}
                className="mt-5 text-teal-700 font-semibold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}

          {/* Results list */}
          {!loading && !error && caregivers.length > 0 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                {caregivers.length}{" "}
                {caregivers.length === 1 ? "caregiver" : "caregivers"} found
              </p>

              {caregivers.map((caregiver) => (
                <CaregiverCard key={caregiver._id} caregiver={caregiver} />
              ))}
            </div>
          )}

        </main>
      </div>

      <Footer />
    </div>
  );
}

// Card for one caregiver in the results list.
function CaregiverCard({ caregiver }) {
  const user = caregiver.userId || {};
  const name = user.name || "Caregiver";
  const profileImage = user.profileImage || "";

  const initial = name.charAt(0).toUpperCase();
  const rating = caregiver.averageRating || 0;
  const totalReviews = caregiver.totalReviews || 0;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row gap-5">

      {/* Avatar */}
      <div className="shrink-0">
        {profileImage ? (
          <img
            src={profileImage}
            alt={name}
            className="w-20 h-20 rounded-2xl object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-800 font-bold text-2xl">
            {initial}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{name}</h3>

            <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
              <Star
                size={15}
                className="text-yellow-500 fill-yellow-500"
              />
              <span className="font-semibold text-slate-700">
                {rating > 0 ? rating.toFixed(1) : "New"}
              </span>
              {totalReviews > 0 && (
                <span>
                  ({totalReviews}{" "}
                  {totalReviews === 1 ? "review" : "reviews"})
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold text-teal-800">
              ₹{caregiver.hourlyRate}
            </p>
            <p className="text-xs text-slate-500">per hour</p>
          </div>
        </div>

        {/* Experience + service areas */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500 mt-3">
          <span>
            {caregiver.experience}{" "}
            {caregiver.experience === 1 ? "year" : "years"} experience
          </span>

          {caregiver.serviceAreas && caregiver.serviceAreas.length > 0 && (
            <span className="flex items-center gap-1">
              <MapPin size={14} />
              {caregiver.serviceAreas.slice(0, 2).join(", ")}
            </span>
          )}
        </div>

        {/* Service type tags */}
        {caregiver.serviceTypes && caregiver.serviceTypes.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {caregiver.serviceTypes.slice(0, 4).map((type) => (
              <span
                key={type}
                className="text-xs bg-teal-50 text-teal-800 px-2.5 py-1 rounded-full font-medium capitalize"
              >
                {type.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        )}

        {/* Bio / about */}
        {caregiver.about && (
          <p className="text-sm text-slate-600 mt-3 line-clamp-2">
            {caregiver.about}
          </p>
        )}

        {/* Action */}
        <div className="mt-4">
          <Link
            to={`/caregiver/${caregiver.userId?._id}/public`}
            className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition"
          >
            View Profile
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default FindCare;