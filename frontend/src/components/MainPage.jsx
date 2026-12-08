
import React, { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import Report from "./Report";
import DatabaseSources from "./DatabaseSources";
import ChatHistory from "./ChatHistory";
import api from "../services/api";

const MainPage = () => {
    const [sources, setSources] = useState([]);
    const [sourceId, setSourceId] = useState("");
    const [query, setQuery] = useState("");

    const [loading, setLoading] = useState(false);
    const [fetchingSources, setFetchingSources] = useState(true);

    const [response, setResponse] = useState(null);
    const [error, setError] = useState(null);

    // =====================================
    // AUTHENTICATION HEADERS
    // =====================================

    const getHeaders = () => {
        const token = localStorage.getItem("access_token");

        return {
            Authorization: `Bearer ${token}`,
        };
    };

    // =====================================
    // FETCH SAVED DATABASES
    // =====================================

    const fetchSources = async () => {
        setFetchingSources(true);
        setError(null);

        try {
            const res = await api.get("/sources", {
                headers: getHeaders(),
            });

            const savedSources = res.data.sources || [];

            setSources(savedSources);

            setSourceId((previousId) => {
                const stillExists = savedSources.some(
                    (source) => String(source.id) === previousId
                );

                if (stillExists) return previousId;

                return savedSources.length
                    ? String(savedSources[0].id)
                    : "";
            });

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to fetch database connections."
            );
        } finally {
            setFetchingSources(false);
        }
    };

    useEffect(() => {
        fetchSources();
    }, []);

    // =====================================
    // RUN AI ANALYSIS
    // =====================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError(null);
        setResponse(null);

        if (!sourceId) {
            setError("Please select a database connection.");
            return;
        }

        if (!query.trim()) {
            setError("Please enter your question.");
            return;
        }

        try {
            setLoading(true);

            const res = await api.post(
                "/chat",
                {
                    query: query.trim(),
                    source_id: Number(sourceId),
                },
                {
                    headers: getHeaders(),
                }
            );

            console.log("Backend response:", res.data);

            if (res.data.success) {
                setResponse(res.data.data);
            } else {
                setError(
                    res.data.error?.details ||
                    res.data.message ||
                    "Analysis failed."
                );
            }

        } catch (err) {
            console.error("Chat API error:", err);

            setError(
                err.response?.data?.detail ||
                err.response?.data?.error?.details ||
                err.response?.data?.message ||
                "Unable to complete analysis."
            );

        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // UI
    // =====================================

    return (
        <div className="w-full min-h-screen bg-slate-50 px-4 py-8 sm:px-8 lg:px-16">

            <div className="mx-auto max-w-7xl space-y-8">

                {/* DATABASE MANAGEMENT */}

                <DatabaseSources
                    onSourcesChanged={fetchSources}
                />

                {/* AI ANALYSIS SECTION */}

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                    <div className="mb-7">
                        <h1 className="text-2xl font-bold text-slate-900">
                            InsightFlow AI
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Connect to a saved database and ask questions
                            about your data.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* DATABASE SELECTOR */}

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Select Database
                            </label>

                            <select
                                value={sourceId}
                                onChange={(e) => setSourceId(e.target.value)}
                                disabled={fetchingSources || sources.length === 0}
                                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-100"
                            >
                                <option value="">
                                    {fetchingSources
                                        ? "Loading databases..."
                                        : sources.length === 0
                                        ? "No databases available"
                                        : "Select a database"}
                                </option>

                                {sources.map((source) => (
                                    <option
                                        key={source.id}
                                        value={source.id}
                                    >
                                        {source.dbname}
                                    </option>
                                ))}
                            </select>

                            {!fetchingSources && sources.length === 0 && (
                                <p className="mt-2 text-xs text-amber-600">
                                    Add a database connection above before
                                    running an analysis.
                                </p>
                            )}
                        </div>

                        {/* QUERY INPUT */}

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Ask a Question
                            </label>

                            <textarea
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Example: Show total sales by month..."
                                rows={4}
                                className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                            />
                        </div>

                        {/* SUBMIT BUTTON */}

                        <div className="flex justify-end">

                            <button
                                type="submit"
                                disabled={
                                    loading ||
                                    fetchingSources ||
                                    sources.length === 0
                                }
                                className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading
                                    ? "Analyzing..."
                                    : "Run Analysis"}
                            </button>

                        </div>

                    </form>

                    {/* ERROR MESSAGE */}

                    {error && (
                        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            <strong>Notice:</strong>
                            <p className="mt-1 whitespace-pre-wrap">
                                {error}
                            </p>
                        </div>
                    )}

                </div>

                {/* ANALYSIS RESULTS */}

                {response && (
                    <div className="space-y-6">

                        <Dashboard
                            data={response.visualizations || []}
                        />

                        <Report
                            report={
                                response.answer ||
                                response.final_result ||
                                ""
                            }
                        />

                    </div>
                )}

                {/* CHAT HISTORY */}

                <ChatHistory
                    refreshTrigger={response}
                />

            </div>

        </div>
    );
};

export default MainPage;
